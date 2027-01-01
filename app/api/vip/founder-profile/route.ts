import {NextRequest} from 'next/server'
import {config,db,fixtureUser,json,originOK,readJson,unavailable} from '@/lib/vip/server'
import {parseFixtureFounder} from '@/lib/vip/founder-core'
import {founderProfile} from '@/lib/vip/founder-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{const user=await fixtureUser(cfg);if(!user)return json({error:'Fixture sign-in required.'},401)
  return json(await founderProfile(cfg,user.id))
 }catch{return json({error:'Fixture profile unavailable.'},503)}
}
export async function POST(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user)return json({error:'Fixture sign-in required.'},401)
  const body=await readJson(req);if(!body)return json({error:'Invalid request.'},400)
  if(body.action==='withdraw'){
    const {error}=await db(cfg).rpc('vip_founder_withdraw_fixture',{p_user:user.id})
    if(error)throw new Error('Withdrawal unavailable')
    return json({state:'withdrawn'})
  }
  if(body.action!=='save')return json({error:'Invalid request.'},400)
  const draft=parseFixtureFounder(body)
  if(!draft)return json({error:'Use synthetic fixture details and explicit consent only.'},400)
  const {data,error}=await db(cfg).rpc('vip_founder_save_fixture',{
    p_user:user.id,p_name:draft.displayName,p_photo:draft.photoStyle,p_photo_rights:draft.photoRights,
    p_link_kind:draft.linkKind,p_link_url:draft.linkUrl,p_consent:draft.consent})
  if(error)throw new Error('Fixture profile unavailable')
  if(data!=='pending')return json({error:'Founder fixture membership required.'},403)
  return json({state:'pending'})
 }catch{return json({error:'Fixture profile unavailable.'},503)}
}
