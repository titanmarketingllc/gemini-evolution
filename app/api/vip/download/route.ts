import { validAsset } from '@/lib/vip/core'
import { NextRequest,NextResponse } from 'next/server'
import { config,fixtureUser,json,originOK,signedFixtureDownload,unavailable,UUID } from '@/lib/vip/server'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function POST(req:NextRequest) {
 const cfg=config()
 if(!cfg)return unavailable()
 if(!originOK(req,cfg))return json({error:'Request refused.'},403)
 try{
  const user=await fixtureUser(cfg)
  if(!user)return json({error:'Fixture sign-in required.'},401)
  if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') || Number(req.headers.get('content-length')??0)>512)
    return json({error:'Invalid request.'},400)
  const raw=await req.text()
  if(Buffer.byteLength(raw)>512)return json({error:'Invalid request.'},400)
  const params=new URLSearchParams(raw)
  const orderId=params.get('orderId'), assetKind=params.get('asset')
  if(!orderId || !UUID.test(orderId) || !validAsset(assetKind))return json({error:'Invalid request.'},400)
  const url=await signedFixtureDownload(cfg,orderId,user.id,assetKind)
  if(!url)return json({error:'Download not available.'},403)
  // This is a time-limited signed URL for a private fixture, not a raw/public file URL.
  return NextResponse.redirect(url,{status:303,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}})
 }catch{return json({error:'Download unavailable.'},503)}
}
