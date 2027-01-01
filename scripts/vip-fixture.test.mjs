import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {getVipConfig,hashCode,normalizeCode,sameOrigin,isFixtureIdentity,verifySession,sessionOutcome,terminalState,mayDownload,SKU,MANIFEST,BONUS_MANIFEST,validAsset} from '../lib/vip/core.ts'

const base = { VIP_STAGE_ENABLED:'true',VIP_MODE:'synthetic_test',VERCEL_ENV:'preview',NODE_ENV:'production',
 VIP_SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',NEXT_PUBLIC_SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',
 VIP_SUPABASE_ANON_KEY:'synthetic-anon-placeholder',NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-anon-placeholder',
 VIP_SUPABASE_SERVICE_ROLE_KEY:'synthetic-role-placeholder',VIP_CODE_HMAC_KEY:'unit-test-not-a-secret-32-characters',
 VIP_STRIPE_TEST_KEY:'sk_test_fixture_placeholder',VIP_STRIPE_TEST_WEBHOOK_SECRET:'whsec_fixture_placeholder',
 VIP_FIXTURE_PRICE_ID:'price_fixture_placeholder',VIP_FIXTURE_PRICE_CENTS:'999',VIP_FIXTURE_FOUNDER_PRICE_ID:'price_founder_fixture_placeholder',VIP_FIXTURE_FOUNDER_PRICE_CENTS:'2999',VIP_FIXTURE_SITE_ORIGIN:'https://fixture.example.invalid',
 VIP_TEST_IDENTITIES:'fixture@example.invalid'}
