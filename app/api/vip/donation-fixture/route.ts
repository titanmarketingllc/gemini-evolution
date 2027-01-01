import {NextRequest} from 'next/server'
import {config,db,fixtureUser,json,originOK,unavailable} from '@/lib/vip/server'
import {isFixtureModerator} from '@/lib/vip/founder-server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
// Internal synthetic ledger only: no payment endpoint, provider request, remittance,
// actual donor identity, email or charitable affiliation.
export async function GET(req:NextRequest){
 const cfg=config();if(!cfg)return unavailable()
 if(!originOK(req,cfg,false))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg);if(!user||!await isFixtureModerator(cfg,user))return json({error:'Fixture ledger denied.'},403)
  const {data,error}=await db(cfg).from('vip_donation_fixture_ledger')
   .select('gross_cents,processor_fee_cents,refunded_cents,net_receipt_cents,studio_top_up_cents,remittance_target_cents')
   .order('created_at',{ascending:false}).limit(100)
  if(error)throw new Error('Fixture ledger unavailable')
  return json({simulated:true,entries:data??[]})
 }catch{return json({error:'Fixture ledger unavailable.'},503)}
}
