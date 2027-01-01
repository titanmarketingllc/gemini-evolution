// No network. Exercise exact SDK's raw Stripe signature verification with fake inputs.
import test from 'node:test'
import assert from 'node:assert/strict'
import Stripe from 'stripe'
const stripe=new Stripe('sk_test_fixture_placeholder')
const payload=JSON.stringify({id:'evt_fixture_only',object:'event',type:'checkout.session.completed',livemode:false,data:{object:{id:'cs_test_fixture'}}})
const secret='whsec_fixture_only_not_a_real_secret'
test('Stripe SDK accepts only valid current signatures over exact raw bytes',()=>{
 const header=stripe.webhooks.generateTestHeaderString({payload,secret})
 assert.equal(stripe.webhooks.constructEvent(payload,header,secret).id,'evt_fixture_only')
 assert.throws(()=>stripe.webhooks.constructEvent(payload+' ',header,secret))
 assert.throws(()=>stripe.webhooks.constructEvent(payload,header,'whsec_wrong_fixture'))
 assert.throws(()=>stripe.webhooks.constructEvent(payload,'',secret))
 const stale=stripe.webhooks.generateTestHeaderString({payload,secret,timestamp:Math.floor(Date.now()/1000)-600})
 assert.throws(()=>stripe.webhooks.constructEvent(payload,stale,secret))
})
