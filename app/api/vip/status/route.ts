import {NextRequest} from 'next/server'
import { config,fixtureUser,json,latestOrder,originOK,stateView,unavailable } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest) {
  const cfg=config()
  if(!cfg)return unavailable()
  if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
  try{
    const user=await fixtureUser(cfg)
    if(!user)return json({error:'Fixture sign-in required.'},401)
    return json(stateView(await latestOrder(cfg,user.id)))
  }catch{return json({error:'Order status unavailable.'},503)}
}
