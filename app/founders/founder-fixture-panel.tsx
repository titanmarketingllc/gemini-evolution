'use client'
import Link from 'next/link'
import {useCallback,useEffect,useState,type FormEvent} from 'react'
type Card={display_name:string;photo_style:string;link_kind:string|null;link_url:string|null}
type Profile=Card&{state:string;photo_rights:boolean;updated_at:string}
type Pending=Card&{id:string;photo_rights:boolean;consent_at:string;updated_at:string}
const styles:Record<string,string>={sunrise:'linear-gradient(155deg,#3d2119,#d1a563,#43320e)',mountains:'linear-gradient(155deg,#25332b,#78906c,#352a1b)',rose:'linear-gradient(155deg,#472f32,#c59b94,#382321)',none:'linear-gradient(155deg,#312b21,#62563b)'}
const field='block w-full rounded-lg border border-[#c9a96a]/40 bg-[#201a13] px-3 py-3 text-[#fbf5e8]'
const button='min-h-11 rounded-full border border-[#c9a96a] px-5 font-semibold text-[#e5c786] disabled:opacity-50'
async function post(path:string,body:unknown){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'same-origin',body:JSON.stringify(body)})
 if(!r.ok)throw new Error('Fixture action unavailable. Refresh before retrying.')
 return r.json()
}
function FixturePhoto({style}:{style:string}){
 return <div aria-hidden="true" className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#d8b56f]/60 text-3xl font-serif" style={{background:styles[style]??styles.none}}>
   {style==='sunrise'?'☀':style==='mountains'?'◇':style==='rose'?'✿':'GE'}
 </div>
}
export function FounderFixturePanel(){
 const [signedIn,setSignedIn]=useState(false),[eligible,setEligible]=useState(false),[profile,setProfile]=useState<Profile|null>(null)
 const [wall,setWall]=useState<Card[]>([]),[pending,setPending]=useState<Pending[]|null>(null)
 const [name,setName]=useState('Fixture Founder 01'),[photo,setPhoto]=useState('none'),[linkKind,setLinkKind]=useState('')
 const [consent,setConsent]=useState(false),[photoRights,setPhotoRights]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const refresh=useCallback(async()=>{
  try{
    const r=await fetch('/api/vip/founder-profile',{cache:'no-store'})
    if(r.status===401){setSignedIn(false);return} if(!r.ok)throw new Error()
    const own=await r.json();setSignedIn(true);setEligible(own.eligible===true);setProfile(own.profile)
    if(own.profile?.display_name){setName(own.profile.display_name);setPhoto(own.profile.photo_style);setPhotoRights(own.profile.photo_rights);setLinkKind(own.profile.link_kind??'');setConsent(false)}else{setName('Fixture Founder 01');setPhoto('none');setPhotoRights(false);setLinkKind('');setConsent(false)}
    const w=await fetch('/api/vip/founders',{cache:'no-store'})
    if(!w.ok)throw new Error();setWall((await w.json()).founders??[])
    const q=await fetch('/api/vip/founder-moderation',{cache:'no-store'})
    setPending(q.ok?(await q.json()).pending??[]:null)
  }catch{setMessage('Fixture data unavailable. No listing is assumed.')}
 },[])
 useEffect(()=>{void refresh()},[refresh])
 async function save(e:FormEvent){
  e.preventDefault();setBusy(true);setMessage('')
  try{await post('/api/vip/founder-profile',{action:'save',displayName:name,photoStyle:photo,photoRights,linkKind,linkUrl:linkKind?'https://example.invalid/'+linkKind:null,consent});await refresh();setMessage('Fixture listing pending private moderation. Nothing published yet.')}
  catch{setMessage('Fixture listing unavailable.')}
  finally{setBusy(false)}
 }
 async function withdraw(){
  setBusy(true);setMessage('')
  try{await post('/api/vip/founder-profile',{action:'withdraw'});await refresh();setMessage('Fixture recognition withdrawn. Its name, photo and link are no longer retained in the profile.')}
  catch{setMessage('Withdrawal unavailable. Refresh to verify.')}
  finally{setBusy(false)}
 }
 async function moderate(card:Pending,approve:boolean){
  setBusy(true);setMessage('')
  try{await post('/api/vip/founder-moderation',{profileId:card.id,revision:card.updated_at,approve});await refresh();setMessage(approve?'Synthetic listing approved.':'Fixture listing declined and removed.')}
  catch{setMessage('Moderation unavailable or listing changed. Refresh.')}
  finally{setBusy(false)}
 }
 return <section className="mt-10 text-left">
  <p className="mb-4 rounded-xl border border-[#c9a96a]/40 p-4 text-sm text-[#e5c786]">Protected synthetic fixture only. No real founders, names, photos, links or donations are collected.</p>
  {!signedIn?<p className="rounded-xl bg-[#1c1812] p-6">To test membership, use your assigned synthetic account on <Link href="/vip" className="underline text-[#e5c786]">VIP fixture sign-in</Link>.</p>:<>
    <h2 className="mt-8 font-serif text-3xl">Celebrating our founders</h2>
    {wall.length?<div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{wall.map((c,i)=><article key={i} className="rounded-2xl border border-[#c9a96a]/40 bg-[#1c1812] p-7 text-center">
      <FixturePhoto style={c.photo_style}/><h3 className="mt-5 font-serif text-2xl">{c.display_name}</h3><p className="mt-2 text-xs uppercase tracking-widest text-[#e5c786]">Synthetic Founder</p>
      {c.link_url&&<a href={c.link_url} target="_blank" rel="noopener noreferrer nofollow ugc" className="mt-3 inline-flex min-h-11 items-center underline">{c.link_kind==='charity'?'Fixture Favorite Charity':'Fixture Social Profile'}</a>}
    </article>)}</div>:<p className="mt-4 rounded-xl bg-[#1c1812] p-6 text-[#ddd4c2]">No approved fixture founders yet.</p>}
    {eligible?<div className="mt-8 rounded-2xl border border-[#c9a96a]/40 bg-[#1c1812] p-6 sm:p-9">
     <h2 className="font-serif text-3xl">Your recognition, your choice</h2>
     <p className="mt-3 text-sm text-[#ddd4c2]">Listing status: <strong>{profile?.state??'not submitted'}</strong>. Recognition is optional, and each edit returns to private moderation.</p>
     <form onSubmit={save} className="mt-5 space-y-4">
      <label className="block text-sm">Display name (fixture only)<select className={field} value={name} onChange={e=>setName(e.target.value)}>{Array.from({length:20},(_,i)=>'Fixture Founder '+String(i+1).padStart(2,'0')).map(v=><option key={v}>{v}</option>)}</select></label>
      <label className="block text-sm">Symbolic picture choice (no uploads)<select className={field} value={photo} onChange={e=>{setPhoto(e.target.value);setPhotoRights(false)}}>{['none','sunrise','mountains','rose'].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
      {photo!=='none'&&<label className="flex gap-3 text-sm"><input type="checkbox" checked={photoRights} onChange={e=>setPhotoRights(e.target.checked)} required/>I confirm permission to display this synthetic picture choice.</label>}
      <label className="block text-sm">Optional fixture social or favorite charity link<select className={field} value={linkKind} onChange={e=>setLinkKind(e.target.value)}><option value="">No link</option><option value="social">Fixture social profile</option><option value="charity">Fixture favorite charity</option></select></label>
      <label className="flex gap-3 text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/>I opt in to a moderated synthetic listing visible to signed-in fixture testers. I can edit or remove it any time.</label>
      <button type="submit" className={button} disabled={busy}>Submit fixture for private review</button>
     </form>
     {profile&&profile.state!=='withdrawn'&&<button className={button+' mt-4'} type="button" onClick={()=>void withdraw()} disabled={busy}>Remove my listing</button>}
    </div>:<div className="mt-8"><p className="text-sm text-[#ddd4c2]">A verified Founders Album purchase or separately granted synthetic fixture membership is required for listing. Ordinary album purchase, donations and complimentary redemptions do not create it.</p>{profile&&profile.state!=='withdrawn'&&<button className={button+' mt-4'} type="button" onClick={()=>void withdraw()} disabled={busy}>Remove my prior listing</button>}</div>}
    {pending!==null&&<div className="mt-10 rounded-xl border border-[#c9a96a]/40 bg-[#1c1812] p-6">
     <h2 className="font-serif text-3xl">Private fixture moderation</h2><p className="mt-2 text-sm text-[#ddd4c2]">Only authorized synthetic moderators see this queue. Approve only consented, rights-cleared, safe fixture details.</p>
     {pending.map(c=><article key={c.id} className="mt-4 rounded-lg border border-[#c9a96a]/30 p-4"><h3 className="font-semibold">{c.display_name}</h3><p className="mt-2 text-sm">{c.photo_style} · Picture rights {c.photo_rights?'confirmed':'not applicable'} · {c.link_kind??'no link'} · Consent recorded</p>{c.link_url&&<p className="mt-2 break-all text-xs">{c.link_url}</p>}<div className="mt-3 flex flex-wrap gap-3"><button className={button} onClick={()=>void moderate(c,true)} disabled={busy}>Approve fixture</button><button className={button} onClick={()=>void moderate(c,false)} disabled={busy}>Decline and remove</button></div></article>)}
     {!pending.length&&<p className="mt-3 text-sm">No pending fixture listings.</p>}
    </div>}
  </>}
  <p role="status" aria-live="polite" className="mt-4 text-sm text-[#e5c786]">{message}</p>
 </section>
}
