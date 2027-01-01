import { NextRequest } from 'next/server'
import { hashCode } from '@/lib/vip/core'
import { checkout,config,fixtureUser,json,loadOrder,originOK,readJson,reserve,stateView,unavailable } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function POST(req:NextRequest) {
  const cfg=config()
  if(!cfg)return unavailable()
  if(!originOK(req,cfg))return json({error:'Request refused.'},403)
  try {
    const user=await fixtureUser(cfg)
    if(!user || !user.email)return json({error:'Fixture sign-in required.'},401)
    const body=await readJson(req)
    if(!body || (body.offer!=='standard'&&body.offer!=='founders'))return json({error:'Choose an album option.'},400)
    // Malformed codes still pass through the reservation rate limiter, without matching a valid hash.
    const codeHash=hashCode(body.code,cfg.codeHmacKey)??'invalid-format'
    const result=await reserve(cfg,user.id,codeHash,body.offer)
    if(!result.ok || !result.order_id) return json({error:'Invitation is not available.'},result.limited?429:400)
    const order=await loadOrder(cfg,result.order_id,user.id)
    if(!order)return json({error:'Order unavailable.'},503)
    if(order.state==='comped' || order.state==='paid' || order.state==='refunded' || order.state==='awaiting_payment')
      return json(stateView(order))
    const url=await checkout(cfg,order,user.id,user.email)
    return json({...stateView(order),url})
  } catch { return json({error:'Checkout unavailable; no download has been issued. Check order status before retrying.'},503) }
}
