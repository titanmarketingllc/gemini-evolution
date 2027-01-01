import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {retiredLegacyEndpoint} from '../lib/legacy-containment.ts'
import config from '../next.config.mjs'
const root=new URL('../',import.meta.url)
const read=p=>readFileSync(new URL(p,root),'utf8')
const routes=["app/api/ghl/contact/route.ts","app/api/events/route.ts","app/api/stripe/create-checkout/route.ts","app/api/songs/download/route.ts","app/api/songs/play/route.ts","app/api/submissions/route.ts"]
test('legacy requests are retired without reading request or calling providers',async()=>{
 const response=retiredLegacyEndpoint()
 assert.equal(response.status,410)
 assert.equal(response.headers.get('cache-control'),'no-store')
 assert.deepEqual(await response.json(),{error:'This legacy feature is not available.'})
 for(const p of routes){
  const s=read(p)
  assert.match(s,/export async function POST\(\)/)
  assert.match(s,/return retiredLegacyEndpoint\(\)/)
  assert.doesNotMatch(s,/fetch\(|request\.json\(|createClient\(|createAdminClient\(|stripe\./)
 }
})
test('supported marketing routes and static audio excerpt do not invoke retired POST endpoints',()=>{
 for(const p of ['app/page.tsx','app/about/page.tsx','app/press/page.tsx','app/releases/made-to-rise/page.tsx','components/artist/artist-experience.tsx','components/layout/header.tsx','components/layout/footer.tsx','components/layout/mobile-bottom-bar.tsx']){
  assert.doesNotMatch(read(p),/\/api\/(?:ghl\/contact|events|stripe\/create-checkout|songs\/(?:download|play)|submissions)/)
 }
 const artist=read('components/artist/artist-experience.tsx')
 assert.match(artist,/<audio controls preload="none"/)
 assert.match(artist,/<source src=\{leadSample.url\}/)
 assert.match(read('lib/made-to-rise.ts'),/phase: 'presave'/)
 assert.match(read('lib/artist-content.ts'),/im-still-standing-original-preview-17s\.mp3/)
 assert.match(read('app/press/page.tsx'),/download="Gemini-Evolution-Drew-Callison.jpg"/)
})
test('legacy page redirects remain the existing map',async()=>{
 assert.deepEqual(await config.redirects(),[
 {source:'/music',destination:'/releases/made-to-rise',permanent:false},
 {source:'/music/:slug*',destination:'/releases/made-to-rise',permanent:false},
 {source:'/community',destination:'/',permanent:false},
 {source:'/support',destination:'/',permanent:false},
 {source:'/profile',destination:'/',permanent:false},
 ])
})
test('legacy Stripe webhook left unchanged for provider settlement reconciliation and old auth entry retained',()=>{
 assert.match(read('app/api/stripe/webhook/route.ts'),/stripe.webhooks.constructEvent/)
 assert.match(read('components/signup/signup-modal-provider.tsx'),/params.get\('signup'\) === 'true'/)
 assert.match(read('components/signup/signup-modal.tsx'),/signInWithOtp/)
 assert.match(read('components/signup/signup-modal.tsx'),/fetch\('\/api\/ghl\/contact'/)
})
