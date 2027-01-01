import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { madeToRise as album, release } from '@/lib/made-to-rise'
import { artistProfiles, albumTracks } from '@/lib/artist-content'
import { FirstListen, TrackList, PlatformGrid, ReleaseAction, VipInvitation, CreativeDisclosure, SocialLinks } from '@/components/artist/artist-experience'

const title = 'Made to Rise | Gemini Evolution'
const description = release.albumDescription
const url = `https://www.thegeminievolution.com${album.path}`
const image = `https://www.thegeminievolution.com${album.cover}`
const shareImage = 'https://www.thegeminievolution.com/images/releases/made-to-rise-share.jpg'
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images: [{ url: shareImage, width: 1200, height: 630, alt: 'Made to Rise album cover and January 8, 2027 release date' }] },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
}

export default function MadeToRisePage() {
  const schema = {
    '@context': 'https://schema.org', '@type': 'MusicAlbum', name: album.title, description: release.albumDescription,
    ...(release.verifiedStores.length ? { sameAs: release.verifiedStores.map(store => store.href) } : {}),
    url, image, datePublished: album.date, numTracks: albumTracks.length, albumReleaseType: 'https://schema.org/AlbumRelease',
    genre: 'Christian/Gospel', byArtist: { '@type': 'Person', '@id': 'https://www.thegeminievolution.com/#artist', name: 'Drew Callison', alternateName: album.artist, url: 'https://www.thegeminievolution.com/about', sameAs: Object.values(artistProfiles) },
    track: albumTracks.map((name, index) => ({ '@type': 'MusicRecording', name, position: index + 1 })),
    publisher: { '@type': 'Organization', name: album.label, url: album.labelUrl },
  }
  return <div className="ge-experience">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <section className="ge-hero ge-release-hero">
      <div className="ge-shell ge-hero-grid">
        <figure className="ge-cover-wrap"><picture><source type="image/webp" srcSet="/images/releases/made-to-rise-416.webp 416w, /images/releases/made-to-rise-832.webp 832w" sizes="(max-width: 640px) calc(100vw - 56px), 480px" /><Image src={album.cover} width={960} height={960} unoptimized fetchPriority="high" alt="The official Made to Rise album cover by Gemini Evolution" className="ge-cover" /></picture><figcaption>Gemini Evolution <span>Table Rock Studios</span></figcaption></figure>
        <div className="ge-hero-copy"><p className="ge-kicker">The debut album · Christian & Gospel</p><h1>{album.title}<span className="ge-release-heading-accent">.</span></h1>
          <p className="ge-hero-description">Fifteen songs of faith, hope and encouragement. For anyone who has been knocked down, or who is learning to trust God again when life is heavy.</p>
          <p className="ge-release-flag"><strong>{release.datePrefix} <time dateTime={album.date}>{album.dateLabel}</time></strong><span>Opening track: {album.leadTrack}</span></p>
          <div className="ge-hero-actions"><ReleaseAction /><Link href="#album-story" className="ge-button ge-button-outline">Read the story <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div>
      </div>
    </section>
    <PlatformGrid />
    <section className="ge-shell ge-release-story" id="album-story" aria-labelledby="album-story-title">
      <div><p className="ge-kicker">Why this album exists</p><h2 id="album-story-title">Life can knock us down. Grace helps us stand.</h2><p className="ge-lede">Made to Rise grew from Drew Callison’s own experience of hardship, mistakes, setbacks, faith and the decision to keep getting back up.</p>
        <p>There were moments in his life when the weight of everything made him want to stop trying. Faith reminded him that God had not left him, and that God still had a purpose for him. The music is his way of sharing those lessons, and of reminding others in difficult seasons that they are loved.</p>
        <p>“I’m Still Standing” opens the album with the heart of that message: you may fall, you may struggle and you may need to start again. But there is grace for the struggle and strength for another day.</p>
        <p>The songs that follow turn toward trusting Jesus, surrendering fear, finding freedom, and celebrating the hope of rising again. The project is about giving glory to God, not pretending the journey is finished.</p>
        <Link href="/about" className="ge-text-link">Meet Drew, the writer and producer <ArrowRight size={18} aria-hidden="true" /></Link>
      </div><FirstListen />
    </section>
    <section className="ge-shell ge-track-section"><TrackList /><div className="ge-album-side"><VipInvitation /><CreativeDisclosure /></div></section>
    <section className="ge-shell ge-connect"><h2>Keep up with the album’s journey.</h2><p>Follow Gemini Evolution and discover the stories behind the songs.</p><SocialLinks /></section>
  </div>
}
