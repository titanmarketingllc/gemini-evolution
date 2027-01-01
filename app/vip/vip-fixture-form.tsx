'use client'
import { useCallback,useEffect,useState,type FormEvent } from 'react'
import { FixtureCodeAdmin } from './fixture-code-admin'
import { FixtureCommunications } from './fixture-communications'
type Offer={id:'standard'|'founders';label:string;amount:number;listAmount?:number;description:string}
type Status={state:string;orderId?:string;offer?:'standard'|'founders';gate?:boolean;offers?:Offer[];admin?:boolean}
const inputStyle='mt-1 w-full rounded-md border border-[#d5a15c]/35 bg-[#0d1722] px-3 py-3 text-[#f7f1e7]'
const buttonStyle='min-h-11 rounded-full bg-[#1ed760] px-5 font-semibold text-[#092419] disabled:opacity-50'
const finished=new Set(['paid','comped'])
const money=(c:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100)
async function post(path:string,body:unknown){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw new Error(data.error??'Request unavailable.')
 return data
}
export function VipFixtureForm(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[code,setCode]=useState('')
 const [offer,setOffer]=useState<'standard'|'founders'>('standard')
 const [status,setStatus]=useState<Status>({state:'none'})
 const [signedIn,setSignedIn]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const refresh=useCallback(async()=>{
   try{
     const r=await fetch('/api/vip/status',{credentials:'same-origin',cache:'no-store'})
     if(r.status===401){setSignedIn(false);setStatus({state:'none'});return}
     if(!r.ok)throw new Error('Order status unavailable.')
     const next=await r.json();setStatus(next);if(next.offer==='standard'||next.offer==='founders')setOffer(next.offer);else setOffer('standard');setSignedIn(true)
   }catch{setStatus({state:'none'});setMessage('Order status unavailable. No payment or delivery is assumed.')}
 },[])
 useEffect(()=>{void refresh()},[refresh])
 async function login(e:FormEvent){e.preventDefault();setBusy(true);setMessage('')
  try{await post('/api/vip/auth',{email,password});setPassword('');await refresh()}
  catch{setPassword('');setMessage('Fixture sign-in unavailable.')}
  finally{setBusy(false)}
 }
 async function openGate(e:FormEvent){e.preventDefault();setBusy(true);setMessage('')
  try{await post('/api/vip/gate',{code});setCode('');await refresh()}
  catch(err){setCode('');setMessage(err instanceof Error?err.message:'Invitation unavailable.')}
  finally{setBusy(false)}
 }
 async function redeem(e:FormEvent){e.preventDefault();setBusy(true);setMessage('')
  try{
    const data=await post('/api/vip/checkout',{offer})
    if(typeof data.url==='string' && data.url.startsWith('https://checkout.stripe.com/')){window.location.assign(data.url);return}
    await refresh()
    if(!finished.has(data.state))setMessage('Check your order status before attempting another checkout.')
  }catch(err){await refresh();setMessage(err instanceof Error?err.message:'Invitation unavailable.')}
  finally{setBusy(false)}
 }
 const pending=['reserved','checkout_pending','awaiting_payment'].includes(status.state)
 const canChoose=!finished.has(status.state)&&status.state!=='refunded'&&status.state!=='awaiting_payment'
 const offers=status.offers??[], selected=offers.find(o=>o.id===offer)
 return <div className="mt-7 space-y-6">
  {!signedIn ? <form onSubmit={login} className="space-y-4">
   <label className="block text-sm font-semibold">Fixture email<input className={inputStyle} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={120}/></label>
   <label className="block text-sm font-semibold">Fixture password<input className={inputStyle} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required maxLength={200}/></label>
   <button type="submit" disabled={busy} className={buttonStyle}>Sign in to fixture</button>
  </form>:<>
   {status.state!=='none'&&<p className="text-sm text-[#c6d1d3]">Fixture order status: <strong className="text-[#f7f1e7]">{status.state.replaceAll('_',' ')}</strong></p>}
   {canChoose&&!status.gate&&<form onSubmit={openGate} className="space-y-4">
    <label className="block font-semibold text-[#f7f1e7]">Your private invitation code<input className={inputStyle} type="password" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" spellCheck={false} required maxLength={64}/></label>
    <p className="text-sm text-[#c6d1d3]">Offer choices and purchase access remain hidden until your invitation is verified.</p>
    <button type="submit" disabled={busy} className={buttonStyle}>Unlock private album access</button>
   </form>}
   {canChoose&&status.gate&&offers.length>0&&<form onSubmit={redeem} className="space-y-4">
    <p className="ge-kicker">Invitation verified • fixture only</p>
    <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="mb-3 font-semibold">Choose your invited album option</legend>
    {offers.map(o=><label key={o.id} className="block rounded-xl border border-[#d5a15c]/50 bg-[#0d1722] p-5"><span className="flex items-center gap-2"><input type="radio" name="offer" value={o.id} checked={offer===o.id} disabled={pending} onChange={()=>setOffer(o.id)}/><strong>{o.label}</strong></span><span className="mt-3 block text-xl font-semibold text-[#d5a15c]">{o.listAmount!==undefined&&<del className="mr-2 text-[#c6d1d3]">{money(o.listAmount)}</del>}{money(o.amount)}</span><span className="mt-3 block text-sm text-[#c6d1d3]">{o.description}</span></label>)}
    </fieldset>
    <button className={buttonStyle} type="submit" disabled={busy||!selected}>{selected?.amount===0?'Claim complimentary album (no card)':pending?'Continue fixture checkout':'Continue fixture checkout'}</button>
   </form>}
   {pending&&<button type="button" onClick={()=>void refresh()} className="min-h-11 underline underline-offset-4">Refresh order status</button>}
   {finished.has(status.state)&&status.orderId&&<form action="/api/vip/download" method="POST">
    <input type="hidden" name="orderId" value={status.orderId}/>
    <input type="hidden" name="asset" value="album"/>
    <button className={buttonStyle} type="submit">Download synthetic album ZIP</button>
   </form>}
   {status.state==='paid'&&status.offer==='founders'&&status.orderId&&<form action="/api/vip/download" method="POST"><input type="hidden" name="orderId" value={status.orderId}/><input type="hidden" name="asset" value="bonus"/><button className={buttonStyle} type="submit">Download synthetic Founders bonus ZIP</button></form>}
   {status.state==='refunded'&&<p className="text-[#c6d1d3]">Fixture refund recorded; download access revoked.</p>}
   <FixtureCommunications orderState={status.state}/>
   {status.admin&&<FixtureCodeAdmin/>}
  </>}
  <p role="status" className="text-sm text-[#c6d1d3]" aria-live="polite">{message}</p>
 </div>
}
