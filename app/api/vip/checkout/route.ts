import { NextRequest } from 'next/server'
import { checkout,config,fixtureUser,json,loadOrder,originOK,readJson,reserve,stateView,gateKind,unavailable } from '@/lib/vip/server'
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
    if(Object.keys(body).some(k=>k!=='offer'))return json({error:'Invalid request.'},400)
    const kind=await gateKind(cfg,user.id)
    if(!kind || (kind==='comp'&&body.offer!=='standard'))return json({error:'Invitation is not available.'},403)
    const result=await reserve(cfg,user.id,body.offer)
    if(!result.ok || !result.order_id) return json({error:'Invitation is not available.'},result.limited?429:400)
    const order=await loadOrder(cfg,result.order_id,user.id)
    if(!order)return json({error:'Order unavailable.'},503)
    if(order.state==='comped' || order.state==='paid' || order.state==='refunded' || order.state==='awaiting_payment')
      return json(stateView(order))
    const url=await checkout(cfg,order,user.id,user.email)
    return json({...stateView(order),url})
  } catch { return json({error:'Checkout unavailable; no download has been issued. Check order status before retrying.'},503) }
}