const o={id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',kind:'paid',offer:'standard',amount_cents:999,currency:'usd',sku:SKU,manifest_id:MANIFEST,stripe_session_id:'cs_test_fixture',price_id:'price_fixture_placeholder'}
const s={id:'cs_test_fixture',orderId:o.id,offer:'standard',sku:SKU,manifest:MANIFEST,bonusManifest:'none',paymentStatus:'paid',status:'complete',currency:'usd',amount:999,
 priceId:'price_fixture_placeholder',quantity:1,lineCount:1,totalDiscount:0,mode:'payment',livemode:false,paymentIntentId:'pi_fixture'}

test('disabled absent flags and production cannot activate',()=>{
 assert.equal(getVipConfig({}),null)
 assert.equal(getVipConfig({...base,VIP_STAGE_ENABLED:'false'}),null)
 assert.equal(getVipConfig({...base,VERCEL_ENV:'production'}),null)
 assert.equal(getVipConfig({...base,VERCEL_ENV:'development'}),null)
 assert.equal(getVipConfig({...base,VIP_MODE:'live'}),null)
})
test('fixture config rejects actual artist domain, live key, nonisolated database and non-fixture identity',()=>{
 let cfg=getVipConfig(base)
 assert.ok(cfg)
 for(const overrides of [
  {VIP_FIXTURE_SITE_ORIGIN:'https://www.thegeminievolution.com'},
  {VIP_FIXTURE_SITE_ORIGIN:'https://tablerockstudios.com'},
  {VIP_STRIPE_TEST_KEY:'sk_live_should_never_enable'},
  {VIP_SUPABASE_URL:'https://fmztdzujcrgzlsrlpaol.supabase.co',NEXT_PUBLIC_SUPABASE_URL:'https://fmztdzujcrgzlsrlpaol.supabase.co'},
  {VIP_SUPABASE_URL:'https://ngnhakdvvzrkyshtvhpz.supabase.co',NEXT_PUBLIC_SUPABASE_URL:'https://ngnhakdvvzrkyshtvhpz.supabase.co'},
  {NEXT_PUBLIC_SUPABASE_URL:'https://wrongref.supabase.co'},
  {VIP_SUPABASE_SERVICE_ROLE_KEY:base.VIP_SUPABASE_ANON_KEY},
  {VIP_CODE_HMAC_KEY:'weak'},
  {VIP_TEST_IDENTITIES:'fixture@example.com'},
  {VIP_FIXTURE_PRICE_CENTS:'0'},
  {VIP_FIXTURE_PRICE_CENTS:'12.99'},
  {VIP_FIXTURE_FOUNDER_PRICE_CENTS:'999'},
  {VIP_FIXTURE_FOUNDER_PRICE_ID:'price_fixture_placeholder'},
  {VIP_STRIPE_TEST_WEBHOOK_SECRET:''},
 ]) assert.equal(getVipConfig({...base,...overrides}),null,JSON.stringify(Object.keys(overrides)))
 assert.equal(isFixtureIdentity('FIXTURE@example.invalid',cfg),true)
 assert.equal(isFixtureIdentity('other@example.invalid',cfg),false)
 assert.equal(sameOrigin(null,cfg),false)
 assert.equal(sameOrigin('https://fixture.example.invalid.evil.invalid',cfg),false)
 assert.equal(sameOrigin('https://fixture.example.invalid',cfg),true)
})
test('canonical HMAC rejects malformed codes and weak keys; raw code never stored by hash function',()=>{
 const code='SYNTHETIC-UNIT-ONLY-TEST'
 const key=base.VIP_CODE_HMAC_KEY
 assert.equal(normalizeCode(' '+code.toLowerCase()+' '),code)
 assert.equal(hashCode(code,key),hashCode(' '+code.toLowerCase()+' ',key))
 assert.match(hashCode(code,key),/^[a-f0-9]{64}$/)
 assert.notEqual(hashCode(code,key),hashCode(code,key+'other'))
 assert.equal(hashCode('short',key),null)
 assert.equal(hashCode('SYNTHETIC@UNIT-ONLY-TEST',key),null)
 assert.equal(hashCode(code,'bad'),null)
 assert.equal(hashCode('X'.repeat(81),key),null)
})
test('retrieved session must match immutable order, SKU, manifest, one price, quantity, currency and exact cents',()=>{
 assert.equal(verifySession(s,o),true)
 assert.equal(verifySession({...s,offer:'founders',bonusManifest:BONUS_MANIFEST,amount:2999,priceId:'price_founder_fixture_placeholder'},{...o,offer:'founders',amount_cents:2999,price_id:'price_founder_fixture_placeholder'}),true)
 assert.equal(verifySession({...s,offer:'founders'},o),false)
 assert.equal(verifySession(s,{...o,stripe_session_id:null}),true)
 for(const overrides of [{livemode:true},{id:'cs_live_fixture'},{orderId:'unrelated'},{sku:'other'},{manifest:'bad'},{bonusManifest:BONUS_MANIFEST},{amount:1},
 {currency:'eur'},{priceId:'price_other'},{quantity:2},{lineCount:2},{totalDiscount:50},{mode:'subscription'}])
  assert.equal(verifySession({...s,...overrides},o),false)
 assert.equal(verifySession(s,{...o,kind:'comp',amount_cents:0,price_id:null}),false)
 assert.equal(verifySession(s,{...o,stripe_session_id:'cs_test_other'}),false)
})
test('only settled checkout fulfills; delayed, failed, expired and unrelated states do not',()=>{
 assert.equal(sessionOutcome('checkout.session.completed',s),'paid')
 assert.equal(sessionOutcome('checkout.session.async_payment_succeeded',s),'paid')
 assert.equal(sessionOutcome('checkout.session.completed',{...s,paymentStatus:'unpaid'}),'awaiting_payment')
 assert.equal(sessionOutcome('checkout.session.completed',{...s,paymentStatus:'no_payment_required'}),'ignore')
 assert.equal(sessionOutcome('checkout.session.completed',{...s,paymentIntentId:null}),'ignore')
 assert.equal(sessionOutcome('checkout.session.completed',{...s,status:'open'}),'ignore')
 assert.equal(sessionOutcome('checkout.session.async_payment_failed',{...s,paymentStatus:'unpaid'}),'failed')
 assert.equal(sessionOutcome('checkout.session.expired',{...s,status:'expired',paymentStatus:'unpaid'}),'expired')
 assert.equal(sessionOutcome('charge.refunded',s),'ignore')
})
test('policy: paid terminal, refund revokes, delayed payment can settle, duplicate comp does not become a payment',()=>{
 assert.equal(terminalState('awaiting_payment','paid'),'paid')
 assert.equal(terminalState('paid','paid'),'paid')
 assert.equal(terminalState('paid','expired'),'paid')
 assert.equal(terminalState('paid','refunded'),'refunded')
 assert.equal(terminalState('refunded','paid'),'refunded')
 assert.equal(terminalState('comped','paid'),'comped')
 assert.equal(terminalState('expired','paid'),'expired')
})
test('owner entitlement only; pending, failure, revoked and other identities denied',()=>{
 assert.equal(mayDownload('a','a','paid',true),true)
 assert.equal(mayDownload('a','a','comped',true),true)
 for(const state of ['reserved','awaiting_payment','failed','expired','refunded']) assert.equal(mayDownload('a','a',state,true),false)
 assert.equal(mayDownload('a','b','paid',true),false)
 assert.equal(mayDownload('a','a','paid',false),false)
})
test('static implementation contract: database and raw-signature boundaries present (not live integration)',()=>{
 const migration=readFileSync(new URL('./003_vip_album_fixture.sql',import.meta.url),'utf8')
 assert.match(migration,/CREATE UNIQUE INDEX vip_one_open_album_order_per_user/)
 assert.match(migration,/FOR UPDATE/)
 assert.match(migration,/pg_advisory_xact_lock/)
 assert.match(migration,/v_count>=10/)
 assert.match(migration,/v_count>=v_code\.max_uses/)
 assert.match(migration,/ON CONFLICT\(event_id\) DO NOTHING/)
 assert.match(migration,/vip_entitlements[\s\S]+UNIQUE\(user_id,sku\)/)
 assert.match(migration,/ENABLE ROW LEVEL SECURITY/g)
 assert.match(migration,/REVOKE ALL ON TABLE[\s\S]+FROM PUBLIC,anon,authenticated/)
 assert.match(migration,/REVOKE EXECUTE ON FUNCTION[\s\S]+FROM PUBLIC,anon,authenticated/)
 assert.match(migration,/vip-album-fixtures','vip-album-fixtures',false/)
 assert.match(migration,/AS RESTRICTIVE FOR ALL TO anon,authenticated/)
 const webhook=readFileSync(new URL('../app/api/vip/webhook/route.ts',import.meta.url),'utf8')
 assert.match(webhook,/stripe\.webhooks\.constructEvent\(raw,signature,cfg\.webhookSecret\)/)
 assert.match(webhook,/checkout\.sessions\.retrieve\(stub\.id/)
 assert.doesNotMatch(webhook,/JSON\.parse/)
 assert.match(webhook,/paymentIntents\.retrieve/)
 assert.match(webhook,/Fulfillment retry required/)
 const server=readFileSync(new URL('../lib/vip/server.ts',import.meta.url),'utf8')
 assert.match(server,/bucket\.data\.public!==false/)
 assert.match(server,/createSignedUrl\(key,60/)
 assert.match(server,/idempotencyKey:'gemini-vip-fixture-order:'/)
 const checkout=readFileSync(new URL('../app/api/vip/checkout/route.ts',import.meta.url),'utf8')
 const gate=readFileSync(new URL('../app/api/vip/gate/route.ts',import.meta.url),'utf8')
 assert.match(gate,/hashCode\(body\.code,cfg\.codeHmacKey\)/)
 assert.match(checkout,/gateKind\(cfg,user.id\)/)
 assert.doesNotMatch(checkout,/body\.code/)
 assert.match(checkout,/body\.offer/)
 assert.match(checkout,/const user=await fixtureUser\(cfg\)/)
 assert.doesNotMatch(checkout,/body\.(amount|price|userId|priceId)/)
})

test('only fixed album and separately verified Founders bonus asset names are accepted',()=>{assert.equal(validAsset('album'),true);assert.equal(validAsset('bonus'),true);for(const v of [null,'../bonus.zip','fixture/founders-bonus-placeholder.zip','https://example.invalid/file','ALBUM'])assert.equal(validAsset(v),false)})

test('offers are not rendered on locked page and checkout is gate-only',()=>{const page=readFileSync(new URL('../app/vip/page.tsx',import.meta.url),'utf8');assert.doesNotMatch(page,/\$9\.99|\$29\.99|APPROVED_ALBUM_PRICE_CENTS/);const route=readFileSync(new URL('../app/api/vip/status/route.ts',import.meta.url),'utf8');assert.match(route,/offers:gateOffers\(kind\)/);const server=readFileSync(new URL('../lib/vip/server.ts',import.meta.url),'utf8');assert.match(server,/if\(!kind\)return \[\]/);assert.match(server,/amount:0,listAmount:STANDARD_PRICE_CENTS/);assert.match(server,/vip_reserve_gated_fixture/);const checkout=readFileSync(new URL('../app/api/vip/checkout/route.ts',import.meta.url),'utf8');assert.match(checkout,/order.state==='comped'[\s\S]+return json\(stateView\(order\)\)[\s\S]+await checkout/);const admin=readFileSync(new URL('../app/api/vip/admin-codes/route.ts',import.meta.url),'utf8');assert.match(admin,/randomBytes\(18\)/);assert.match(admin,/hashCode\(code,cfg.codeHmacKey\)/)})
