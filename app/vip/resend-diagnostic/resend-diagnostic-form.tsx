'use client'
import {useState,type FormEvent} from 'react'
export function ResendDiagnosticForm(){
 const [token,setToken]=useState(''),[confirm,setConfirm]=useState(false),[attempted,setAttempted]=useState(false),[message,setMessage]=useState('')
 async function send(e:FormEvent){
  e.preventDefault();if(attempted||!confirm||!token)return
  setAttempted(true);setMessage('Requesting the single fixed diagnostic…')
  const requestToken=token;setToken('')
  try{
   const r=await fetch('/api/vip/resend-diagnostic',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'x-gemini-test-token':requestToken}})
   const result=await r.json()
   if(r.ok&&result.accepted===true&&typeof result.messageId==='string')setMessage('Provider accepted one fixed test: '+result.messageId+'. Verify inbox delivery separately, then disarm this diagnostic.')
   else setMessage(typeof result.error==='string'?result.error:'Delivery outcome unknown. Reconcile provider/inbox before any retry.')
  }catch{setMessage('Delivery outcome unknown. Reconcile provider/inbox before any retry.')}
 }
 return <form onSubmit={send} className="mt-6 space-y-5">
  <p className="text-sm leading-relaxed text-[#c6d1d3]">Fixed owner-only recipient. The approved sender, reply-to, subject and message cannot be edited.</p>
  <label className="block text-sm font-semibold">Temporary secure operator token<input type="password" className="mt-2 block w-full rounded border border-[#d5a15c]/35 bg-[#0d1722] px-3 py-3" value={token} onChange={e=>setToken(e.target.value)} autoComplete="off" required minLength={32} maxLength={256} disabled={attempted}/></label>
  <label className="flex gap-3 text-sm"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)} disabled={attempted} required/>Run the single approved test now. No customer messages or retries.</label>
  <button className="ge-button ge-button-outline disabled:opacity-50" type="submit" disabled={attempted||!token||!confirm}>{attempted?'Diagnostic attempted':'Send fixed test once'}</button>
  <p aria-live="polite" role="status" className="break-words text-sm text-[#c6d1d3]">{message}</p>
 </form>
}
