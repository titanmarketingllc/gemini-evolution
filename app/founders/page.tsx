import type {Metadata} from 'next'
import Link from 'next/link'
import {getVipConfig} from '@/lib/vip/core'
import {FounderFixturePanel} from './founder-fixture-panel'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Founders Wall | Gemini Evolution',description:'A lasting thank-you to those who stand with Gemini Evolution from its beginning.',robots:{index:false,follow:false}}
export default function FounderWallPage(){
 const fixture=!!getVipConfig(process.env)
 return <div className="ge-experience min-h-screen bg-[#0d1722] text-[#f7f1e7]">
   <section className="relative overflow-hidden px-5 py-20 sm:py-28" style={{background:'radial-gradient(ellipse at 50% 15%, #254452 0%, #142737 40%, #0d1722 72%)'}}>
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d5a15c] to-transparent"/>
    <div className="relative mx-auto max-w-4xl text-center">
     <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d5a15c]">Gemini Evolution · Made to Rise</p>
     <div className="mx-auto my-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#d5a15c]/50 bg-black/10" aria-hidden="true"><svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="#d5a15c" strokeWidth="1.2"><path d="M12 2v20M5 9h14M2 17c3-2 6-3 10-3s7 1 10 3"/></svg></div>
     <h1 className="font-serif text-5xl leading-tight sm:text-7xl">The Founders Wall</h1>
     <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#c6d1d3]">A lasting thank-you to the people who believe in this music, its message of grace, and the power of hope to lift others up.</p>
     <p className="mt-5 text-sm text-[#d5a15c]">An invitation to stand together from the beginning.</p>
    </div>
   </section>
   <section className="mx-auto max-w-5xl px-5 pb-16 text-center">
    <div className="mx-auto mb-9 max-w-2xl">
     <h2 className="font-serif text-3xl sm:text-4xl">More than a name</h2>
     <p className="mt-3 text-[#c6d1d3]">Founders can choose to be celebrated here, or quietly support the music. Recognition is always optional; edit or remove your listing whenever you choose.</p>
    </div>
    <div className="grid gap-4 text-left sm:grid-cols-3">
     {[
      ['Your name','Choose the name you want us to celebrate.'],
      ['Your picture','Choose a photo you have permission to share, or keep your listing text-only.'],
      ['Your causes','Add an optional social-profile link or your favorite charity.'],
     ].map(([title,body])=><article key={title} className="rounded-2xl border border-[#d5a15c]/25 bg-[#142737] p-7"><p className="text-xs font-semibold uppercase tracking-widest text-[#d5a15c]">Your Choice</p><h3 className="mt-3 font-serif text-2xl">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#c6d1d3]">{body}</p></article>)}
    </div>
    {fixture?<FounderFixturePanel/>:<div className="mt-10 rounded-2xl border border-[#d5a15c]/30 p-9 sm:p-12"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d5a15c]">A new chapter</p><h2 className="mt-3 font-serif text-3xl">Our founders will appear here.</h2><p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#c6d1d3]">This wall is being prepared. The $29.99 Founders Album includes the official 15-track album and a planned exclusive bonus collection of alternate versions and non-album cuts (titles being finalized). Early access purchase is not yet available, and no supporter has been listed without permission.</p></div>}
    <div className="mt-12 flex flex-wrap justify-center gap-3">
     <Link href="/vip" className="inline-flex min-h-11 items-center rounded-full border border-[#d5a15c] px-6 text-sm font-semibold text-[#d5a15c]">Explore invitation access</Link>
     <Link href="/releases/made-to-rise" className="inline-flex min-h-11 items-center rounded-full bg-[#d5a15c] px-6 text-sm font-semibold text-[#0d1722]">Made to Rise</Link>
    </div>
   </section>
 </div>
}
