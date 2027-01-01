import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {isResendDiagnosticArmed,RESEND_TEST_MESSAGE} from '@/lib/vip/resend-test-core'
import {ResendDiagnosticForm} from './resend-diagnostic-form'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Private delivery diagnostic | Gemini Evolution',robots:{index:false,follow:false}}
export default function ResendDiagnosticPage(){
 if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='launch/vip-album-fixture-dec31')notFound()
 const armed=isResendDiagnosticArmed(process.env)
 return <div className="ge-experience min-h-screen px-5 py-16"><section className="mx-auto max-w-xl rounded-xl border border-[#d5a15c]/35 bg-[#142737] p-6 sm:p-10">
 <p className="ge-kicker">Protected owner diagnostic · not customer-facing</p><h1 className="!text-4xl">Transactional email test</h1>
 <p className="mt-4 text-[#c6d1d3]">This optional diagnostic sends one fixed owner-approved branded message; it does not enroll customers or send any receipt. No automatic send is made.</p>
 {armed?<><dl className="mt-5 space-y-3 rounded border border-[#d5a15c]/35 p-4 text-sm"><div><dt className="font-semibold">From</dt><dd>{RESEND_TEST_MESSAGE.from}</dd></div><div><dt className="font-semibold">To</dt><dd>{RESEND_TEST_MESSAGE.to[0]}</dd></div><div><dt className="font-semibold">Reply-to</dt><dd>{RESEND_TEST_MESSAGE.reply_to}</dd></div><div><dt className="font-semibold">Subject</dt><dd>{RESEND_TEST_MESSAGE.subject}</dd></div><div><dt className="font-semibold">Message</dt><dd>{RESEND_TEST_MESSAGE.text}</dd></div></dl><ResendDiagnosticForm/></>:<p className="mt-5 rounded border border-[#d5a15c]/35 p-4">Diagnostic is not armed. No email may be sent.</p>}
 </section></div>
}
