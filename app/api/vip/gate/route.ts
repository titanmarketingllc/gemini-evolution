import { NextRequest } from 'next/server'
import { hashCode } from '@/lib/vip/core'
import { config,db,fixtureUser,json,originOK,readJson,unavailable } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function POST(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user)return json({error:'Fixture sign-in required.'},401)
  const body=await readJson(req);if(!body)return json({error:'Invitation unavailable.'},400)
  const hash=hashCode(body.code,cfg.codeHmacKey)??'invalid-format'
  const {data,error}=await db(cfg).rpc('vip_open_gate_fixture',{p_user:user.id,p_hash:hash})
  if(error)throw Error('Gate unavailable')
  if(!data?.ok)return json({error:'Invitation is not available.'},data?.limited?429:400)
  return json({ok:true})
 }catch{return json({error:'Invitation unavailable.'},503)}
}
