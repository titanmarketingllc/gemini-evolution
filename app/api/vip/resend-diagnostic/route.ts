import {NextRequest} from 'next/server'
import {authorizeResendDiagnostic,sendFixedPreviewTest} from '@/lib/vip/resend-test-core'
export const runtime='nodejs'
export const dynamic='force-dynamic'
function response(value:unknown,status:number){
 return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}})
}
export async function POST(req:NextRequest){
 if(!authorizeResendDiagnostic(process.env,req.headers.get('origin'),req.nextUrl.origin,req.headers.get('x-gemini-test-token')))
  return response({error:'Diagnostic unavailable.'},404)
 // No caller-supplied body, recipient, subject, idempotency key, or payload.
 if(req.nextUrl.search||Number(req.headers.get('content-length')??0)!==0||await req.text()!=='')
  return response({error:'Diagnostic request must have an empty body.'},400)
 const result=await sendFixedPreviewTest(process.env.RESEND_API_KEY!,fetch)
 if(!result.ok)return response({error:result.kind==='unknown'?'Delivery outcome unknown; reconcile with Resend before any retry.':'Delivery request rejected; no success assumed.'},result.kind==='unknown'?503:502)
 return response({accepted:true,messageId:result.messageId,notice:'Provider accepted this fixed test; inbox delivery must be verified separately.'},200)
}
