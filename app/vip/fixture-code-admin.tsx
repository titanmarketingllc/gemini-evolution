'use client'
import {useCallback,useEffect,useState,type FormEvent} from 'react'
type Code={id:string;source_label:string;kind:string;active:boolean;expires_at:string;max_uses:number;claimed:number;paid:number;comped:number}
export function FixtureCodeAdmin(){
 const [rows,setRows]=useState<Code[]>([]),[source,setSource]=useState('fixture-friends'),[kind,setKind]=useState('paid'),[days,setDays]=useState(7),[cap,setCap]=useState(5),[raw,setRaw]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const refresh=useCallback(async()=>{try{const r=await fetch('/api/vip/admin-codes',{cache:'no-store'});if(!r.ok)throw Error();setRows((await r.json()).codes??[])}catch{setRows([]);setMessage('Admin unavailable.')}},[])
 useEffect(()=>{void refresh()},[refresh])
 async function act(body:unknown){setBusy(true);setRaw('');setMessage('')
  try{const r=await fetch('/api/vip/admin-codes',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)});if(!r.ok)throw Error();const d=await r.json();if(typeof d.code==='string')setRaw(d.code);setMessage('Fixture invitation updated.');await refresh()}
  catch{setMessage('Invitation update unavailable.')}finally{setBusy(false)}
 }
 const field='mt-1 block w-full rounded-md border border-[#d5a15c]/35 bg-[#0d1722] px-3 py-2'
 return <section className="mt-8 border-t border-[#d5a15c]/30 pt-7">
  <p className="ge-kicker">Private fixture administrator</p><h2 className="!text-2xl">Invitation management</h2><p className="mt-3 text-sm text-[#c6d1d3]">Create synthetic source-coded invitations, restrict claims and expiry, and revoke future access. No real customers, codes or messages here.</p>
  <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={(e:FormEvent)=>{e.preventDefault();void act({action:'create',source,kind,days,cap})}}>
   <label>Fixture source label<input className={field} value={source} onChange={e=>setSource(e.target.value)} maxLength={64} required/></label>
   <label>Invitation type<select className={field} value={kind} onChange={e=>setKind(e.target.value)}><option value="paid">Paid access</option><option value="comp">Complimentary standard coupon</option></select></label>
   <label>Expires in days<input className={field} type="number" value={days} onChange={e=>setDays(Number(e.target.value))} min={1} max={30} required/></label>
   <label>Maximum claims<input className={field} type="number" value={cap} onChange={e=>setCap(Number(e.target.value))} min={1} max={1000} required/></label>
   <button className="ge-button ge-button-outline" disabled={busy}>Create fixture invitation</button>
  </form>
  {raw&&<div className="mt-4 rounded-lg border border-[#d5a15c] p-4"><p className="text-sm">Shown once. Copy privately; do not publish.</p><output className="mt-2 block break-all font-mono">{raw}</output><button type="button" className="min-h-11 underline" onClick={()=>setRaw('')}>Hide fixture code</button></div>}
  <div className="mt-6 space-y-3">{rows.map(r=><article key={r.id} className="rounded-lg border border-[#d5a15c]/35 p-4"><p className="font-semibold">{r.source_label} • {r.kind}</p><p className="mt-2 text-sm text-[#c6d1d3]">Claims {r.claimed}/{r.max_uses} · Paid {r.paid} · Comp {r.comped} · {r.active?'Active':'Revoked'}</p><p className="text-sm text-[#c6d1d3]">Expires {new Date(r.expires_at).toLocaleDateString()}</p>{r.active&&<button className="min-h-11 underline" type="button" disabled={busy} onClick={()=>void act({action:'revoke',id:r.id})}>Revoke future claims</button>}</article>)}</div>
  <p role="status" className="mt-3 text-sm">{message}</p>
 </section>
}
