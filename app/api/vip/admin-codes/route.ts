import { NextRequest } from 'next/server'
import { randomBytes } from 'node:crypto'
import {hashCode} from '@/lib/vip/core'
import {config,db,fixtureUser,fixtureCodeAdmin,json,originOK,readJson,unavailable,UUID} from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable();if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user||!await fixtureCodeAdmin(cfg,user))return json({error:'Admin unavailable.'},403)
  const {data,error}=await db(cfg).rpc('vip_list_codes_fixture',{p_actor:user.id})
  if(error)throw Error('Admin unavailable')
  return json({codes:data??[]})
 }catch{return json({error:'Admin unavailable.'},503)}
}
export async function POST(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable();if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user||!await fixtureCodeAdmin(cfg,user))return json({error:'Admin unavailable.'},403)
  const body=await readJson(req);if(!body)return json({error:'Request refused.'},400)
  if(body.action==='revoke'){
   if(typeof body.id!=='string'||!UUID.test(body.id))return json({error:'Request refused.'},400)
   const {data,error}=await db(cfg).rpc('vip_revoke_code_fixture',{p_actor:user.id,p_code:body.id});if(error||data!==true)return json({error:'Revocation unavailable.'},400)
   return json({ok:true})
  }
  if(body.action!=='create'||typeof body.source!=='string'||!/^fixture-[A-Za-z0-9 ._-]{1,56}$/.test(body.source)||!['paid','comp'].includes(String(body.kind))||typeof body.cap!=='number'||!Number.isSafeInteger(body.cap)||body.cap<1||body.cap>1000||typeof body.days!=='number'||!Number.isSafeInteger(body.days)||body.days<1||body.days>30)return json({error:'Invalid invitation settings.'},400)
  const code=randomBytes(18).toString('hex').toUpperCase()
  const hash=hashCode(code,cfg.codeHmacKey);if(!hash)throw Error('Code generation unavailable')
  const {data,error}=await db(cfg).rpc('vip_create_code_fixture',{p_actor:user.id,p_hash:hash,p_source:body.source,p_kind:body.kind,p_expiry:new Date(Date.now()+body.days*86400000).toISOString(),p_cap:body.cap})
  if(error||!data)throw Error('Code generation unavailable')
  return json({ok:true,code}) // One-time return to authorized fixture administrator only. Never log or persist raw code.
 }catch{return json({error:'Admin unavailable.'},503)}
}
