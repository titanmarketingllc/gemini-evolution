'use client'
import { useCallback,useEffect,useState,type FormEvent } from 'react'
type Status={state:string;orderId?:string;offer?:'standard'|'founders'}
const inputStyle='mt-1 w-full rounded-md border border-border bg-background px-3 py-3 text-foreground'
const buttonStyle='min-h-11 rounded-full bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-50'
const finished=new Set(['paid','comped'])
async function post(path:string,body:unknown){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw new Error(data.error??'Request unavailable.')
 return data
}
export function VipFixtureForm(){
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [code,setCode]=useState('')
 const [offer,setOffer]=useState<'standard'|'founders'>('standard')
 const [status,setStatus]=useState<Status>({state:'none'})
 const [signedIn,setSignedIn]=useState(false)
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const refresh=useCallback(async()=>{
   try{
     const r=await fetch('/api/vip/status',{credentials:'same-origin',cache:'no-store'})
     if(r.status===401){setSignedIn(false);setStatus({state:'none'});return}
     if(!r.ok)throw new Error('Order status unavailable.')
     const next=await r.json();setStatus(next);if(next.offer==='standard'||next.offer==='founders')setOffer(next.offer);setSignedIn(true)
   }catch{setMessage('Order status unavailable. No payment or delivery is assumed.')}
 },[])
 useEffect(()=>{void refresh()},[refresh])
 async function login(e:FormEvent){e.preventDefault();setBusy(true);setMessage('')
  try{await post('/api/vip/auth',{email,password});setPassword('');await refresh()}
  catch{setPassword('');setMessage('Fixture sign-in unavailable.')}
  finally{setBusy(false)}
 }
 async function redeem(e:FormEvent){e.preventDefault();setBusy(true);setMessage('')
  try{
    const data=await post('/api/vip/checkout',{code,offer});setCode('');setStatus({orderId:data.orderId,state:data.state,offer:data.offer})
    if(typeof data.url==='string' && data.url.startsWith('https://checkout.stripe.com/')){window.location.assign(data.url);return}
    await refresh()
    if(!finished.has(data.state))setMessage('Check your order status before attempting another checkout.')
  }catch(err){setMessage(err instanceof Error?err.message:'Invitation unavailable.')}
  finally{setBusy(false)}
 }
 const pending=['reserved','checkout_pending','awaiting_payment'].includes(status.state)
 return <div className="mt-7 space-y-6">
  {!signedIn ? <form onSubmit={login} className="space-y-4">
   <label className="block text-sm font-semibold text-foreground">Fixture email<input className={inputStyle} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={120}/></label>
   <label className="block text-sm font-semibold text-foreground">Fixture password<input className={inputStyle} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required maxLength={200}/></label>
   <button type="submit" disabled={busy} className={buttonStyle}>Sign in to fixture</button>
  </form>:<>
   <p className="text-sm text-muted-foreground">Fixture order status: <strong className="text-foreground">{status.state.replaceAll('_',' ')}</strong></p>
   {!finished.has(status.state)&&status.state!=='refunded'&&status.state!=='awaiting_payment'&&<form onSubmit={redeem} className="space-y-4">
    <fieldset className="space-y-2"><legend className="font-semibold text-foreground">Choose your invited album option</legend>
    <label className="flex gap-2"><input type="radio" value="standard" name="offer" checked={offer==='standard'} disabled={pending} onChange={()=>setOffer('standard')}/>Standard Made to Rise · $9.99 (test only)</label>
    <label className="flex gap-2"><input type="radio" value="founders" name="offer" checked={offer==='founders'} disabled={pending} onChange={()=>setOffer('founders')}/>Founders Album · $29.99 (test only; optional wall eligibility)</label>
    </fieldset>
    <label className="block text-sm font-semibold text-foreground">Invitation code<input className={inputStyle} type="text" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" spellCheck={false} required maxLength={64}/></label>
    <button className={buttonStyle} type="submit" disabled={busy}>{pending?'Continue fixture checkout':'Redeem invitation'}</button>
   </form>}
   {pending&&<button type="button" onClick={()=>void refresh()} className="min-h-11 underline underline-offset-4">Refresh order status</button>}
   {finished.has(status.state)&&status.orderId&&<form action="/api/vip/download" method="POST">
    <input type="hidden" name="orderId" value={status.orderId}/>
    <button className={buttonStyle} type="submit">Download synthetic fixture ZIP</button>
   </form>}
   {status.state==='refunded'&&<p className="text-muted-foreground">Fixture refund recorded; download access revoked.</p>}
  </>}
  <p role="status" className="text-sm text-muted-foreground" aria-live="polite">{message}</p>
 </div>
}
