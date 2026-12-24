import type { Metadata } from 'next'
import Link from 'next/link'
import { FounderPhoto } from '@/components/founder-photo'
import { madeToRise as album } from '@/lib/made-to-rise'

const url = 'https://www.thegeminievolution.com/about'

export const metadata: Metadata = {
  title: 'About Gemini Evolution | Drew Callison',
  description: 'Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri, on Table Rock Studios. His debut album Made to Rise arrives January 8, 2027.',
  alternates: { canonical: url },
  openGraph: {
    title: 'About Gemini Evolution | Drew Callison',
    description: 'Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri.',
    url,
    type: 'profile',
    images: [{ url: '/images/drew-callison.jpg', width: 1500, height: 1500, alt: 'Drew Callison' }],
  },
}

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Drew Callison',
  image: 'https://www.thegeminievolution.com/images/drew-callison.jpg',
  url,
  homeLocation: { '@type': 'Place', name: 'Branson, Missouri' },
  sameAs: [album.instagram],
  memberOf: { '@type': 'MusicGroup', name: album.artist, url: 'https://www.thegeminievolution.com/' },
}

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, '\\u003c') }} />
      <section aria-labelledby="about-title" className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:items-center sm:text-left">
          <FounderPhoto size={224} className="h-44 w-44 shrink-0 sm:h-56 sm:w-56" />
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-200">From Branson, Missouri</p>
            <h1 id="about-title" className="font-serif text-4xl font-bold sm:text-5xl">Meet Drew Callison</h1>
            <p className="mt-3 text-lg text-muted-foreground">The person behind Gemini Evolution</p>
          </div>
        </div>
        <div className="mt-10 space-y-5 text-lg">
          <p>Gemini Evolution is Drew Callison’s faith-centered music project, released on {album.label}. {album.title} draws on his life and faith. It’s for anyone who feels they can’t keep going: God hasn’t left you, He loves you, and He can help you stand again.</p>
          <p className="text-muted-foreground">Drew wrote and produced the songs using digital studio tools, including AI-generated vocals and instrumentation.</p>
          <p className="text-amber-100">{album.giving}</p>
          <p>The debut album, <Link href={album.path} className="underline underline-offset-4">{album.title}</Link>, opens with “{album.leadTrack}” and arrives {album.dateLabel}.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <a href={album.smartLink} className="inline-flex min-h-11 items-center rounded-full bg-amber-200 px-5 font-semibold text-[#1b1014] hover:bg-amber-100">Pre-save {album.title}</a>
          <a href={album.instagram} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5">Follow on Instagram</a>
        </div>
      </section>
    </>
  )
}
