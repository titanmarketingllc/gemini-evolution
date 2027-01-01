import type {Metadata} from 'next'
import Link from 'next/link'
import {getVipConfig} from '@/lib/vip/core'
import {showFoundersConcept} from '@/lib/vip/founder-core'
import {FounderFixturePanel} from './founder-fixture-panel'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Founders Wall | Gemini Evolution',description:'A lasting thank-you to those who stood with Gemini Evolution from its beginning.',robots:{index:false,follow:false}}
const examples=[
 {name:'Sample Founder One',initials:'01',visual:'linear-gradient(145deg,#20443f,#708b73,#142737)',link:'Favorite charity · example display only',kind:'Charity'},
 {name:'Sample Founder Two',initials:'02',visual:'linear-gradient(145deg,#142737,#436577,#d5a15c)',link:'Social profile · example display only',kind:'Social'},
 {name:'Sample Founder Three',initials:'03',visual:'linear-gradient(145deg,#332f42,#8a7359,#15352c)',link:'No external link selected',kind:'Private'},
]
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
        <div aria-hidden="true" className="mx-auto grid aspect-square w-full max-w-[148px] place-items-center rounded-full border border-[#d5a15c]/60 font-serif text-4xl text-[#f7f1e7]" style={{background:x.visual}}>{x.initials}</div>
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
    <p className="ge-kicker">Stand with us</p><h2>Be part of the beginning.</h2><p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#c6d1d3]">The planned $29.99 Founders Album includes the official 15-track Made to Rise album plus an exclusive collection of alternate versions and non-album cuts (titles being finalized). Public recognition is optional. Early access purchase is not yet available.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/vip" className="ge-button ge-button-outline">Explore invitation access</Link><Link href="/releases/made-to-rise" className="ge-button ge-button-outline">Made to Rise</Link></div>
   </section>
 </div>
}
