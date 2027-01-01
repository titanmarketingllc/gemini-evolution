// Fixed, owner-approved single-message preview transport diagnostic. No customer
// email, arbitrary recipient/body, production enablement or newsletter enrollment.
import { timingSafeEqual } from 'node:crypto'
export const RESEND_TEST_IDEMPOTENCY_KEY='gemini-evolution/preview-transactional-test/2027-01-01/v1'
export const RESEND_TEST_MESSAGE=Object.freeze({
 from:'Gemini Evolution <updates@tablerockstudios.com>',
 to:['Drew@tablerockstudios.com'],
 reply_to:'Drew@tablerockstudios.com',
 subject:'Gemini Evolution — transactional email test',
 text:'Drew, this is a delivery test from Gemini Evolution through Table Rock Studios. No action is required.',
})
const REQUIRED_BRANCH='launch/vip-album-fixture-dec31'
type Env=Record<string,string|undefined>
function sameToken(received:string|null,expected:string):boolean{
 if(!received||received.length>256||expected.length<32||expected.length>256)return false
 const a=Buffer.from(received),b=Buffer.from(expected)
 return a.length===b.length&&timingSafeEqual(a,b)
}
export function isResendDiagnosticArmed(e:Env,now=Date.now()):boolean{
 if(e.VERCEL_ENV!=='preview'||e.VERCEL_GIT_COMMIT_REF!==REQUIRED_BRANCH||e.RESEND_TEST_ENABLED!=='true')return false
 if(!/^[a-f0-9]{40}$/.test(e.RESEND_TEST_COMMIT_SHA??'')||e.VERCEL_GIT_COMMIT_SHA!==e.RESEND_TEST_COMMIT_SHA)return false
 if(!e.VERCEL_URL||!/^[a-z0-9][a-z0-9-]+\.vercel\.app$/.test(e.VERCEL_URL))return false
 const expiry=Date.parse(e.RESEND_TEST_EXPIRES_AT??'')
 if(!Number.isFinite(expiry)||expiry<=now||expiry-now>60*60*1000)return false
 if(!e.RESEND_API_KEY||!/^re_[A-Za-z0-9_]+$/.test(e.RESEND_API_KEY))return false
 return typeof e.RESEND_TEST_TOKEN==='string'&&Buffer.byteLength(e.RESEND_TEST_TOKEN)>=32&&Buffer.byteLength(e.RESEND_TEST_TOKEN)<=256
}
export function authorizeResendDiagnostic(e:Env,origin:string|null,requestOrigin:string,token:string|null,now=Date.now()):boolean{
 if(!isResendDiagnosticArmed(e,now))return false
 const allowedOrigin='https://'+e.VERCEL_URL
 return origin===allowedOrigin&&requestOrigin===allowedOrigin&&sameToken(token,e.RESEND_TEST_TOKEN??'')
}
export async function sendFixedPreviewTest(key:string,transport:typeof fetch):Promise<{ok:true;messageId:string}|{ok:false;kind:'rejected'|'unknown'}>{
 try{
  const result=await transport('https://api.resend.com/emails',{
   method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':RESEND_TEST_IDEMPOTENCY_KEY},
   body:JSON.stringify(RESEND_TEST_MESSAGE),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),
  })
  if(!result.ok)return {ok:false,kind:result.status>=500||result.status===409?'unknown':'rejected'}
  const data=await result.json()
  if(typeof data?.id!=='string'||!/^[a-zA-Z0-9_-]{8,120}$/.test(data.id))return {ok:false,kind:'unknown'}
  return {ok:true,messageId:data.id}
 }catch{return {ok:false,kind:'unknown'}}
}
