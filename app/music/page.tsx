import type { Metadata } from 'next'
import Link from 'next/link'
import { ReleaseCover } from '@/components/release-cover'
import { releases, formatDate } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Music',
  description: 'Singles and albums from Christian and Gospel artist Gemini Evolution: I’m Still Standing, The Man God Made Me to Be, and the album Made to Rise.',
  alternates: { canonical: '/music' },
}

export default function MusicPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-3">Music</h1>
      <p className="text-muted-foreground mb-12 max-w-2xl">Every release from Gemini Evolution, from the debut single to the album Made to Rise.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {releases.map((r) => (
          <Link key={r.slug} href={`/music/${r.slug}`} className="group block">
            <ReleaseCover release={r} />
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-primary">
              {r.type} · {formatDate(r.releaseDate)}{r.dateIsConfirmed ? '' : ' (planned)'}
            </p>
            <h2 className="font-serif text-2xl font-bold group-hover:text-primary transition-colors">{r.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{r.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
