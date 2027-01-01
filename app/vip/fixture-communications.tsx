'use client'
import {useCallback,useEffect,useState} from 'react'
type Receipt={kind:'paid_album_delivery'|'complimentary_album_delivery'|'refund_notice';offer:'standard'|'founders';amount_cents:number;currency:string;status:'fixture_queued';created_at:string}
const labels={paid_album_delivery:'Paid album delivery',complimentary_album_delivery:'Complimentary album delivery',refund_notice:'Refund notice'}
const money=(c:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100)
export function FixtureCommunications({orderState}:{orderState:string}){
 const [ready,setReady]=useState(false),[subscribed,setSubscribed]=useState(false),[affirmative,setAffirmative]=useState(false),[receipts,setReceipts]=useState<Receipt[]>([]),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const refresh=useCallback(async()=>{try{const r=await fetch('/api/vip/communications',{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error();const data=await r.json();setSubscribed(data.subscribed===true);setReceipts(data.receipts??[]);setReady(true)}catch{setReady(false);setMessage('Preferences and receipt status unavailable. No email is assumed.')}},[])
 useEffect(()=>{void refresh()},[refresh,orderState])
 async function update(action:'subscribe'|'unsubscribe'){
  setBusy(true);setMessage('')
  try{const r=await fetch('/api/vip/communications',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,affirmative:action==='subscribe'&&affirmative,version:'fixture-newsletter-v1'})});if(!r.ok)throw Error();setAffirmative(false);await refresh();setMessage(action==='subscribe'?'Synthetic opt-in recorded; no message sent.':'Synthetic unsubscribe recorded; no marketing message sent.')}
  catch{setMessage('Preference update unavailable; refresh to verify.')}finally{setBusy(false)}
 }
 return <section aria-label="Receipt and email preferences" className="mt-8 border-t border-[#d5a15c]/30 pt-7">
 <p className="ge-kicker">Private account fixture</p><h2 className="!text-2xl">Receipts & email preferences</h2>
 <p className="mt-3 text-sm text-[#c6d1d3]">An album order and delivery notice are separate from optional newsletter updates. No real receipt or marketing email is sent in this synthetic preview.</p>
 {ready&&<>
  {receipts.length>0&&<div className="mt-4 space-y-2">{receipts.map(r=><div key={r.kind+':'+r.created_at} className="rounded border border-[#d5a15c]/35 p-4"><strong>{labels[r.kind]}</strong><p className="text-sm text-[#c6d1d3]">{r.offer==='founders'?'Founders Album':'Official 15-track album'} · {money(r.amount_cents)} · Synthetic notice queued, not sent.</p></div>)}</div>}
  <div className="mt-5 rounded-lg border border-[#d5a15c]/35 p-4">
   <h3>Optional music updates</h3><p className="mt-2 text-sm text-[#c6d1d3]">Your choice does not affect invitation access, album purchases, downloads, or Founders recognition.</p>
   {subscribed?<><p className="mt-3 text-sm">Synthetic newsletter consent active.</p><button className="ge-button ge-button-outline mt-3" type="button" onClick={()=>void update('unsubscribe')} disabled={busy}>Unsubscribe from fixture updates</button></>:<>
    <label className="mt-3 flex gap-3 text-sm"><input type="checkbox" checked={affirmative} onChange={e=>setAffirmative(e.target.checked)}/>I choose to receive occasional Gemini Evolution music and release updates. This is optional; I can unsubscribe anytime.</label>
    <button className="ge-button ge-button-outline mt-3" type="button" onClick={()=>void update('subscribe')} disabled={busy||!affirmative}>Save synthetic newsletter opt-in</button>
   </>}
  </div>
 </>}
 <p role="status" className="mt-3 text-sm text-[#c6d1d3]" aria-live="polite">{message}</p>
 </section>
}
