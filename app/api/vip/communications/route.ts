import { NextRequest } from 'next/server'
import {config,db,fixtureUser,json,originOK,readJson,unavailable} from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable();if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user)return json({error:'Fixture sign-in required.'},401)
  const client=db(cfg)
  const [prefs,receipts]=await Promise.all([client.rpc('vip_newsletter_state_fixture',{p_user:user.id}),client.rpc('vip_receipt_state_fixture',{p_user:user.id})])
  if(prefs.error||receipts.error)throw Error('Communications unavailable')
  return json({subscribed:prefs.data===true,receipts:receipts.data??[],delivery:'synthetic_not_sent'})
 }catch{return json({error:'Communications unavailable.'},503)}
}
export async function POST(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable();if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user)return json({error:'Fixture sign-in required.'},401)
  const body=await readJson(req)
  if(!body||Object.keys(body).some(k=>!['action','affirmative','version'].includes(k))||
   (body.action!=='subscribe'&&body.action!=='unsubscribe')||body.version!=='fixture-newsletter-v1'||
   (body.action==='subscribe'&&body.affirmative!==true))return json({error:'Explicit consent required.'},400)
  const {data,error}=await db(cfg).rpc('vip_record_newsletter_fixture',{p_user:user.id,p_subscribe:body.action==='subscribe',p_affirmative:body.action==='subscribe',p_version:'fixture-newsletter-v1'})
  if(error||data!==true)throw Error('Communications unavailable')
  return json({ok:true,subscribed:body.action==='subscribe',delivery:'synthetic_not_sent'})
 }catch{return json({error:'Communications unavailable.'},503)}
}
