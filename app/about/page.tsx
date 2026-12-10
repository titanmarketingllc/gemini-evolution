import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProfileLinks } from '@/components/profile-links'
import { artist } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About',
  description: 'The story of Gemini Evolution, an AI-voiced Christian and Gospel artist created by Drew Callison at Table Rock Studios on Table Rock Lake in the Missouri Ozarks.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <div>
      <section className="storm-sky relative">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-24 text-center max-w-3xl">
          <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">About</p>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold mb-6 text-balance">Still standing. Made to rise.</h1>
          <p className="text-lg text-pretty">{artist.tagline}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16 max-w-3xl space-y-14 text-lg">
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Born on Table Rock Lake</h2>
          <p className="text-muted-foreground">
            Gemini Evolution comes from Table Rock Studios, a small studio on the shores of Table Rock Lake in the Missouri Ozarks. The hills, the storms that roll across the water, and the light that always comes back after them run through every song.
          </p>
          {/* TODO(Drew): add a paragraph in your own words on why you started Gemini Evolution. */}
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">What the music is about</h2>
          <p className="text-muted-foreground">
            These are songs about faith under pressure: getting knocked down and getting back up, trusting God in the dark, and growing into the person He made you to be.
          </p>
          <blockquote className="border-l-2 border-primary pl-6 font-serif text-2xl">“{artist.albumStatement}”</blockquote>
          <p className="text-muted-foreground">
            That conviction is the heart of the debut album, <Link href="/music/made-to-rise" className="text-primary hover:underline">Made to Rise</Link>, led by the single <Link href="/music/im-still-standing" className="text-primary hover:underline">I’m Still Standing</Link>.
          </p>
        </section>

        <section id="giving" className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Music with a mission</h2>
          <p className="text-muted-foreground">{artist.giving}</p>
        </section>

        <section id="ai" className="space-y-4 rounded-xl border border-border bg-card p-8">
          <h2 className="font-serif text-3xl font-bold">How Gemini Evolution is made</h2>
          <p>{artist.aiDisclosure}</p>
          <p className="text-muted-foreground">
            We think you deserve to know that up front. Drew uses AI the way other songwriters use a studio band: as the instrument and the voice for words and convictions that are his own. Every song is credited honestly on streaming services, and we’ll always be open about how the music is made.
          </p>
        </section>

        <section className="text-center space-y-6">
          <h2 className="font-serif text-3xl font-bold">Walk with us</h2>
          <ProfileLinks className="text-base" />
          <Button asChild size="lg" className="rounded-full px-8">
            <Link href="/gifts">Get the free gifts</Link>
          </Button>
        </section>
      </div>
    </div>
  )
}
