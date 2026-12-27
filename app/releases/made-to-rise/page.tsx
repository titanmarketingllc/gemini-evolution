import type { Metadata } from 'next'
import { FounderPhoto } from '@/components/founder-photo'
import { ReleaseSpotlight } from '@/components/home/release-spotlight'
import { madeToRise as album, release } from '@/lib/made-to-rise'

const title = 'Made to Rise | Gemini Evolution'
const description = release.albumDescription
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
    description: release.albumDescription,
    ...(release.verifiedStores.length ? { sameAs: release.verifiedStores.map(store => store.href) } : {}),
    url,
    image,
    datePublished: album.date,
    numTracks: 15,
    albumReleaseType: 'https://schema.org/AlbumRelease',
    genre: 'Faith-centered music',
    byArtist: { '@type': 'MusicGroup', '@id': 'https://www.thegeminievolution.com/#artist', name: album.artist, url: 'https://www.thegeminievolution.com/', sameAs: [album.instagram] },
    track: { '@type': 'MusicRecording', name: album.leadTrack, position: 1, url: `${url}#lead-track` },
    publisher: { '@type': 'Organization', name: album.label, url: album.labelUrl },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <ReleaseSpotlight full />
      <section aria-labelledby="album-story" className="mx-auto max-w-3xl space-y-5 px-5 py-12 sm:px-8">
        <div className="flex items-center gap-5">
          <FounderPhoto size={96} className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
          <h2 id="album-story" className="font-serif text-3xl font-bold">The story behind the album</h2>
        </div>
        <p>Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri. Made to Rise draws on his life and faith. It’s for anyone who feels they can’t keep going: God hasn’t left you, He loves you, and He can help you stand again.</p>
        <h3 id="lead-track" className="font-serif text-2xl font-semibold">Start with “I’m Still Standing”</h3>
        <p>The original recording opens this 15-track debut album.</p>
        <p>Drew wrote and produced the songs using digital studio tools, including AI-generated vocals and instrumentation.</p>
        <div className="rounded-2xl border border-white/15 p-5">
          <h3 className="font-serif text-2xl font-semibold">Where to find the album</h3>
          <p className="mt-3">{release.storeHeading}</p>
          <ul aria-label="Selected release destinations" className="mt-4 flex flex-wrap gap-2">
            <li><a href={release.href} className="inline-flex min-h-11 items-center rounded-full bg-amber-200 px-4 font-semibold text-[#1b1014] hover:bg-amber-100">{release.listing}</a></li>
            {release.phase === 'presave' ? ['Apple Music', 'YouTube Music', 'Amazon Music'].map((platform) => (
              <li key={platform} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4">{platform} <span className="ml-2 text-sm text-muted-foreground">Scheduled</span></li>
            )) : release.verifiedStores.filter(store => release.phase !== 'live' || store.id !== 'spotify').map(store => (
              <li key={store.id}><a href={store.href} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2">Listen on {store.name}</a></li>
            ))}
            {release.phase === 'live' ? <li><a href={album.smartLink} className="inline-flex min-h-11 items-center underline underline-offset-4 px-4">All release destinations</a></li> : null}
          </ul>
        </div>
        <p><a className="underline underline-offset-4" href={album.instagram}>Follow Gemini Evolution on Instagram</a> · <a className="underline underline-offset-4" href={album.labelUrl}>Visit Table Rock Studios</a></p>
      </section>
    </>
  )
}
