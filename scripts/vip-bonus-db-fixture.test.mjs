import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
test('Founder bonus: separate persisted entitlement; standard/comp/pending/other-user/revoked access denied',async()=>{
 const pg=new PGlite()
 const id=n=>'dddddddd-dddd-4ddd-dddd-'+String(n).padStart(12,'0')
 const scalar=async(sql,args=[])=>Object.values((await pg.query(sql,args)).rows[0])[0]
 try{
  await pg.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS; CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY); CREATE SCHEMA storage; CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); CREATE TABLE storage.objects(bucket_id text); ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;")
  for(const name of ['003_vip_album_fixture.sql','004_vip_founders_fixture.sql','005_vip_founders_bonus_fixture.sql'])await pg.exec(readFileSync(new URL(name,import.meta.url),'utf8'))
  for(let n=1;n<=4;n++)await pg.query('INSERT INTO auth.users VALUES($1)',[id(n)])
  const h='a'.repeat(64),hc='b'.repeat(64)
  await pg.query("INSERT INTO public.vip_codes(code_hash,source_label,kind,active,expires_at,max_uses) VALUES($1,'fixture-only','paid',true,'2099-01-01',5),($2,'fixture-only','comp',true,'2099-01-01',1)",[h,hc])
  const reserve=(uid,offer,amount,price,hash=h)=>scalar('SELECT public.vip_reserve_fixture($1,$2,$3,$4,$5)',[uid,hash,amount,price,offer])
  const a=await reserve(id(1),'standard',999,'price_standard'), b=await reserve(id(2),'founders',2999,'price_founders'), c=await reserve(id(3),'standard',999,'price_standard',hc)
  const settle=(o,s,e,amt,p,outcome='paid')=>scalar('SELECT public.vip_apply_fixture_session($1,$2,$3,$4,$5,$6,$7,$8)',[o.order_id,s,e,'fixture.checkout',outcome,p,amt,'usd'])
  const grant=(o,u)=>scalar('SELECT public.vip_grant_fixture_bonus_download($1,$2)',[o.order_id,u])
  assert.equal(await grant(b,id(2)),null)
  assert.equal(await settle(b,'cs_test_bonus','evt_pending',2999,null,'awaiting_payment'),'awaiting_payment')
  assert.equal(await grant(b,id(2)),null)
  assert.equal(await settle(a,'cs_test_base','evt_base_paid',999,'pi_base'),'paid')
  assert.equal(await grant(a,id(1)),null);assert.equal(await grant(c,id(3)),null)
  assert.equal(await scalar('SELECT count(*)::int FROM vip_bonus_entitlements'),0)
  assert.equal(await settle(b,'cs_test_bonus','evt_bonus_paid',2999,'pi_bonus'),'paid')
  assert.equal(await settle(b,'cs_test_bonus','evt_bonus_paid',2999,'pi_bonus'),'duplicate')
  assert.equal(await scalar('SELECT count(*)::int FROM vip_bonus_entitlements'),1)
  assert.equal(await scalar('SELECT manifest_id FROM vip_bonus_entitlements'),'synthetic-founder-extras-v1')
  assert.equal(await grant(b,id(1)),null)
  for(let i=0;i<5;i++)assert.ok(await grant(b,id(2)))
  assert.equal(await grant(b,id(2)),null)
  assert.ok(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[b.order_id,id(2)]))
  assert.ok(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[a.order_id,id(1)]))
  assert.equal(await scalar('SELECT public.vip_apply_fixture_refund($1,$2,$3,$4,$5)',[b.order_id,'evt_refund','pi_bonus',2999,'usd']),'refunded')
  assert.equal(await scalar('SELECT active FROM vip_bonus_entitlements'),false)
  assert.equal(await scalar('SELECT active FROM vip_entitlements WHERE order_id=$1',[b.order_id]),false)
  assert.equal(await scalar('SELECT active FROM vip_founder_memberships WHERE user_id=$1',[id(2)]),false)
  assert.equal(await grant(b,id(2)),null); assert.equal(await scalar('SELECT public.vip_grant_fixture_download($1,$2)',[b.order_id,id(2)]),null)
  await pg.exec('SET ROLE anon');await assert.rejects(()=>pg.query('SELECT * FROM vip_bonus_entitlements'));await assert.rejects(()=>pg.query('SELECT public.vip_grant_fixture_bonus_download($1,$2)',[b.order_id,id(2)]));await pg.exec('RESET ROLE')
 }finally{await pg.close()}
})
