import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {authorizeResendDiagnostic,isResendDiagnosticArmed,sendFixedPreviewTest,RESEND_TEST_MESSAGE,RESEND_TEST_IDEMPOTENCY_KEY} from '../lib/vip/resend-test-core.ts'
const now=Date.parse('2027-01-01T03:00:00Z'),host='preview-placeholder.vercel.app',origin='https://'+host,token='synthetic-placeholder-32-bytes-not-real',sha='a'.repeat(40)
const e={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'launch/vip-album-fixture-dec31',VERCEL_GIT_COMMIT_SHA:sha,VERCEL_URL:host,
 RESEND_TEST_ENABLED:'true',RESEND_TEST_COMMIT_SHA:sha,RESEND_TEST_EXPIRES_AT:new Date(now+30*60*1000).toISOString(),
 RESEND_API_KEY:'re_SYNTHETIC_NOT_A_REAL_KEY',RESEND_TEST_TOKEN:token}
test('fails closed except exact authenticated preview, branch, commit, origin, bounded expiry and operator token',()=>{
 assert.equal(authorizeResendDiagnostic(e,origin,origin,token,now),true)
 for(const change of [{VERCEL_ENV:'production'},{VERCEL_ENV:'development'},{VERCEL_GIT_COMMIT_REF:'main'},{RESEND_TEST_ENABLED:'false'},
 {VERCEL_GIT_COMMIT_SHA:'b'.repeat(40)},{RESEND_TEST_COMMIT_SHA:''},{RESEND_TEST_EXPIRES_AT:new Date(now-1).toISOString()},
 {RESEND_TEST_EXPIRES_AT:new Date(now+61*60*1000).toISOString()},{VERCEL_URL:'www.thegeminievolution.com'},{RESEND_API_KEY:''},{RESEND_TEST_TOKEN:'short'}])
  assert.equal(authorizeResendDiagnostic({...e,...change},origin,origin,token,now),false)
 assert.equal(authorizeResendDiagnostic(e,null,origin,token,now),false)
 assert.equal(authorizeResendDiagnostic(e,origin,'https://other.vercel.app',token,now),false)
 assert.equal(authorizeResendDiagnostic(e,origin,origin,'bad',now),false)
})
test('uses precisely one fixed approved message and stable idempotency key; no network transport',async()=>{
 const calls=[]
 const fake=async(url,params)=>{calls.push({url,params});return Response.json({id:'synthetic-accepted-id'})}
 const result=await sendFixedPreviewTest('re_SYNTHETIC_NOT_REAL',fake)
 assert.deepEqual(result,{ok:true,messageId:'synthetic-accepted-id'})
 assert.equal(calls.length,1);const {url,params}=calls[0]
 assert.equal(url,'https://api.resend.com/emails');assert.equal(params.method,'POST')
 assert.equal(params.headers['Idempotency-Key'],RESEND_TEST_IDEMPOTENCY_KEY)
 assert.deepEqual(JSON.parse(params.body),{from:'Gemini Evolution <updates@tablerockstudios.com>',to:['Drew@tablerockstudios.com'],reply_to:'Drew@tablerockstudios.com',subject:'Gemini Evolution — transactional email test',text:'Drew, this is a delivery test from Gemini Evolution through Table Rock Studios. No action is required.'})
 assert.deepEqual(JSON.parse(params.body),RESEND_TEST_MESSAGE)
 assert.equal(params.redirect,'error')
 assert.deepEqual(await sendFixedPreviewTest('re_SYNTHETIC_NOT_REAL',async()=>Response.json({}, {status:400})),{ok:false,kind:'rejected'})
 assert.deepEqual(await sendFixedPreviewTest('re_SYNTHETIC_NOT_REAL',async()=>Response.json({}, {status:409})),{ok:false,kind:'unknown'})
 assert.deepEqual(await sendFixedPreviewTest('re_SYNTHETIC_NOT_REAL',async()=>Response.json({unexpected:true})),{ok:false,kind:'unknown'})
 assert.deepEqual(await sendFixedPreviewTest('re_SYNTHETIC_NOT_REAL',async()=>{throw Error('synthetic timeout')}),{ok:false,kind:'unknown'})
})
test('only empty POST with token and exact origin, no public config or caller message fields',()=>{
 const route=readFileSync(new URL('../app/api/vip/resend-diagnostic/route.ts',import.meta.url),'utf8')
 assert.match(route,/export async function POST\(/)
 assert.doesNotMatch(route,/export async function GET\(/)
 assert.match(route,/req\.headers\.get\('x-gemini-test-token'\)/)
 assert.match(route,/req\.nextUrl\.search/)
 assert.match(route,/req\.text\(\)!==''/)
 assert.doesNotMatch(route,/NEXT_PUBLIC_RESEND|req\.json\(/)
})

test('manual page armed state requires preview and same pinned controls, no token or send on render',()=>{assert.equal(isResendDiagnosticArmed(e,now),true);assert.equal(isResendDiagnosticArmed({...e,VERCEL_ENV:'production'},now),false);assert.equal(isResendDiagnosticArmed({...e,RESEND_TEST_TOKEN:''},now),false);const page=readFileSync(new URL('../app/vip/resend-diagnostic/page.tsx',import.meta.url),'utf8');assert.match(page,/notFound\(\)/);assert.doesNotMatch(page,/sendFixedPreviewTest|RESEND_API_KEY|RESEND_TEST_TOKEN/);const ui=readFileSync(new URL('../app/vip/resend-diagnostic/resend-diagnostic-form.tsx',import.meta.url),'utf8');assert.match(ui,/setAttempted\(true\)/);assert.match(ui,/setToken\(''\)/);assert.doesNotMatch(ui,/useEffect|body:|https:\/\/api\.resend/);})
