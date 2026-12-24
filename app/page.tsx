import type { Metadata } from 'next'
import { ReleaseSpotlight } from '@/components/home/release-spotlight'
import Link from 'next/link'
import { madeToRise as album } from '@/lib/made-to-rise'
import { FounderPhoto } from '@/components/founder-photo'

const home = 'https://www.thegeminievolution.com/'
export const metadata: Metadata = {
  alternates: { canonical: home },
  openGraph: {
    title: 'Gemini Evolution | Made to Rise',
    description: 'Gemini Evolution is a faith-centered music project from Table Rock Studios. Pre-save the debut album Made to Rise, arriving January 8, 2027.',
    url: home,
    type: 'website',
    images: [{ url: '/images/releases/gemini-evolution-share.jpg', width: 1200, height: 630, alt: 'Gemini Evolution and the Made to Rise album cover' }],
  },
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <h1 className="sr-only">Gemini Evolution</h1>
      <ReleaseSpotlight />
      <section aria-labelledby="about-the-artist" className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-200">From Branson, Missouri</p>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <FounderPhoto size={128} className="h-28 w-28 shrink-0 sm:h-32 sm:w-32" />
          <h2 id="about-the-artist" className="font-serif text-3xl font-bold sm:text-4xl">About Gemini Evolution</h2>
        </div>
        <p className="mt-5 text-lg text-muted-foreground">Gemini Evolution is Drew Callison’s faith-centered music project. Made to Rise draws on his life and faith, with songs for anyone who needs a reason to get back up.</p>
        <p className="mt-4 text-muted-foreground">Drew wrote and produced the songs using digital studio tools, including AI-generated vocals and instrumentation.</p>
        <p className="mt-4 text-amber-100">{album.giving}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
          <Link href="/about" className="inline-flex min-h-11 items-center underline underline-offset-4">Meet Drew</Link>
          <Link href={album.path} className="inline-flex min-h-11 items-center underline underline-offset-4">Read the album story</Link>
          <a href={album.instagram} className="inline-flex min-h-11 items-center underline underline-offset-4">Follow Gemini Evolution on Instagram</a>
        </div>
      </section>
    </div>
  )
}
