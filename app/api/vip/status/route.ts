import {NextRequest} from 'next/server'
import { config,fixtureUser,json,gateKind,gateOffers,fixtureCodeAdmin,latestOrder,originOK,stateView,unavailable } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest) {
  const cfg=config()
  if(!cfg)return unavailable()
  if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
  try{
    const user=await fixtureUser(cfg)
    if(!user)return json({error:'Fixture sign-in required.'},401)
    const [order,kind,admin]=await Promise.all([latestOrder(cfg,user.id),gateKind(cfg,user.id),fixtureCodeAdmin(cfg,user)])
    return json({...stateView(order),gate:!!kind,offers:gateOffers(kind),admin})
  }catch{return json({error:'Order status unavailable.'},503)}
}
