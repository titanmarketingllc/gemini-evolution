import type { Metadata } from 'next'
import { SignupForm } from '@/components/signup-form'
import { gifts } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Free Gifts',
  description: 'Get a free lyric sheet, a short devotional behind the song, and phone wallpapers from Gemini Evolution, plus an email the day each new song is out.',
  alternates: { canonical: '/gifts' },
}

export default function GiftsPage() {
  return (
    <div>
      <section className="storm-sky relative">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-24 text-center max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-6xl font-bold mb-6">Free gifts for the journey</h1>
          <p className="text-lg mb-10 text-pretty">Join the Gemini Evolution email list and we’ll send these to your inbox, free.</p>
          <SignupForm source="gifts" />
          <p className="mt-4 text-xs text-muted-foreground">No spam. Unsubscribe any time.</p>
        </div>
      </section>
      <section className="container mx-auto px-4 py-16 max-w-4xl grid sm:grid-cols-2 gap-6">
        {gifts.map((g) => (
          <div key={g.title} className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-serif text-2xl font-bold mb-2">{g.title}</h2>
            <p className="text-muted-foreground">{g.detail}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
