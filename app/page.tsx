import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { madeToRise as album, release } from '@/lib/made-to-rise'
import { artistProfiles, artistMission } from '@/lib/artist-content'
import { ReleaseAction, PlatformGrid, FirstListen, StoryValues, SocialLinks, VipInvitation, ArtistPortrait } from '@/components/artist/artist-experience'

const home = 'https://www.thegeminievolution.com/'
export const metadata: Metadata = {
  description: release.homeDescription,
  alternates: { canonical: home },
  openGraph: {
    title: 'Gemini Evolution | Made to Rise',
    description: release.homeDescription,
    url: home,
    type: 'website',
    images: [{ url: '/images/releases/gemini-evolution-share.jpg', width: 1200, height: 630, alt: 'Gemini Evolution and the Made to Rise album cover' }],
  },
}
const artistSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': home + '#artist',
  name: 'Drew Callison',
  alternateName: album.artist,
  description: 'Branson, Missouri writer and producer behind the faith-centered Gemini Evolution music project.',
  url: home,
  image: home + 'images/drew-callison.jpg',
  sameAs: Object.values(artistProfiles),
  worksFor: { '@type': 'Organization', name: album.label, url: album.labelUrl },
}

export default function HomePage() {
  return <div className="ge-experience">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(artistSchema).replace(/</g, '\\u003c') }} />
    <section className="ge-hero ge-home-hero">
      <div className="ge-shell ge-hero-grid">
        <div className="ge-hero-copy">
          <p className="ge-kicker ge-hero-eyebrow"><span/> Gemini Evolution · Faith-centered music</p>
          <h1>Hope rises.<br/><em>Grace remains.</em></h1>
          <p className="ge-hero-description">From the Missouri Ozarks, songs of faith, grace, and the extraordinary love of Jesus. Music for the hard days, the new beginnings, and every moment you need to stand again.</p>
          <div className="ge-release-flag"><span>Debut album</span><strong>{album.title}</strong><span>{release.datePrefix} <time dateTime={album.date}>{album.dateLabel}</time></span></div>
          <div className="ge-hero-actions"><ReleaseAction /><Link href="/about" className="ge-button ge-button-outline">Meet Drew <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div>
        <figure className="ge-cover-wrap">
          <picture><source type="image/webp" srcSet="/images/releases/made-to-rise-416.webp 416w, /images/releases/made-to-rise-832.webp 832w" sizes="(max-width: 640px) calc(100vw - 56px), 480px" />
            <Image width={960} height={960} src={album.cover} unoptimized fetchPriority="high" alt="Made to Rise: official Gemini Evolution debut album cover" className="ge-cover" />
          </picture>
          <figcaption>Made to Rise <span>15 tracks · Christian & Gospel</span></figcaption>
        </figure>
      </div>
    </section>
    <PlatformGrid />
    <div className="ge-testimony-wrap"><section className="ge-shell ge-testimony">
      <div className="ge-testimony-image">
        <ArtistPortrait />
        <span>Drew Callison · The person behind the music</span>
      </div>
      <div className="ge-testimony-copy">
        <p className="ge-kicker">Faith. Not perfection.</p>
        <h2>It’s not the fall that defines us.</h2>
        <p>{artistMission} Drew Callison has faced seasons where it felt easier not to get back up. His faith helped him find the strength to stand again and to keep working toward becoming the man God made him to be.</p>
        <p>Gemini Evolution exists to share that hope, point people toward Jesus and remind someone who is hurting that they are never forgotten.</p>
        <Link href="/about" className="ge-text-link">The person behind the music <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section></div>
    <section className="ge-shell ge-visual-interlude" aria-labelledby="spirit-title">
      <figure><Image src="/images/artist/ozarks-double-exposure.webp" width={1500} height={644} unoptimized alt="Illustrative double exposure of Drew with headphones, dawn light and an Ozarks-inspired landscape" /><figcaption>Gemini Evolution · Illustrative artwork</figcaption></figure>
      <div><p className="ge-kicker">The spirit of Made to Rise</p><h2 id="spirit-title">No matter where you come from.</h2><p>No matter how hard life knocks you down, God is always there to lift you back up.</p></div>
    </section>
    <section className="ge-shell ge-home-listen" aria-label="Album preview">
      <FirstListen compact />
      <div className="ge-album-teaser"><p className="ge-kicker">Made to Rise</p><h2>The songs tell a story.</h2><p>A 15-song testimony of mistakes, struggle and grace. In the darkest seasons, faith helped Drew keep standing when giving up felt easier. Start with the lead track, “I’m Still Standing.”</p><Link href={album.path} className="ge-button ge-button-outline">Explore the album <ArrowRight size={18} aria-hidden="true" /></Link></div>
    </section>
    <section className="ge-mission">
      <div className="ge-shell"><p className="ge-kicker">An invitation to all</p><h2>“The power of Jesus is the power of love for all.”</h2><p className="ge-quote-credit">Drew Callison · Gemini Evolution</p><StoryValues /></div>
    </section>
    <section className="ge-shell ge-home-end">
      <VipInvitation />
      <div className="ge-connect"><p className="ge-kicker">From Branson, Missouri</p><h2>Let’s walk this journey together.</h2><p>Follow along for song stories, release updates and encouragement.</p><SocialLinks /></div>
    </section>
  </div>
}
