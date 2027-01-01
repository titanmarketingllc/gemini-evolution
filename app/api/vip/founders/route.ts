import {NextRequest} from 'next/server'
import {config,fixtureUser,json,originOK,unavailable} from '@/lib/vip/server'
import {founderWall} from '@/lib/vip/founder-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{
  if(!await fixtureUser(cfg))return json({error:'Fixture sign-in required.'},401)
  return json({founders:await founderWall(cfg)})
 }catch{return json({error:'Fixture wall unavailable.'},503)}
}
