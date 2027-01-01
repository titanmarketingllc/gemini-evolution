import { NextRequest } from 'next/server'
import { isFixtureIdentity } from '@/lib/vip/core'
import { config,fixtureAuth,json,originOK,readJson,unavailable } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function POST(req:NextRequest) {
  const cfg=config()
  if(!cfg)return unavailable()
  if(!originOK(req,cfg))return json({error:'Request refused.'},403)
  try {
    const body=await readJson(req)
    const email=typeof body?.email==='string' ? body.email.trim().toLowerCase():''
    const password=body?.password
    if(!isFixtureIdentity(email,cfg) || typeof password!=='string' || password.length<12 || password.length>200)
      return json({error:'Fixture sign-in unavailable.'},400)
    // Only manually pre-created synthetic identities. No signup, OTP, email or CRM transfer.
    const auth=await fixtureAuth(cfg)
    const {data,error}=await auth.auth.signInWithPassword({email,password})
    if(error || !data.user?.email_confirmed_at || data.user.is_anonymous)
      return json({error:'Fixture sign-in unavailable.'},401)
    return json({ok:true})
  } catch { return json({error:'Fixture sign-in unavailable.'},503) }
}
