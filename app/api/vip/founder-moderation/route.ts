import {NextRequest} from 'next/server'
import {config,db,fixtureUser,json,originOK,readJson,unavailable,UUID} from '@/lib/vip/server'
import {isFixtureModerator} from '@/lib/vip/founder-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user||!await isFixtureModerator(cfg,user))return json({error:'Fixture moderation denied.'},403)
  const {data,error}=await db(cfg).from('vip_founder_profiles')
    .select('id,display_name,photo_style,photo_rights,link_kind,link_url,consent_at,updated_at')
    .eq('state','pending').order('updated_at').limit(100)
  if(error)throw new Error('Fixture moderation unavailable')
  return json({pending:data??[]})
 }catch{return json({error:'Fixture moderation unavailable.'},503)}
}
export async function POST(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user||!await isFixtureModerator(cfg,user))return json({error:'Fixture moderation denied.'},403)
  const body=await readJson(req)
  const id=body?.profileId,revision=body?.revision,approve=body?.approve
  if(typeof id!=='string'||!UUID.test(id)||typeof revision!=='string'||revision.length>40||!Number.isFinite(Date.parse(revision))||typeof approve!=='boolean')
    return json({error:'Invalid request.'},400)
  const {data,error}=await db(cfg).rpc('vip_founder_moderate_fixture',{p_moderator:user.id,p_profile:id,p_revision:revision,p_approve:approve})
  if(error)throw new Error('Fixture moderation unavailable')
  return data===true?json({ok:true}):json({error:'Listing changed or moderation not permitted. Refresh.'},409)
 }catch{return json({error:'Fixture moderation unavailable.'},503)}
}
