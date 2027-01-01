import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { MANIFEST,SKU,bonusManifestForOffer,sessionOutcome,verifySession } from '@/lib/vip/core'
import { config,db,json,loadOrder,stripeClient,toFacts,unavailable,UUID } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const sessionEvents=new Set(['checkout.session.completed','checkout.session.async_payment_succeeded',
'checkout.session.async_payment_failed','checkout.session.expired'])

export async function POST(req:NextRequest) {
 const cfg=config()
 if(!cfg)return unavailable()
 const signature=req.headers.get('stripe-signature')
 if(!signature || Number(req.headers.get('content-length')??0)>262144)
   return json({error:'Invalid webhook.'},400)
 const stripe=stripeClient(cfg)
 let event:Stripe.Event
 try {
   const raw=await req.text()
   if(Buffer.byteLength(raw)>262144)return json({error:'Invalid webhook.'},400)
   // Fail closed. No JSON-only fallback. SDK checks signed raw bytes and timestamp.
   event=stripe.webhooks.constructEvent(raw,signature,cfg.webhookSecret)
 } catch {return json({error:'Invalid webhook.'},400)}
 if(event.livemode!==false || event.account)return json({error:'Fixture webhook only.'},400)
 try{
   if(sessionEvents.has(event.type)){
     const stub=event.data.object as Stripe.Checkout.Session
     if(stub.metadata?.vip_sku!==SKU || stub.metadata?.vip_manifest!==MANIFEST)return json({received:true})
     const id=stub.metadata?.vip_order_id
     if(!id || !UUID.test(id) || !stub.id.startsWith('cs_test_'))return json({error:'Fixture session mismatch.'},400)
     const order=await loadOrder(cfg,id)
     if(!order)return json({error:'Order reconciliation pending.'},503)
     // Never trust webhook object price/fulfillment facts; retrieve the actual Checkout Session.
     const current=await stripe.checkout.sessions.retrieve(stub.id,{expand:['line_items']})
     const facts=toFacts(current)
     if(!verifySession(facts,order))return json({error:'Order reconciliation pending.'},503)
     const outcome=sessionOutcome(event.type,facts)
     if(outcome==='ignore'){
       // Distinct events can be reordered. A paid current session after an old
       // failure event is not fulfilled on that failure event; paid event handles it.
       return json({received:true})
     }
     if(outcome==='paid' && !['paid','refunded'].includes(order.state)){
       const payment=await stripe.paymentIntents.retrieve(facts.paymentIntentId!,{expand:['latest_charge']})
       const charge=payment.latest_charge
       if(payment.livemode || payment.status!=='succeeded' || payment.amount_received!==order.amount_cents ||
        payment.currency!==order.currency || payment.metadata?.vip_order_id!==order.id ||
        payment.metadata?.vip_sku!==SKU || payment.metadata?.vip_manifest!==MANIFEST || payment.metadata?.vip_offer!==order.offer || payment.metadata?.vip_bonus_manifest!==bonusManifestForOffer(order.offer) ||
        !charge || typeof charge==='string' || charge.refunded || charge.amount_refunded>0)
          return json({error:'Payment reconciliation pending.'},503)
     }
     const {error}=await db(cfg).rpc('vip_apply_fixture_session',{
       p_order:order.id,p_session:facts.id,p_event:event.id,p_type:event.type,
       p_outcome:outcome,p_intent:facts.paymentIntentId,p_amount:facts.amount,p_currency:facts.currency,
     })
     if(error)return json({error:'Fulfillment retry required.'},503)
     return json({received:true})
   }
   if(event.type==='charge.refunded'){
      const charge=event.data.object
      const piId=typeof charge.payment_intent==='string'?charge.payment_intent:charge.payment_intent?.id
      if(!piId)return json({received:true})
      const payment=await stripe.paymentIntents.retrieve(piId,{expand:['latest_charge']})
      if(payment.metadata?.vip_sku!==SKU || payment.metadata?.vip_manifest!==MANIFEST)return json({received:true})
      const id=payment.metadata?.vip_order_id
      if(!id || !UUID.test(id) || payment.livemode)return json({error:'Fixture refund mismatch.'},400)
      const order=await loadOrder(cfg,id)
      const current=payment.latest_charge
      if(!order || payment.metadata?.vip_offer!==order.offer || !current || typeof current==='string' || current.id!==charge.id)
        return json({error:'Refund reconciliation pending.'},503)
      if(current.amount_refunded===0)return json({received:true})
      if(!current.refunded)return json({error:'Partial refund requires operator review.'},503)
      if(order.payment_intent_id!==piId || current.amount_refunded!==order.amount_cents ||
        current.amount!==order.amount_cents || current.currency!==order.currency)
        return json({error:'Refund reconciliation pending.'},503)
      const {error}=await db(cfg).rpc('vip_apply_fixture_refund',{p_order:order.id,p_event:event.id,p_intent:piId,p_amount:current.amount_refunded,p_currency:current.currency})
      if(error)return json({error:'Refund retry required.'},503)
      return json({received:true})
   }
   return json({received:true})
 }catch{return json({error:'Webhook reconciliation pending.'},503)}
}
