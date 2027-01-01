import type { Metadata } from 'next'
import Link from 'next/link'
import { getVipConfig } from '@/lib/vip/core'
import { VipFixtureForm } from './vip-fixture-form'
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
   <Link href="/releases/made-to-rise" className="mt-8 inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-semibold underline underline-offset-4">Explore Made to Rise</Link>
  </div>
 </main>
}
