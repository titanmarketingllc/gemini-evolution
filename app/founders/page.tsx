import type {Metadata} from 'next'
import Link from 'next/link'
import {getVipConfig} from '@/lib/vip/core'
import {showFoundersConcept} from '@/lib/vip/founder-core'
import {FounderFixturePanel} from './founder-fixture-panel'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Founders Wall | Gemini Evolution',description:'A lasting thank-you to those who stood with Gemini Evolution from its beginning.',robots:{index:false,follow:false}}
const examples=[
 {name:'Sample Founder One',initials:'01',hair:'#3b2b22',skin:'#dfab82',shirt:'#324c4b',visual:'linear-gradient(145deg,#20443f,#708b73,#142737)',link:'Favorite charity · example display only',kind:'Charity'},
 {name:'Sample Founder Two',initials:'02',hair:'#24242c',skin:'#b97952',shirt:'#537382',visual:'linear-gradient(145deg,#142737,#436577,#d5a15c)',link:'Social profile · example display only',kind:'Social'},
 {name:'Sample Founder Three',initials:'03',hair:'#784c32',skin:'#efbc9b',shirt:'#b18c65',visual:'linear-gradient(145deg,#332f42,#8a7359,#15352c)',link:'No external link selected',kind:'Private'},
]
// Three hand-drawn illustrative portraits, not photographs or representations of real people.
// They are rendered only inside the preview concept gate below.
function SamplePortrait({person}:{person:typeof examples[number]}){
 const i=person.initials
 return <svg viewBox="0 0 160 160" role="img" aria-label="Illustrated fictional adult profile" className="h-full w-full">
  <rect width="160" height="160" fill="#24403c" opacity=".16"/>
  <circle cx="117" cy="36" r="42" fill="#e0bd8b" opacity=".15"/>
  <path d="M0 116 58 67l38 49 33-37 31 27v54H0Z" fill="#0d1722" opacity=".12"/>
  {i==='01'&&<path d="M42 105Q29 56 47 27Q74 8 107 27Q132 45 114 110L98 118 55 116Z" fill={person.hair}/>}
  {i==='03'&&<path d="M37 57Q42 25 67 21Q111 13 124 54L119 106 96 111 54 105Z" fill={person.hair}/>}
  <path d="M12 160Q18 127 49 119L67 109H93L112 119Q145 129 151 160Z" fill={person.shirt}/>
  <path d="M65 93v26q14 12 29 0V93Z" fill={person.skin}/>
  <path d="M65 101v12q13 4 29-5V95Z" fill="#9b5239" opacity=".24"/>
  <ellipse cx="47" cy="75" rx="7" ry="10" fill={person.skin}/><ellipse cx="113" cy="75" rx="7" ry="10" fill={person.skin}/>
  <path d="M49 58Q50 30 80 30Q111 32 112 59L109 84Q102 108 80 112Q58 108 51 84Z" fill={person.skin}/>
  {i==='01'?<path d="M46 64Q43 39 57 29Q89 12 112 36Q118 50 111 65L105 52Q79 52 66 41Q53 47 49 64Z" fill={person.hair}/>:i==='02'?<path d="M45 63Q39 48 49 35Q63 19 83 24Q103 21 113 34Q123 48 113 65L108 50Q81 54 61 45L52 60Z" fill={person.hair}/>:<path d="M45 63Q40 46 54 30Q70 17 91 24Q112 26 118 45L111 68Q112 46 94 41Q71 55 51 57Z" fill={person.hair}/>}
  <path d="M59 69q6-5 13-1M88 68q7-4 13 1" fill="none" stroke={person.hair} strokeWidth="2.2" strokeLinecap="round"/>
  <ellipse cx="66" cy="76" rx="2.4" ry="2.9" fill="#2b2926"/><ellipse cx="94" cy="76" rx="2.4" ry="2.9" fill="#2b2926"/>
  <path d="m80 76-3 11 5 1" fill="none" stroke="#8f523d" opacity=".75" strokeWidth="1.4" strokeLinecap="round"/>
  <path d="M72 95q8 6 16 0" fill="none" stroke="#8c4439" strokeWidth="1.7" strokeLinecap="round"/>
  {i==='02'&&<path d="M57 88q8 8 14 9l9 4 9-4q10-4 14-9-3 19-23 24-20-5-23-24Z" fill={person.hair} opacity=".55"/>}
  {i==='01'&&<><path d="M45 73q-7 24 8 42l8-6q-5-13-4-26" fill={person.hair}/><path d="M112 74q7 18-9 41l-8-5 9-26" fill={person.hair}/></>}
  {i==='03'&&<><circle cx="50" cy="90" r="3" fill="#e6ae68"/><circle cx="110" cy="90" r="3" fill="#e6ae68"/></>}
  <path d="M55 122q25 20 50 0" fill="none" stroke="#f7f1e7" strokeWidth="2" opacity=".5"/>
 </svg>
}
export default function FounderWallPage(){
 const fixture=!!getVipConfig(process.env)
 const concept=showFoundersConcept(process.env)
 return <div className="ge-experience min-h-screen bg-[#0d1722] text-[#f7f1e7]">
   <section className="relative isolate overflow-hidden border-b border-[#d5a15c]/25 px-5 py-20 sm:py-28" style={{background:'radial-gradient(ellipse at 50% 15%, #315345 0%, #142737 45%, #0d1722 78%)'}}>
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d5a15c] to-transparent"/>
    <div className="relative mx-auto max-w-5xl text-center">
     <p className="ge-kicker">Gemini Evolution • Made to Rise • From the beginning</p>
     <div className="mx-auto my-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#d5a15c]/65 bg-[#0d1722]/45" aria-hidden="true"><svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="#d5a15c" strokeWidth="1.2"><path d="M12 2v20M5 9h14M2 17c3-2 6-3 10-3s7 1 10 3"/></svg></div>
     <h1>The Founders Wall</h1>
     <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-[#f7f1e7]">To the ones who stood with us before the world heard our music.</p>
     <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#c6d1d3]">This is a lasting place of gratitude for the people who believe in the message of grace, hope and encouragement. With every song, our aim is to glorify God and remind someone that they are never beyond His love.</p>
     <div className="mt-8"><Link href="/vip" className="ge-button ge-button-outline">Explore founding listener access</Link></div>
    </div>
   </section>
   <section className="bg-[#f7f1e7] text-[#0d1722]">
    <div className="ge-shell grid items-center gap-8 py-14 sm:py-20 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
     <figure className="mx-auto w-full max-w-[280px]"><picture><source media="(min-width:640px)" srcSet="/images/artist/drew-callison-840.webp"/><img src="/images/artist/drew-callison-420.webp" alt="Drew Callison, creative director of Gemini Evolution" width={420} height={420} className="aspect-square w-full rounded-md border border-[#825829]/30 object-cover" loading="lazy"/></picture><figcaption className="mt-3 text-sm font-semibold text-[#825829]">Drew Callison · Gemini Evolution</figcaption></figure>
     <div>
      <p className="ge-kicker !text-[#825829]">The heart behind this wall</p><h2>Faith stands us back up.</h2>
      <blockquote className="mt-5 border-l-2 border-[#825829] pl-5 font-serif text-xl leading-relaxed sm:text-2xl">“The power of Jesus is the power of love for all.”</blockquote>
      <p className="mt-2 pl-5 text-xs font-semibold text-[#825829]">Drew Callison</p>
      <p className="mt-5 leading-relaxed text-[#394754]">This music began with the real struggles, mistakes, faith and hope of Drew’s own life. Gemini Evolution exists to share that encouragement with others. To our first supporters: thank you for choosing to be part of that mission, for believing in a message bigger than any one artist, and for helping it reach people who need to hear it.</p>
      <p className="mt-5 font-semibold text-[#825829]">All the glory belongs to God.</p>
     </div>
    </div>
   </section>
   <section className="ge-shell py-14 sm:py-20 text-center" aria-labelledby="honor-heading">
    <div className="mx-auto mb-9 max-w-3xl">
     <p className="ge-kicker">A permanent tribute</p><h2 id="honor-heading">Our Founders</h2><p className="mt-4 leading-relaxed text-[#c6d1d3]">Those who choose to celebrate their early support will have a permanent place here, subject to their own choice to remain listed. Every name represents a person who helped carry this message of faith and hope forward.</p>
    </div>
    {concept&&<div className="rounded-xl border border-[#d5a15c]/50 bg-[#142737] p-4 sm:p-7 text-left">
      <p className="ge-kicker">Design demonstration • Fictional profiles only</p><p className="text-sm text-[#c6d1d3]">These illustrations and names are examples of the future layout, not actual supporters or endorsements. No external link is active.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
       {examples.map(x=><article key={x.name} className="rounded-lg border border-[#d5a15c]/30 bg-[#0d1722] p-5 text-center">
        <div aria-hidden="true" className="mx-auto aspect-square w-full max-w-[148px] overflow-hidden rounded-full border border-[#d5a15c]/60" style={{background:x.visual}}><SamplePortrait person={x}/></div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#d5a15c]">Fictional sample</p>
        <h3 className="mt-2">{x.name}</h3><span className="mt-4 inline-flex rounded-full border border-[#d5a15c]/35 px-3 py-2 text-sm text-[#c6d1d3]">{x.link}</span>
       </article>)}
      </div>
    </div>}
    {fixture?<FounderFixturePanel/>:<div className="mt-7 rounded-xl border border-[#d5a15c]/30 bg-[#142737]/60 p-8 sm:p-12"><p className="ge-kicker">A new chapter</p><h3 className="!text-2xl">Our first founders will appear here.</h3><p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#c6d1d3]">Recognition begins only after eligible signup and explicit consent. No supporter has been listed without permission.</p></div>}
    <div className="mt-12 grid gap-4 text-left sm:grid-cols-3">
     {[
      ['Your name','Choose the name you want us to celebrate.'],
      ['Your picture','Choose a photo you have permission to share, or keep your listing text-only.'],
      ['Your causes','Add an optional social-profile link or favorite charity.'],
     ].map(([title,body])=><article key={title} className="rounded-lg border border-[#d5a15c]/25 bg-[#142737] p-6"><p className="ge-kicker">Your choice</p><h3>{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#c6d1d3]">{body}</p></article>)}
    </div>
    <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#c6d1d3]">Your story and your privacy matter. Recognition is always optional; you may edit or remove your listing whenever you choose.</p>
   </section>
   <section className="ge-mission" aria-labelledby="voices-heading">
    <div className="ge-shell"><p className="ge-kicker">Voices of hope</p><h2 id="voices-heading">Words of encouragement</h2><p className="mx-auto mt-4 max-w-xl text-[#c6d1d3] leading-relaxed">In time, this will be a home for genuine stories from supporters who choose to share how faith and encouragement have impacted them. No testimony has been published yet. Any future contribution will be voluntary and separately consented.</p></div>
   </section>
   <section className="ge-shell py-14 sm:py-20 text-center">
    <p className="ge-kicker">Stand with us</p><h2>Be part of the beginning.</h2><p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#c6d1d3]">Invited supporters can explore the Founders Album, which includes the official 15-track Made to Rise album plus an exclusive collection of alternate versions and non-album cuts (titles being finalized). Public recognition is optional. Early access purchase is not yet available.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/vip" className="ge-button ge-button-outline">Explore invitation access</Link><Link href="/releases/made-to-rise" className="ge-button ge-button-outline">Made to Rise</Link></div>
   </section>
 </div>
}
