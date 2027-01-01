import type { Metadata } from 'next'
import Link from 'next/link'
import { getVipConfig } from '@/lib/vip/core'
import { VipFixtureForm } from './vip-fixture-form'
import {APPROVED_ALBUM_PRICE_CENTS,APPROVED_FOUNDERS_PRICE_CENTS,BLOOM_GIVING_URL} from '@/lib/vip/founder-core'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Invitation Access | Gemini Evolution',description:'Made to Rise invitation access.',robots:{index:false,follow:false}}

export default function VipPage(){
 const enabled=!!getVipConfig(process.env)
 return <main className="min-h-screen bg-background px-4 py-14 sm:py-24">
  <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-10">
   <p className="text-xs font-semibold uppercase tracking-widest text-primary">Gemini Evolution · Made to Rise</p>
   <h1 className="mt-3 font-serif text-4xl font-bold text-foreground">Invitation-only album access</h1>
   {enabled ? <><p className="mt-4 text-muted-foreground">Synthetic staging test only. No real album, real purchase, or email delivery is enabled. Use your assigned fixture account and invitation.</p><VipFixtureForm /></>:
    <><p className="mt-5 text-lg text-muted-foreground">A special album experience for invited supporters is being prepared. Early purchase and downloads are not available here yet.</p>
    <p className="mt-4 text-muted-foreground">Made to Rise arrives January 8, 2027. Explore the story and pre-save the album while we get everything ready.</p></>}
   <section aria-label="Album and Founders options" className="mt-9 space-y-4">
    <article className="rounded-xl border border-border p-5"><h2 className="font-serif text-2xl">Made to Rise</h2><p className="mt-2 font-semibold text-primary">Planned album price: USD {(APPROVED_ALBUM_PRICE_CENTS/100).toFixed(2)}</p><p className="mt-2 text-sm text-muted-foreground">Standard invitation-only album purchase with early access immediately after approved secure activation and verified payment. No real payment accepted yet.</p></article>
    <article className="rounded-xl border border-[#c9a96a]/50 bg-[#201a13] p-5 text-[#fbf5e8]"><p className="text-xs font-semibold uppercase tracking-widest text-[#e5c786]">A special way to stand together</p><h2 className="mt-2 font-serif text-2xl">Founders Album</h2><p className="mt-2 text-sm text-[#ddd4c2]">The premium early-access album option is planned at USD {(APPROVED_FOUNDERS_PRICE_CENTS/100).toFixed(2)}. Once secure delivery and payment tests pass, both invited options unlock the album immediately. Founders eligibility includes the optional Founders Wall; no donation or public profile is required.</p><Link href="/founders" className="mt-3 inline-flex min-h-11 items-center font-semibold text-[#e5c786] underline underline-offset-4">Explore the Founders Wall</Link></article>
   </section>
   <section aria-label="Optional separate giving" className="mt-7 rounded-xl border border-border p-5">
    <p className="text-xs font-semibold uppercase tracking-widest text-primary">Separate and entirely optional</p><h2 className="mt-2 font-serif text-2xl">Giving to Bloom Church</h2><p className="mt-3 text-sm text-muted-foreground">We are exploring a direct giving option through Bloom Church’s own giving page, independently of album purchase or Founders recognition. Gemini Evolution receives none of a gift made through that church-owned page. No church affiliation or endorsement is claimed; giving fees, receipts and tax treatment are handled by the church. No donations are being collected by this website.</p>
    <a href={BLOOM_GIVING_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Official church giving information</a>
   </section>
   <Link href="/releases/made-to-rise" className="mt-8 inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-semibold underline underline-offset-4">Explore Made to Rise</Link>
  </div>
 </main>
}
