'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SignupForm({ source = 'website', cta = 'Send my free gifts' }: { source?: string; cta?: string }) {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch('/api/ghl/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, firstName, tags: ['gemini-evolution', 'website-signup', `source-${source}`] }),
      })
      if (!res.ok) throw new Error()
      setState('done')
    } catch {
      setState('idle')
      toast.error('Something went wrong. Please try again.')
    }
  }

  if (state === 'done') {
    return (
      <p className="text-center text-lg">
        Thank you! Check your inbox. Your gifts are on the way.
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 w-full max-w-xl mx-auto">
      <label className="sr-only" htmlFor={`fn-${source}`}>First name</label>
      <Input id={`fn-${source}`} placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-12 sm:max-w-40" autoComplete="given-name" />
      <label className="sr-only" htmlFor={`em-${source}`}>Email</label>
      <Input id={`em-${source}`} type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" autoComplete="email" />
      <Button type="submit" size="lg" className="h-12 rounded-full px-6" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : cta}
      </Button>
    </form>
  )
}
