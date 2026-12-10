export const revalidate = 3600

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ReleaseCover } from '@/components/release-cover'
import { PresaveButton } from '@/components/presave-button'
import { SignupForm } from '@/components/signup-form'
import { artist, featuredRelease, leadSingle, formatDate, isReleased } from '@/lib/site'

export default function HomePage() {
  const album = featuredRelease()
  const single = leadSingle()
  const out = isReleased(album)
  const dateLabel = album.dateIsConfirmed ? formatDate(album.releaseDate) : 'January 2027'

  return (
    <>
      {/* Hero: debut single */}
      <section className="relative overflow-hidden storm-sky">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">
              {out ? 'The debut album · Out now' : `The debut album · ${dateLabel}`}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold mb-4 text-balance">{album.title}</h1>
            <p className="text-lg text-muted-foreground mb-4">
              Gemini Evolution · featuring the single{' '}
              <Link href={`/music/${single.slug}`} className="text-foreground hover:text-primary underline-offset-4 hover:underline">{single.title}</Link>
            </p>
            <p className="text-lg mb-8 max-w-xl mx-auto md:mx-0 text-pretty">{artist.albumStatement}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <PresaveButton release={album} />
              <Button asChild size="lg" variant="outline" className="rounded-full px-8 bg-transparent">
                <Link href={`/music/${album.slug}`}>See the album</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-primary">{artist.givingShort}</p>
          </div>
          <div className="order-1 md:order-2 max-w-md mx-auto w-full">
            <ReleaseCover release={album} priority className="shadow-2xl glow-gold" />
          </div>
        </div>
      </section>

      {/* Lead single */}
      <section className="container mx-auto px-4 py-20 grid md:grid-cols-[minmax(0,360px)_1fr] gap-10 items-center">
        <Link href={`/music/${single.slug}`} className="block max-w-sm mx-auto w-full">
          <ReleaseCover release={single} />
        </Link>
        <div className="text-center md:text-left">
          <p className="text-xs uppercase tracking-[0.25em] text-primary mb-3">The lead single</p>
          <h2 className="font-serif text-4xl font-bold mb-4">{single.title}</h2>
          <p className="text-lg text-muted-foreground mb-6 text-pretty">{single.summary}</p>
          <Button asChild variant="outline" className="rounded-full bg-transparent">
            <Link href={`/music/${single.slug}`}>About the song</Link>
          </Button>
        </div>
      </section>

      {/* Giving */}
      <section className="border-y border-border storm-sky relative">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-20 text-center max-w-3xl">
          <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">Music with a mission</p>
          <p className="font-serif text-2xl sm:text-3xl leading-snug text-balance">{artist.giving}</p>
        </div>
      </section>

      {/* About teaser */}
      <section className="bg-card">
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
