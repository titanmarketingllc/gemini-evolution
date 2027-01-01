// Optional isolated PostgreSQL-WASM test. Run in a temporary checkout with
// @electric-sql/pglite@0.3.15 available. Never connects to Supabase or Stripe.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'

const id=n=>'aaaaaaaa-aaaa-4aaa-aaaa-'+String(n).padStart(12,'0')
const h=n=>String(n).repeat(64)
const priceId='price_fixture_placeholder'
const amount=999
const migration=readFileSync(new URL('./003_vip_album_fixture.sql',import.meta.url),'utf8')
test('actual disposable PostgreSQL fixture: atomic reservation, paid/comp, replay, refund, role and download boundaries',async()=>{
 const pg=new PGlite()
 try{
  await pg.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS; CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY); CREATE SCHEMA storage; CREATE TABLE storage.buckets(id text PRIMARY KEY, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]); CREATE TABLE storage.objects(bucket_id text); ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY; GRANT USAGE ON SCHEMA storage TO anon,authenticated; GRANT SELECT ON storage.objects TO anon,authenticated; CREATE POLICY mock_existing_public_read ON storage.objects FOR SELECT TO anon,authenticated USING(true);")
  await pg.exec(migration)
  for(let n=1;n<=10;n++)await pg.query('INSERT INTO auth.users(id) VALUES($1)',[id(n)])
  for(const [n,kind,active,expires,cap] of [[1,'paid',true,'2099-01-01',1],[2,'comp',true,'2099-01-01',1],[3,'paid',true,'2000-01-01',1],[4,'paid',false,'2099-01-01',1],[5,'paid',true,'2099-01-01',2]])await pg.query('INSERT INTO public.vip_codes(code_hash,source_label,kind,active,expires_at,max_uses) VALUES($1,$2,$3,$4,$5,$6)',[h(n),'fixture-only',kind,active,expires,cap])
  const scalar=async(sql,args=[])=>Object.values((await pg.query(sql,args)).rows[0])[0]
  const reserve=(uid,hash)=>scalar('SELECT public.vip_reserve_fixture($1,$2,$3,$4,$5)',[uid,hash,amount,priceId,'standard'])
  let A=await reserve(id(1),h(1))
  assert.equal(A.ok,true);assert.equal(A.state,'reserved')
  assert.equal((await reserve(id(1),h(1))).order_id,A.order_id)
  assert.equal((await reserve(id(2),h(1))).ok,false)
  assert.equal((await reserve(id(3),h(3))).ok,false)
  assert.equal((await reserve(id(3),h(4))).ok,false)
  // Malformed attempts persist and fail closed at the cap.
  for(let i=0;i<10;i++)assert.equal((await reserve(id(4),'invalid-format')).ok,false)
  assert.equal((await reserve(id(4),h(5))).limited,true)
  let C=await reserve(id(5),h(2))
  assert.equal(C.state,'comped')
  assert.equal((await reserve(id(5),h(2))).order_id,C.order_id)
  assert.equal((await reserve(id(6),h(2))).ok,false)
  assert.equal((await reserve(id(5),h(5))).ok,false)
  assert.equal(await scalar('SELECT amount_cents FROM vip_orders WHERE id=$1',[C.order_id]),0)
  assert.equal(await scalar('SELECT count(*)::int FROM vip_entitlements WHERE order_id=$1',[C.order_id]),1)
  assert.equal(await scalar('SELECT public.vip_attach_fixture_checkout($1,$2,$3)',[A.order_id,id(2),'cs_test_fixtureA']),false)
  assert.equal(await scalar('SELECT public.vip_attach_fixture_checkout($1,$2,$3)',[A.order_id,id(1),'cs_test_fixtureA']),true)
  assert.equal(await scalar('SELECT public.vip_attach_fixture_checkout($1,$2,$3)',[A.order_id,id(1),'cs_test_fixtureA']),true)
  const apply=(event,outcome,paidAmount=amount)=>scalar('SELECT public.vip_apply_fixture_session($1,$2,$3,$4,$5,$6,$7,$8)',[A.order_id,'cs_test_fixtureA',event,'fixture.event',outcome,outcome==='paid'?'pi_fixtureA':null,paidAmount,'usd'])
  assert.equal(await apply('evt_fixture_pending','awaiting_payment'),'awaiting_payment')
  assert.equal(await scalar('SELECT count(*)::int FROM vip_entitlements WHERE order_id=$1',[A.order_id]),0)
  await assert.rejects(()=>apply('evt_wrong_amount','paid',1))
  assert.equal(await scalar('SELECT count(*)::int FROM vip_webhook_events WHERE event_id=$1',['evt_wrong_amount']),0)
  assert.equal(await apply('evt_fixture_paid','paid'),'paid')
  assert.equal(await apply('evt_fixture_paid','paid'),'duplicate')
  assert.equal(await apply('evt_fixture_paid_second','paid'),'terminal')
  assert.equal(await scalar('SELECT count(*)::int FROM vip_entitlements WHERE order_id=$1',[A.order_id]),1)
  assert.equal(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[A.order_id,id(2)]),null)
  for(let i=0;i<5;i++)assert.ok(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[A.order_id,id(1)]))
  assert.equal(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[A.order_id,id(1)]),null)
  const refund=()=>scalar('SELECT public.vip_apply_fixture_refund($1,$2,$3,$4,$5)',[A.order_id,'evt_fixture_refund','pi_fixtureA',amount,'usd'])
  assert.equal(await refund(),'refunded');assert.equal(await refund(),'duplicate')
  assert.equal(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[A.order_id,id(1)]),null)
  assert.equal(await scalar('SELECT active FROM vip_entitlements WHERE order_id=$1',[A.order_id]),false)
  assert.equal(await apply('evt_fixture_stale_paid','paid'),'terminal')
  assert.equal(await scalar('SELECT public FROM storage.buckets WHERE id=$1',['vip-album-fixtures']),false)
  await pg.exec("INSERT INTO storage.objects(bucket_id) VALUES('vip-album-fixtures'),('mock-public'); SET ROLE anon;")
  await assert.rejects(()=>pg.query('SELECT * FROM public.vip_orders'))
  await assert.rejects(()=>pg.query('SELECT public.vip_reserve_fixture($1,$2,$3,$4,$5)',[id(7),h(5),amount,priceId,'standard']))
  assert.equal(await scalar("SELECT count(*)::int FROM storage.objects WHERE bucket_id='vip-album-fixtures'"),0)
  assert.equal(await scalar("SELECT count(*)::int FROM storage.objects WHERE bucket_id='mock-public'"),1)
  await pg.exec('RESET ROLE')
 }finally{await pg.close()}
})
