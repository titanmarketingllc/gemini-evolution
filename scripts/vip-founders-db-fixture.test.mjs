import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
const id=n=>'bbbbbbbb-bbbb-4bbb-bbbb-'+String(n).padStart(12,'0')
const migration=readFileSync(new URL('./004_vip_founders_fixture.sql',import.meta.url),'utf8')
test('isolated founder membership/consent/moderation/withdrawal and gross donation ledger',async()=>{
 const pg=new PGlite()
 try{
  await pg.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS; CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY);")
  await pg.exec(migration)
  const scalar=async(sql,args=[])=>Object.values((await pg.query(sql,args)).rows[0])[0]
  const wall=async()=>(await pg.query('SELECT * FROM public.vip_founder_wall_fixture()')).rows
  const save=(user,name,photo,rights,kind,url,consent)=>scalar('SELECT public.vip_founder_save_fixture($1,$2,$3,$4,$5,$6,$7)',[user,name,photo,rights,kind,url,consent])
  const mod=(actor,item,approved)=>scalar('SELECT public.vip_founder_moderate_fixture($1,$2,$3,$4)',[actor,item.id,item.revision,approved])
  const profile=async(user)=>(await pg.query('SELECT id,updated_at::text AS revision,state,display_name,photo_style,link_url,consent_at FROM public.vip_founder_profiles WHERE user_id=$1',[user])).rows[0]
  for(let n=1;n<=4;n++)await pg.query('INSERT INTO auth.users VALUES($1)',[id(n)])
  await pg.query('INSERT INTO public.vip_founder_memberships(user_id) VALUES($1),($2)',[id(1),id(2)])
  await pg.query('INSERT INTO public.vip_founder_moderators(user_id) VALUES($1),($2)',[id(1),id(3)])
  assert.equal(await save(id(4),'Fixture Founder 04','none',false,null,null,true),'unavailable')
  assert.equal(await save(id(1),'Fixture Founder 01','sunrise',true,'charity','https://example.invalid/charity',false),'invalid')
  assert.equal(await save(id(1),'Fixture Founder 01','sunrise',false,null,null,true),'invalid')
  assert.equal(await save(id(1),'Fixture Founder 01','sunrise',true,'charity','https://example.invalid.evil.invalid/charity',true),'invalid')
  assert.equal(await save(id(1),'Fixture Founder 01','sunrise',true,'charity','https://example.invalid/charity',true),'pending')
  let p=await profile(id(1))
  assert.equal((await wall()).length,0)
  assert.equal(await mod(id(1),p,true),false)
  assert.equal(await mod(id(2),p,true),false)
  assert.equal(await mod(id(3),p,true),true)
  assert.equal((await wall()).length,1)
  assert.equal((await wall())[0].display_name,'Fixture Founder 01')
  assert.equal('user_id' in (await wall())[0],false)
  assert.equal(await save(id(1),'Fixture Founder 02','none',false,null,null,true),'pending')
  assert.equal((await wall()).length,0)
  assert.equal(await mod(id(3),p,true),false)
  p=await profile(id(1));assert.equal(await mod(id(3),p,true),true)
  assert.equal((await wall())[0].display_name,'Fixture Founder 02')
  await pg.query('UPDATE public.vip_founder_memberships SET active=false WHERE user_id=$1',[id(1)])
  assert.equal((await wall()).length,0)
  assert.equal(await scalar('SELECT public.vip_founder_withdraw_fixture($1)',[id(1)]),'withdrawn')
  p=await profile(id(1));assert.equal(p.state,'withdrawn');assert.equal(p.display_name,null);assert.equal(p.photo_style,null);assert.equal(p.link_url,null);assert.equal(p.consent_at,null)
  assert.equal(await save(id(2),'Fixture Founder 03','none',false,null,null,true),'pending')
  p=await profile(id(2));assert.equal(await mod(id(3),p,false),true)
  assert.equal((await profile(id(2))).display_name,null)
  await pg.query("INSERT INTO public.vip_donation_fixture_ledger(simulated_event_id,gross_cents,processor_fee_cents) VALUES('fixture-ledger-0001',1000,NULL),('fixture-ledger-0002',1000,59)")
  await pg.query("INSERT INTO public.vip_donation_fixture_ledger(simulated_event_id,gross_cents,processor_fee_cents,refunded_cents) VALUES('fixture-ledger-0003',1000,59,1000)")
  let rows=(await pg.query('SELECT net_receipt_cents,studio_top_up_cents,remittance_target_cents FROM public.vip_donation_fixture_ledger ORDER BY simulated_event_id')).rows
  assert.deepEqual(rows,[{net_receipt_cents:null,studio_top_up_cents:null,remittance_target_cents:1000},{net_receipt_cents:941,studio_top_up_cents:59,remittance_target_cents:1000},{net_receipt_cents:-59,studio_top_up_cents:59,remittance_target_cents:0}])
  await assert.rejects(()=>pg.query("INSERT INTO public.vip_donation_fixture_ledger(simulated_event_id,gross_cents) VALUES('fixture-ledger-0002',1000)"))
  await pg.exec('SET ROLE anon')
  await assert.rejects(()=>pg.query('SELECT * FROM public.vip_founder_profiles'))
  await assert.rejects(()=>pg.query('SELECT * FROM public.vip_founder_wall_fixture()'))
  await assert.rejects(()=>pg.query('SELECT * FROM public.vip_donation_fixture_ledger'))
  await pg.exec('RESET ROLE')
 }finally{await pg.close()}
})
