import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { madeToRise as album, release } from '@/lib/made-to-rise'
import { artistMission, artistProfiles, productionDisclosure } from '@/lib/artist-content'
import { ReleaseAction, StoryValues, SocialLinks, ArtistPortrait } from '@/components/artist/artist-experience'

const url = 'https://www.thegeminievolution.com/about'
export const metadata: Metadata = {
  title: 'Meet Drew Callison | Gemini Evolution',
  description: release.aboutDescription,
  alternates: { canonical: url },
  openGraph: { title: 'Meet Drew Callison | Gemini Evolution', description: release.aboutDescription, url, type: 'profile', images: [{ url: '/images/drew-callison.jpg', width: 1500, height: 1500, alt: 'Drew Callison' }] },
  twitter: { card: 'summary', title: 'Meet Drew Callison | Gemini Evolution', description: release.aboutDescription, images: ['/images/drew-callison.jpg'] },
}
const personSchema = {
  '@context': 'https://schema.org', '@type': 'Person', '@id': 'https://www.thegeminievolution.com/#artist',
  name: 'Drew Callison', alternateName: album.artist, image: 'https://www.thegeminievolution.com/images/drew-callison.jpg',
  url, homeLocation: { '@type': 'Place', name: 'Branson, Missouri' }, sameAs: Object.values(artistProfiles),
}

export default function AboutPage() {
  return <div className="ge-experience">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, '\\u003c') }} />
    <section className="ge-hero ge-about-hero">
      <div className="ge-shell ge-about-grid">
        <div className="ge-about-portrait"><ArtistPortrait priority className="ge-real-portrait" /><p>Drew Callison <span>Writer · Producer · Branson, Missouri</span></p></div>
        <div><p className="ge-kicker">Meet the person behind Gemini Evolution</p><h1>Meet Drew.<br/><em>Faith is the story.</em></h1>
          <p className="ge-hero-description">Gemini Evolution is the faith-centered music project of Branson, Missouri writer and producer Drew Callison, released through Table Rock Studios. But more than a project, it is a way for Drew to share what God’s grace has meant in his own life.</p>
          <p>These songs are born from his triumphs, mistakes, struggles and the faith that helped him continue to stand up.</p>
          <div className="ge-hero-actions"><Link href={album.path} className="ge-button ge-button-outline">Discover Made to Rise <ArrowRight size={18} aria-hidden="true" /></Link><ReleaseAction /></div>
        </div>
      </div>
    </section>
    <figure className="ge-shell ge-art-banner"><Image src="/images/artist/ozarks-double-exposure.webp" width={1500} height={644} unoptimized alt="Illustrative double exposure of Drew wearing headphones and a sunrise in an Ozarks-inspired landscape" /><figcaption>Gemini Evolution · Illustrative artwork, not documentary photography</figcaption></figure>
    <div className="ge-long-story-wrap"><article className="ge-shell ge-long-story">
      <header><p className="ge-kicker">The personal story</p><h2>When life knocks you down.</h2><p className="ge-lede">Not every difficult moment came from circumstances beyond Drew’s control. Sometimes mistakes, sins and decisions of his own were part of the struggle. There were dark seasons when he wanted to curl up and not get back up.</p></header>
      <div className="ge-story-body">
        <blockquote>“In some of the darkest moments, when I was knocked down and wanted to crawl up in a ball and not get back up, it was knowing that God had a purpose for me and my faith that allowed me to keep standing up.”<cite>Drew Callison</cite></blockquote>
        <p>What kept him going was knowing that God still had a purpose for his life. His faith didn’t mean the hardships disappeared or that he suddenly had every answer. It meant that he could get back up again, fight again, and keep working toward becoming the best version of himself.</p>
        <p>That experience, and the encouragement he has drawn from Christian teaching, worship and his own faith journey, became the starting point for Gemini Evolution. Rather than present a perfect life, Drew wants to share a message of perseverance and grace with others who are living through their own difficult chapters.</p>
        <h2>God’s glory and grace.</h2>
        <p>{artistMission} This is the heart of the project. Drew believes it is by the grace of God that he has been able to bring the lessons and feelings of his own life into music. He wants the songs to help inspire someone who feels like they cannot keep going.</p>
        <p>When someone feels alone, discouraged or uncertain about their future, these songs are meant to offer encouragement: God has not left you. He loves you. There is still purpose in your life, and Jesus’ love is for everyone.</p>
        <blockquote>“The power of Jesus is the power of love for all.”<cite>Drew Callison</cite></blockquote>
        <h2>The music behind the message.</h2>
        <p>With Gemini Evolution, Drew leads the writing and creative direction, bringing his own experiences and ideas together through Table Rock Studios. The intention is to turn an honest story into a song someone else can carry with them.</p>
        <p>{productionDisclosure}</p>
        <p>Music-making tools can change. The reason behind the music doesn’t. One of Drew’s greatest personal hopes is that other artists will be inspired to bring these songs to life through their own voices, performances and arrangements. No outside performance or collaborator is being announced yet.</p>
        <h2>Made to Rise.</h2>
        <p>His debut Christian/Gospel album brings together fifteen songs about getting back up, trusting God when answers are not clear, and believing that His grace is greater than the weight of the past. The opening song, “I’m Still Standing,” carries Drew’s central message: some days, faith is simply getting back up.</p>
        <Link href={album.path} className="ge-text-link">The full story and track list <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </article></div>
    <section className="ge-shell ge-about-values"><p className="ge-kicker">Our purpose</p><h2>Hope. Love. Encouragement.</h2><StoryValues /></section>
    <section className="ge-shell ge-connect ge-about-connect"><h2>Connect with Gemini Evolution.</h2><p>Follow the journey through these official artist profiles.</p><SocialLinks /><p><a href={album.labelUrl}>Visit Table Rock Studios</a>, the independent creative home behind the project.</p></section>
  </div>
}
