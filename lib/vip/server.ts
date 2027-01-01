import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { BUCKET, MANIFEST, OBJECT_KEY, BONUS_OBJECT_KEY, bonusManifestForOffer, SKU, STANDARD_PRICE_CENTS, FOUNDERS_PRICE_CENTS, getVipConfig, isFixtureIdentity, sameOrigin,
  type ExpectedOrder, type SessionFacts, type VipConfig, type VipState, type VipOffer, type VipAsset } from './core'

export type VipOrder = ExpectedOrder & { state: VipState; user_id:string; payment_intent_id:string|null; created_at:string }
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function config() { return getVipConfig(process.env) }
export function json(body:unknown,status=200) {
  return NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}})
}
export function unavailable() { return json({error:'Invitation access is not enabled.'},503) }
export function originOK(req:NextRequest,cfg:VipConfig,mutation=true) {
  return req.nextUrl.origin === cfg.siteOrigin && (!mutation || sameOrigin(req.headers.get('origin'),cfg))
}
export async function readJson(req:NextRequest):Promise<Record<string,unknown>|null> {
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null
  if (Number(req.headers.get('content-length')??0)>2048) return null
  const raw=await req.text()
  if (Buffer.byteLength(raw)>2048) return null
  try { const body=JSON.parse(raw); return body && typeof body==='object' && !Array.isArray(body) ? body : null } catch { return null }
}
export async function fixtureAuth(cfg:VipConfig) {
  const jar=await cookies()
  return createServerClient(cfg.databaseUrl,cfg.anonKey,{
    cookies:{ getAll(){return jar.getAll()},setAll(items){for(const item of items)jar.set(item.name,item.value,item.options)} },
  })
}
export async function fixtureUser(cfg:VipConfig) {
  const auth=await fixtureAuth(cfg)
  const {data:{user},error}=await auth.auth.getUser()
  if (error || !user || !user.email_confirmed_at || user.is_anonymous || !isFixtureIdentity(user.email,cfg)) return null
  return user
}
export function db(cfg:VipConfig) {
  return createClient(cfg.databaseUrl,cfg.serviceKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}
export function stripeClient(cfg:VipConfig) { return new Stripe(cfg.stripeKey) }
export async function loadOrder(cfg:VipConfig,id:string,uid?:string):Promise<VipOrder|null> {
  if (!UUID.test(id)) return null
  let q=db(cfg).from('vip_orders').select('id,user_id,kind,offer,state,amount_cents,currency,sku,manifest_id,price_id,stripe_session_id,payment_intent_id,created_at').eq('id',id)
  if(uid) q=q.eq('user_id',uid)
  const {data,error}=await q.maybeSingle()
  if(error) throw new Error('VIP order unavailable')
  return data as VipOrder|null
}
export function stateView(order:VipOrder|null) {
  return order ? {orderId:order.id,state:order.state,offer:order.offer} : {state:'none'}
}
export async function latestOrder(cfg:VipConfig,uid:string):Promise<VipOrder|null> {
  const {data,error}=await db(cfg).from('vip_orders')
    .select('id,user_id,kind,offer,state,amount_cents,currency,sku,manifest_id,price_id,stripe_session_id,payment_intent_id,created_at')
    .eq('user_id',uid).eq('sku',SKU).order('created_at',{ascending:false}).limit(1).maybeSingle()
  if(error) throw new Error('VIP order unavailable')
  return data as VipOrder|null
}
export async function reserve(cfg:VipConfig,uid:string,offer:VipOffer):Promise<{ok:boolean;limited?:boolean;order_id?:string}> {
  const {data,error}=await db(cfg).rpc('vip_reserve_gated_fixture',{p_user:uid,p_offer:offer,p_amount:offer==='founders'?cfg.fixtureFounderPriceCents:cfg.fixturePriceCents,p_price:offer==='founders'?cfg.fixtureFounderPriceId:cfg.fixturePriceId})
  if(error || !data || typeof data!=='object')throw new Error('VIP reservation unavailable')
  return data
}
export function toFacts(s:Stripe.Checkout.Session):SessionFacts {
  const item=s.line_items?.data?.[0]
  const intent=typeof s.payment_intent==='string' ? s.payment_intent : s.payment_intent?.id ?? null
  return { id:s.id,orderId:s.metadata?.vip_order_id,offer:s.metadata?.vip_offer,sku:s.metadata?.vip_sku,manifest:s.metadata?.vip_manifest,bonusManifest:s.metadata?.vip_bonus_manifest,
    paymentStatus:s.payment_status,status:s.status,currency:s.currency,amount:s.amount_total,
    priceId:item?.price?.id,quantity:item?.quantity,lineCount:s.line_items?.has_more ? 2 : s.line_items?.data?.length??0,
    totalDiscount:s.total_details?.amount_discount??null,mode:s.mode,livemode:s.livemode,paymentIntentId:intent }
}
export async function checkout(cfg:VipConfig,order:VipOrder,userId:string,email:string):Promise<string|null> {
  if(order.user_id!==userId || order.kind!=='paid' || !['reserved','checkout_pending'].includes(order.state) ||
     order.sku!==SKU || order.manifest_id!==MANIFEST || order.currency!=='usd') return null
  const stripe=stripeClient(cfg)
  if(order.stripe_session_id){
    const existing=await stripe.checkout.sessions.retrieve(order.stripe_session_id)
    if (existing.livemode || !existing.id.startsWith('cs_test_') || existing.metadata?.vip_order_id!==order.id ||
        existing.metadata?.vip_sku!==SKU || existing.metadata?.vip_manifest!==MANIFEST || existing.metadata?.vip_offer!==order.offer || existing.metadata?.vip_bonus_manifest!==bonusManifestForOffer(order.offer) ||
        existing.amount_total!==order.amount_cents || existing.currency!==order.currency) throw new Error('VIP session mismatch')
    return existing.status==='open' && existing.url?.startsWith('https://checkout.stripe.com/') ? existing.url : null
  }
  // Always pinned server-side. Changing fixture configuration requires reconciliation of held orders.
  const expectedPrice=order.offer==='founders'?cfg.fixtureFounderPriceId:cfg.fixturePriceId
  const expectedAmount=order.offer==='founders'?cfg.fixtureFounderPriceCents:cfg.fixturePriceCents
  if(order.amount_cents!==expectedAmount || order.price_id!==expectedPrice)throw new Error('Fixture price changed')
  const price=await stripe.prices.retrieve(expectedPrice)
  if(price.livemode || !price.active || price.type!=='one_time' || price.currency!=='usd' ||
      price.unit_amount!==expectedAmount || price.metadata?.vip_sku!==SKU || price.metadata?.vip_manifest!==MANIFEST || price.metadata?.vip_offer!==order.offer || price.metadata?.vip_bonus_manifest!==bonusManifestForOffer(order.offer))
    throw new Error('Unverified fixture price')
  // Fixed parameters across concurrent calls; never release a hold merely on a clock.
  const expiresAt=Math.floor(new Date(order.created_at).getTime()/1000)+45*60
  if(expiresAt < Math.floor(Date.now()/1000)+31*60) return null
  const metadata={vip_order_id:order.id,vip_sku:SKU,vip_manifest:MANIFEST,vip_offer:order.offer,vip_bonus_manifest:bonusManifestForOffer(order.offer)}
  const session=await stripe.checkout.sessions.create({
    mode:'payment', line_items:[{price:expectedPrice,quantity:1}],payment_method_types:['card'],
    customer_email:email,client_reference_id:order.id,metadata,payment_intent_data:{metadata},
    allow_promotion_codes:false,automatic_tax:{enabled:false},expires_at:expiresAt,
    success_url:cfg.siteOrigin+'/vip?return=checkout',cancel_url:cfg.siteOrigin+'/vip?return=cancel',
  },{idempotencyKey:'gemini-vip-fixture-order:'+order.id})
  if(session.livemode || !session.id.startsWith('cs_test_') || !session.url?.startsWith('https://checkout.stripe.com/'))
    throw new Error('Unexpected checkout session')
  const {data,error}=await db(cfg).rpc('vip_attach_fixture_checkout',{p_order:order.id,p_user:userId,p_session:session.id})
  if(error || data!==true)throw new Error('Checkout pending reconciliation')
  return session.url
}
export async function signedFixtureDownload(cfg:VipConfig,orderId:string,uid:string,assetKind:VipAsset):Promise<string|null> {
  const rpc=assetKind==='bonus'?'vip_grant_fixture_bonus_download':'vip_grant_fixture_download'
  const {data,error}=await db(cfg).rpc(rpc,{p_order:orderId,p_user:uid})
  if(error)throw new Error('VIP entitlement unavailable')
  if(!data)return null
  // Refuse even to sign a misconfigured publicly accessible bucket. The fixed object key is a dummy ZIP only.
  const storage=db(cfg).storage
  const bucket=await storage.getBucket(BUCKET)
  if(bucket.error || !bucket.data || bucket.data.public!==false)throw new Error('Fixture bucket is not private')
  const key=assetKind==='bonus'?BONUS_OBJECT_KEY:OBJECT_KEY
  const {data:asset,error:assetError}=await storage.from(BUCKET).createSignedUrl(key,60,{download:assetKind==='bonus'?'founders-bonus-SYNTHETIC-fixture.zip':'made-to-rise-SYNTHETIC-fixture.zip'})
  if(assetError || !asset?.signedUrl)throw new Error('Fixture not available')
  const url=new URL(asset.signedUrl)
  if(url.origin!==cfg.databaseUrl || !url.pathname.includes('/object/sign/'+BUCKET+'/'))throw new Error('Unexpected fixture URL')
  return url.toString()
}

export async function gateKind(cfg:VipConfig,uid:string):Promise<'paid'|'comp'|null>{const {data,error}=await db(cfg).rpc('vip_gate_kind_fixture',{p_user:uid}); if(error)throw Error('Gate unavailable'); return data==='paid'||data==='comp'?data:null}
export function gateOffers(kind:'paid'|'comp'|null){if(!kind)return [];if(kind==='comp')return [{id:'standard',label:'Official 15-track Made to Rise',amount:0,listAmount:STANDARD_PRICE_CENTS,description:'100% invitation coupon. No payment card required.'}];return [{id:'standard',label:'Official 15-track Made to Rise',amount:STANDARD_PRICE_CENTS,description:'The complete official album.'},{id:'founders',label:'Founders Album',amount:FOUNDERS_PRICE_CENTS,description:'Official album plus separately entitled exclusive alternate versions and non-album cuts; bonus titles being finalized. Optional Founders Wall.'}]}
export async function fixtureCodeAdmin(cfg:VipConfig,user:{id:string;email?:string|null}):Promise<boolean>{if(!user.email||!cfg.fixtureIdentities.has(user.email.toLowerCase())||!(process.env.VIP_FIXTURE_ADMIN_IDENTITIES??'').split(',').map(s=>s.trim().toLowerCase()).includes(user.email.toLowerCase()))return false;const {data,error}=await db(cfg).from('vip_code_admins').select('active').eq('user_id',user.id).maybeSingle();if(error)throw Error('Admin unavailable');return data?.active===true}
