import type { Metadata } from 'next'
import { ReleaseSpotlight } from '@/components/home/release-spotlight'
import { madeToRise as album } from '@/lib/made-to-rise'

const title = 'Made to Rise | Gemini Evolution'
const description = 'Made to Rise, the debut album from Gemini Evolution, arrives January 8, 2027 on Table Rock Studios. Pre-save the album featuring “I’m Still Standing.”'
const url = `https://www.thegeminievolution.com${album.path}`
const image = `https://www.thegeminievolution.com${album.cover}`
const shareImage = 'https://www.thegeminievolution.com/images/releases/made-to-rise-share.jpg'
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images: [{ url: shareImage, width: 1200, height: 630, alt: 'Made to Rise album cover and January 8, 2027 release date' }] },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
}

export default function MadeToRisePage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: album.title,
    url,
    image,
    datePublished: album.date,
    numTracks: 15,
    byArtist: { '@type': 'MusicGroup', name: album.artist, url: 'https://www.thegeminievolution.com/' },
    publisher: { '@type': 'Organization', name: album.label, url: album.labelUrl },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <ReleaseSpotlight full />
      <section aria-labelledby="album-story" className="mx-auto max-w-3xl space-y-5 px-5 py-12 sm:px-8">
        <h2 id="album-story" className="font-serif text-3xl font-bold">The story behind the album</h2>
        <p>“I’m Still Standing” opens a 15-track collection about getting back up and holding on to faith. Made to Rise is the first Gemini Evolution album from Table Rock Studios.</p>
        <p>The songs were written and creatively directed by Drew Callison, with AI-assisted music production.</p>
        <p><a className="underline underline-offset-4" href={album.instagram}>Follow Gemini Evolution on Instagram</a> · <a className="underline underline-offset-4" href={album.labelUrl}>Visit Table Rock Studios</a></p>
      </section>
    </>
  )
}
