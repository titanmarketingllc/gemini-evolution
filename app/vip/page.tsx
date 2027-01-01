import type { Metadata } from 'next'
import Link from 'next/link'
import { getVipConfig } from '@/lib/vip/core'
import { VipFixtureForm } from './vip-fixture-form'
import {APPROVED_ALBUM_PRICE_CENTS,APPROVED_FOUNDERS_PRICE_CENTS,BLOOM_GIVING_URL} from '@/lib/vip/founder-core'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Invitation Access | Gemini Evolution',description:'Made to Rise invitation access.',robots:{index:false,follow:false}}

export default function VipPage(){
 const enabled=!!getVipConfig(process.env)
 return <div className="ge-experience min-h-screen bg-[#0d1722] px-4 py-14 sm:py-24">
  <div className="mx-auto max-w-5xl rounded-2xl border border-[#d5a15c]/35 bg-[#142737] p-6 sm:p-10">
   <p className="text-xs font-semibold uppercase tracking-widest text-[#d5a15c]">Gemini Evolution · Made to Rise</p>
   <h1 className="mt-3 font-serif text-4xl font-bold text-[#f7f1e7]">Invitation-only album access</h1>
   {enabled ? <><p className="mt-4 text-[#c6d1d3]">Synthetic staging test only. No real album, real purchase, or email delivery is enabled. Use your assigned fixture account and invitation.</p><VipFixtureForm /></>:
    <><p className="mt-5 text-lg text-[#c6d1d3]">A special album experience for invited supporters is being prepared. Early purchase and downloads are not available here yet.</p>
    <p className="mt-4 text-[#c6d1d3]">Made to Rise arrives January 8, 2027. Explore the story and pre-save the album while we get everything ready.</p></>}
   <section aria-label="Album and Founders options" className="mt-9 grid gap-4 sm:grid-cols-2">
    <article className="rounded-xl border border-[#d5a15c]/35 p-5"><h2 className="font-serif text-2xl">Made to Rise</h2><p className="mt-2 text-xl font-semibold text-[#d5a15c]">Planned album price: ${(APPROVED_ALBUM_PRICE_CENTS/100).toFixed(2)}</p><p className="mt-2 text-sm text-[#c6d1d3]">Exactly the official 15-track Made to Rise album, with invitation-only early access immediately after approved secure activation and verified payment. No real payment accepted yet.</p></article>
    <article className="rounded-xl border border-[#d5a15c]/65 bg-[#15352c] p-5 text-[#f7f1e7]"><p className="text-xs font-semibold uppercase tracking-widest text-[#d5a15c]">A special way to stand together</p><h2 className="mt-2 font-serif text-2xl">Founders Album</h2><p className="mt-2 text-sm text-[#c6d1d3]">The premium early-access album option is planned at ${(APPROVED_FOUNDERS_PRICE_CENTS/100).toFixed(2)}. Once secure delivery and payment tests pass, both invited options unlock the album immediately. Includes the complete official 15-track album plus a separately entitled exclusive collection of alternate versions and non-album cuts. The bonus track list is being finalized. Founders also have the option to join the Founders Wall; no donation or public profile is required.</p><Link href="/founders" className="ge-button ge-button-outline mt-4">Explore the Founders Wall</Link></article>
   </section>
   <section aria-label="Optional separate giving" className="mt-7 rounded-xl border border-[#d5a15c]/35 p-5">
    <p className="text-xs font-semibold uppercase tracking-widest text-[#d5a15c]">Separate and entirely optional</p><h2 className="mt-2 font-serif text-2xl">Giving to Bloom Church</h2><p className="mt-3 text-sm text-[#c6d1d3]">We are exploring a direct giving option through Bloom Church’s own giving page, independently of album purchase or Founders recognition. Gemini Evolution receives none of a gift made through that church-owned page. No church affiliation or endorsement is claimed; giving fees, receipts and tax treatment are handled by the church. No donations are being collected by this website.</p>
    <a href={BLOOM_GIVING_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Official church giving information</a>
   </section>
   <Link href="/releases/made-to-rise" className="ge-button ge-button-outline mt-8">Explore Made to Rise</Link>
  </div>
 </div>
}
