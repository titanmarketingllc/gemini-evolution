import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { madeToRise as album, release } from '@/lib/made-to-rise'
import { productionDisclosure } from '@/lib/artist-content'
import { ArtistPortrait, FirstListen, PlatformGrid, ReleaseAction, SocialLinks } from '@/components/artist/artist-experience'

const title = 'Press & Media | Gemini Evolution'
const url = 'https://www.thegeminievolution.com/press'
const description = 'Official artist bio, press photos, album information and a preview of Made to Rise by Gemini Evolution, the faith-centered music project of Drew Callison.'
const shareImage = 'https://www.thegeminievolution.com/images/releases/made-to-rise-share.jpg'
const studioContact = 'https://tablerockstudios.com/#contact'
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images: [{url: shareImage, width: 1200, height: 630, alt: 'Gemini Evolution Made to Rise album artwork'}] },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
}

export default function PressPage() {
  return <div className="ge-experience">
    <section className="ge-hero">
      <div className="ge-shell ge-press-hero">
        <div><p className="ge-kicker">Official media resources · Gemini Evolution</p><h1>Press &amp; media.</h1><p className="ge-hero-description">Meet the person behind a faith-centered music project from the Missouri Ozarks. This page provides approved artist facts, release information, a short first listen and visual assets for media use.</p>
          <div className="ge-hero-actions"><a className="ge-button ge-button-outline" href={studioContact}><Mail size={17} aria-hidden="true"/> Press enquiries <ArrowRight size={17} aria-hidden="true"/></a><ReleaseAction /></div>
        </div>
        <div className="ge-press-cover"><Image src={album.cover} width={960} height={960} unoptimized alt="Official Made to Rise album artwork" fetchPriority="high"/></div>
      </div>
    </section>
    <section className="ge-shell ge-press-grid" aria-labelledby="facts-title">
      <article className="ge-press-facts"><p className="ge-kicker">Release facts</p><h2 id="facts-title">{album.title}</h2>
        <dl>
          {[
            ['Artist', album.artist], ['Writer & producer', 'Drew Callison'], ['Independent label', album.label], ['Genre', 'Christian / Gospel'], ['Artist home', 'Branson, Missouri'], ['Release', release.datePrefix + ' ' + album.dateLabel], ['Track count', '15'], ['Opening track', album.leadTrack],
          ].map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl><Link href={album.path} className="ge-text-link">Full album story and track list <ArrowRight size={17} aria-hidden="true"/></Link>
      </article><FirstListen />
    </section>
    <div className="ge-long-story-wrap"><section className="ge-shell ge-press-bio">
      <div><p className="ge-kicker">Artist biographies</p><h2>About Gemini Evolution.</h2>
      <h3>Short bio</h3><p>Gemini Evolution is the faith-centered music project of Branson, Missouri writer and producer Drew Callison. Released through independent Table Rock Studios, his 15-track debut Made to Rise shares songs of faith, hope and encouragement for anyone who needs to stand again.</p>
      <h3>Long bio</h3><p>Gemini Evolution is the faith-centered music project of writer and producer Drew Callison from Branson, Missouri. Drawing on his triumphs, mistakes and difficult seasons, Drew created Made to Rise to share how faith helped him keep getting back up. His hope is that the songs will encourage someone who feels forgotten and remind them that God is present, loves them, and has a purpose for their life.</p>
      <p>The 15-track debut Christian/Gospel album opens with “I’m Still Standing,” reflecting the project’s themes of perseverance, grace and trust in Jesus. Gemini Evolution is released through Table Rock Studios. Drew hopes other musicians will be inspired to bring these songs to life in their own voices and live arrangements.</p>
      <h3>Creative process &amp; credits</h3><p>{productionDisclosure}</p>
      <Link href="/about" className="ge-text-link">Drew’s full personal story <ArrowRight size={17} aria-hidden="true"/></Link></div>
      <div className="ge-press-portrait"><ArtistPortrait priority /><p>Drew Callison · Writer and producer</p></div>
    </section></div>
    <section className="ge-shell ge-press-assets" aria-labelledby="media-assets-title">
      <p className="ge-kicker">Approved visuals</p><h2 id="media-assets-title">Artist photo &amp; cover art.</h2><p>Download the website-ready visuals below. For high-resolution materials, interviews or licensing enquiries, contact Table Rock Studios.</p>
      <div className="ge-press-asset-list">
        <a href="/images/drew-callison.jpg" download="Gemini-Evolution-Drew-Callison.jpg"><span className="ge-feature-icon"><Download size={23} aria-hidden="true"/></span><span><strong>Authentic artist portrait</strong><small>JPEG · 1500 × 1500</small></span><ArrowRight size={19} aria-hidden="true"/></a>
        <a href={album.cover} download="Gemini-Evolution-Made-to-Rise-Cover.jpg"><span className="ge-feature-icon"><Download size={23} aria-hidden="true"/></span><span><strong>Made to Rise cover art</strong><small>Website JPEG · album artwork</small></span><ArrowRight size={19} aria-hidden="true"/></a>
      </div>
      <div className="ge-hero-actions"><a href={studioContact} className="ge-button ge-button-outline">Contact Table Rock Studios <ArrowRight size={18} aria-hidden="true"/></a></div>
    </section>
    <PlatformGrid />
    <section className="ge-shell ge-connect"><p className="ge-kicker">Official profiles</p><h2>Connect with the artist.</h2><SocialLinks /></section>
  </div>
}
