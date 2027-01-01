// Pure controls; no network, provider SDK, real key, code or master.
import { createHmac } from 'node:crypto'

export type VipKind = 'paid' | 'comp'
export type VipOffer = 'standard' | 'founders'
export const STANDARD_PRICE_CENTS = 999
export const FOUNDERS_PRICE_CENTS = 2999
export type VipState = 'reserved' | 'checkout_pending' | 'awaiting_payment' | 'paid' | 'comped' | 'failed' | 'expired' | 'refunded'
export type VipConfig = {
  siteOrigin: string
  databaseUrl: string
  anonKey: string
  serviceKey: string
  stripeKey: string
  webhookSecret: string
  codeHmacKey: string
  fixturePriceId: string
  fixturePriceCents: number
  fixtureFounderPriceId: string
  fixtureFounderPriceCents: number
  fixtureIdentities: ReadonlySet<string>
}
export const SKU = 'made-to-rise-fixture'
export const MANIFEST = 'synthetic-fixture-v1'
export const BUCKET = 'vip-album-fixtures'
export const OBJECT_KEY = 'fixture/placeholder.zip'
export const BONUS_OBJECT_KEY = 'fixture/founders-bonus-placeholder.zip'
export const BONUS_MANIFEST = 'synthetic-founder-extras-v1'
export type VipAsset = 'album' | 'bonus'
export function bonusManifestForOffer(offer:VipOffer):string {return offer==='founders'?BONUS_MANIFEST:'none'}
export function validAsset(value:unknown):value is VipAsset {return value==='album'||value==='bonus'}
const FORBIDDEN_PROJECTS = new Set(['fmztdzujcrgzlsrlpaol', 'ngnhakdvvzrkyshtvhpz', 'foohyfiunfvhgaycbxmf'])

