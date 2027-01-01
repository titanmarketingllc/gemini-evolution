import type { Metadata } from 'next'
import Link from 'next/link'
import { getVipConfig } from '@/lib/vip/core'
import { VipFixtureForm } from './vip-fixture-form'
import {BLOOM_GIVING_URL} from '@/lib/vip/founder-core'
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
   <div className="mt-8 rounded-xl border border-[#d5a15c]/35 p-5"><h2 className="!text-2xl">Your private invitation opens the door.</h2><p className="mt-3 text-[#c6d1d3]">You'll see the album choices only after signing in and validating your assigned invitation. The private code can be used only as authorized by its issuer.</p></div>
   <section aria-label="Optional separate giving" className="mt-7 rounded-xl border border-[#d5a15c]/35 p-5">
    <p className="text-xs font-semibold uppercase tracking-widest text-[#d5a15c]">Separate and entirely optional</p><h2 className="mt-2 font-serif text-2xl">Giving to Bloom Church</h2><p className="mt-3 text-sm text-[#c6d1d3]">We are exploring a direct giving option through Bloom Church’s own giving page, independently of album purchase or Founders recognition. Gemini Evolution receives none of a gift made through that church-owned page. No church affiliation or endorsement is claimed; giving fees, receipts and tax treatment are handled by the church. No donations are being collected by this website.</p>
    <a href={BLOOM_GIVING_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Official church giving information</a>
   </section>
   <Link href="/releases/made-to-rise" className="ge-button ge-button-outline mt-8">Explore Made to Rise</Link>
  </div>
 </div>
}
