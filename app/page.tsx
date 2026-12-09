export const revalidate = 3600

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ReleaseCover } from '@/components/release-cover'
import { PresaveButton } from '@/components/presave-button'
import { SignupForm } from '@/components/signup-form'
import { artist, featuredRelease, formatDate, releases, isReleased } from '@/lib/site'

export default function HomePage() {
  const single = featuredRelease()
  const out = isReleased(single)

  return (
    <>
      {/* Hero: debut single */}
      <section className="relative overflow-hidden storm-sky">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">
              {out ? 'Out now' : `New single · ${formatDate(single.releaseDate)}`}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold mb-4 text-balance">{single.title}</h1>
            <p className="text-lg text-muted-foreground mb-2">Gemini Evolution</p>
            <p className="text-lg mb-8 max-w-xl mx-auto md:mx-0 text-pretty">{single.summary}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <PresaveButton release={single} />
              <Button asChild size="lg" variant="outline" className="rounded-full px-8 bg-transparent">
                <Link href={`/music/${single.slug}`}>About the song</Link>
              </Button>
            </div>
          </div>
          <div className="order-1 md:order-2 max-w-md mx-auto w-full">
            <ReleaseCover release={single} priority className="shadow-2xl glow-gold" />
          </div>
        </div>
      </section>

      {/* Album statement */}
      <section className="container mx-auto px-4 py-20 text-center max-w-3xl">
        <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">The road to Made to Rise</p>
        <blockquote className="font-serif text-2xl sm:text-3xl leading-snug text-balance">“{artist.albumStatement}”</blockquote>
      </section>

      {/* Release timeline */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid sm:grid-cols-3 gap-6">
          {releases.map((r) => (
            <Link key={r.slug} href={`/music/${r.slug}`} className="group block">
              <ReleaseCover release={r} className="transition-transform group-hover:-translate-y-1" />
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-primary">
                {r.type} · {r.dateIsConfirmed ? formatDate(r.releaseDate) : `Coming ${new Date(`${r.releaseDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}`}
              </p>
              <h2 className="font-serif text-2xl font-bold group-hover:text-primary transition-colors">{r.title}</h2>
            </Link>
          ))}
        </div>
      </section>

      {/* About teaser */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-20 max-w-3xl text-center space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">From the shores of Table Rock Lake</h2>
          <p className="text-lg text-muted-foreground text-pretty">{artist.shortBio}</p>
          <p className="text-muted-foreground text-pretty">{artist.aiDisclosure}</p>
          <Button asChild variant="outline" className="rounded-full bg-transparent">
            <Link href="/about">Read the story</Link>
          </Button>
        </div>
      </section>

      {/* Email */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">Free gifts for the journey</h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Get the lyric sheet, a short devotional behind the song, and phone wallpapers, plus an email the day each new song is out.
        </p>
        <SignupForm source="home" />
      </section>
    </>
  )
}