type Env = Record<string, string | undefined>
function getUrl(value: string | undefined): URL | null {
  try { return value ? new URL(value) : null } catch { return null }
}
export function getVipConfig(e: Env): VipConfig | null {
  // This branch is deliberately incapable of live checkout, even if deployed to production.
  if (e.VIP_STAGE_ENABLED !== 'true' || e.VIP_MODE !== 'synthetic_test') return null
  if (e.VERCEL_ENV === 'production') return null
  if (!(e.VERCEL_ENV === 'preview' || (!e.VERCEL_ENV && ['test','development'].includes(e.NODE_ENV ?? '')))) return null
  const db = getUrl(e.VIP_SUPABASE_URL), origin = getUrl(e.VIP_FIXTURE_SITE_ORIGIN)
  if (!db || db.protocol !== 'https:' || db.pathname !== '/' || db.search || db.hash || db.username || db.password) return null
  const ref = /^([a-z0-9]{20})\.supabase\.co$/.exec(db.hostname)?.[1]
  if (!ref || FORBIDDEN_PROJECTS.has(ref) || db.port) return null
  // Existing preview UI must also point at the same isolated fixture database, never production.
  if (getUrl(e.NEXT_PUBLIC_SUPABASE_URL)?.origin !== db.origin) return null
  if (!origin || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) return null
  if (!(origin.protocol === 'https:' || (origin.protocol === 'http:' && ['localhost','127.0.0.1'].includes(origin.hostname)))) return null
  if (/(^|\.)thegeminievolution\.com$|(^|\.)tablerockstudios\.com$/.test(origin.hostname)) return null
  if (!e.VIP_SUPABASE_ANON_KEY || !e.VIP_SUPABASE_SERVICE_ROLE_KEY ||
      e.VIP_SUPABASE_ANON_KEY === e.VIP_SUPABASE_SERVICE_ROLE_KEY ||
      e.VIP_SUPABASE_ANON_KEY !== e.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      !/^sk_test_[A-Za-z0-9_]+$/.test(e.VIP_STRIPE_TEST_KEY ?? '') ||
      !/^whsec_[A-Za-z0-9_]+$/.test(e.VIP_STRIPE_TEST_WEBHOOK_SECRET ?? '') ||
      !e.VIP_CODE_HMAC_KEY || Buffer.byteLength(e.VIP_CODE_HMAC_KEY) < 32 ||
      !/^price_[A-Za-z0-9_]+$/.test(e.VIP_FIXTURE_PRICE_ID ?? '') ||
      !/^price_[A-Za-z0-9_]+$/.test(e.VIP_FIXTURE_FOUNDER_PRICE_ID ?? '') ||
      e.VIP_FIXTURE_PRICE_ID === e.VIP_FIXTURE_FOUNDER_PRICE_ID ||
      e.VIP_FIXTURE_PRICE_CENTS !== String(STANDARD_PRICE_CENTS) ||
      e.VIP_FIXTURE_FOUNDER_PRICE_CENTS !== String(FOUNDERS_PRICE_CENTS)) return null
  const identities = (e.VIP_TEST_IDENTITIES ?? '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean)
  if (!identities.length || identities.length > 30 || identities.some(v => !/^[a-z0-9._+-]+@example\.invalid$/.test(v))) return null
  return {
    siteOrigin: origin.origin, databaseUrl: db.origin, anonKey: e.VIP_SUPABASE_ANON_KEY,
    serviceKey: e.VIP_SUPABASE_SERVICE_ROLE_KEY, stripeKey: e.VIP_STRIPE_TEST_KEY!,
    webhookSecret: e.VIP_STRIPE_TEST_WEBHOOK_SECRET!, codeHmacKey: e.VIP_CODE_HMAC_KEY,
    fixturePriceId: e.VIP_FIXTURE_PRICE_ID!, fixturePriceCents: STANDARD_PRICE_CENTS,
    fixtureFounderPriceId: e.VIP_FIXTURE_FOUNDER_PRICE_ID!,fixtureFounderPriceCents:FOUNDERS_PRICE_CENTS,
    fixtureIdentities: new Set(identities),
  }
}
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > 80) return null
  const normalized = input.trim().toUpperCase()
  return /^[A-Z0-9-]{12,64}$/.test(normalized) ? normalized : null
}
export function hashCode(input: unknown, key: string): string | null {
  const normalized = normalizeCode(input)
  if (!normalized || Buffer.byteLength(key) < 32) return null
  return createHmac('sha256',key).update('gemini-vip-v1:' + normalized,'utf8').digest('hex')
}
export function sameOrigin(origin: string | null, cfg: Pick<VipConfig,'siteOrigin'>): boolean {
  return origin === cfg.siteOrigin
}
export function isFixtureIdentity(email: unknown, cfg: Pick<VipConfig,'fixtureIdentities'>): boolean {
  return typeof email === 'string' && cfg.fixtureIdentities.has(email.toLowerCase())
}
export type SessionFacts = {
  id: string
  orderId: string | undefined
  offer: string | undefined
  sku: string | undefined
  manifest: string | undefined
  bonusManifest: string | undefined
  paymentStatus: string
  status: string | null
  currency: string | null
  amount: number | null
  priceId: string | undefined
  quantity: number | null | undefined
  lineCount: number
  totalDiscount: number | null
  mode: string
  livemode: boolean
  paymentIntentId: string | null
}
export type ExpectedOrder = {
  id: string
  kind: VipKind
  offer: VipOffer
  amount_cents: number
  currency: string
  sku: string
  manifest_id: string
  stripe_session_id: string | null
  price_id: string | null
}
export function verifySession(s:SessionFacts,o:ExpectedOrder): boolean {
  return o.kind === 'paid' && (o.offer==='standard' || o.offer==='founders') &&
    o.amount_cents === (o.offer==='founders'?FOUNDERS_PRICE_CENTS:STANDARD_PRICE_CENTS) && o.currency === 'usd' &&
    o.sku === SKU && o.manifest_id === MANIFEST && s.id.startsWith('cs_test_') &&
    (!o.stripe_session_id || o.stripe_session_id === s.id) && s.orderId === o.id &&
    s.offer===o.offer && s.bonusManifest===bonusManifestForOffer(o.offer) && s.sku === SKU && s.manifest === MANIFEST && s.mode === 'payment' && s.livemode === false &&
    s.currency === o.currency && s.amount === o.amount_cents && s.lineCount === 1 &&
    s.quantity === 1 && !!o.price_id && s.priceId === o.price_id && s.totalDiscount === 0
}
export type Outcome = 'paid' | 'awaiting_payment' | 'expired' | 'failed' | 'ignore'
export function sessionOutcome(eventType:string,s:SessionFacts):Outcome {
  if (['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(eventType)) {
    if (s.status === 'complete' && s.paymentStatus === 'paid' && s.paymentIntentId) return 'paid'
    if (s.status === 'complete' && s.paymentStatus === 'unpaid') return 'awaiting_payment'
  }
  if (eventType === 'checkout.session.expired' && s.status === 'expired' && s.paymentStatus === 'unpaid') return 'expired'
  if (eventType === 'checkout.session.async_payment_failed' && s.status === 'complete' && s.paymentStatus === 'unpaid') return 'failed'
  return 'ignore'
}
export function terminalState(state: VipState, outcome: Exclude<Outcome,'ignore'> | 'refunded'): VipState {
  if (state === 'paid') return outcome === 'refunded' ? 'refunded' : 'paid'
  if (['comped','failed','expired','refunded'].includes(state)) return state
  if (outcome === 'refunded') return state
  return outcome
}
export function mayDownload(orderUserId:string, authUserId:string, state:VipState, active:boolean):boolean {
  return orderUserId === authUserId && active && (state === 'paid' || state === 'comped')
}
