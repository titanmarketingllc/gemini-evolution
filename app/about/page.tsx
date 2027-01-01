import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { madeToRise as album, release } from '@/lib/made-to-rise'
import { artistProfiles, productionDisclosure } from '@/lib/artist-content'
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
  name: 'Drew Callison', alternateName: album.artist, image: [
    'https://www.thegeminievolution.com/images/drew-callison.jpg',
    { '@type': 'ImageObject', contentUrl: 'https://www.thegeminievolution.com/images/artist/drew-callison-beach-portrait-960.webp', name: 'Drew Callison personal beach portrait', width: 960, height: 720 },
    { '@type': 'ImageObject', contentUrl: 'https://www.thegeminievolution.com/images/artist/drew-callison-auditorium-headset-960.webp', name: 'Drew Callison wearing a headset in an auditorium', width: 960, height: 720 },
  ],
  url, homeLocation: { '@type': 'Place', name: 'Branson, Missouri' }, sameAs: Object.values(artistProfiles),
}

const chapters = [
  { place: 'California to the Ozarks', subtitle: 'My beginnings', text: 'My journey began in California and took me to the Missouri Ozarks.' },
  { place: 'Southern California', subtitle: 'School and growth', text: 'After high school, I attended college in Southern California.' },
  { place: 'New York', subtitle: 'A different chapter', text: 'I spent four years in New York, another stretch of life that helped shape who I am.' },
  { place: 'Missouri Ozarks', subtitle: 'The place I call home', text: 'I eventually made my home in Branson, Missouri, in the Ozarks.' },
]

const founderPhotos = {
  beach: {
    file: 'drew-callison-beach-portrait',
    alt: 'Drew Callison smiling beside a beach with the sun reflecting across the water',
    caption: 'A personal moment by the water.',
  },
  family: {
    file: 'drew-callison-family-on-water',
    alt: 'Drew Callison and family sitting together on a boat on the water',
    caption: 'A day on the water with family.',
  },
  headset: {
    file: 'drew-callison-auditorium-headset',
    alt: 'Drew Callison wearing a headset in an auditorium with rows of empty seats',
    caption: 'A personal photograph of Drew wearing a headset in an auditorium.',
  },
} as const

function FounderStoryPhoto({photo}: {photo: keyof typeof founderPhotos}) {
  const item = founderPhotos[photo]
  const imagePath = '/images/artist/' + item.file
  return <figure className="ge-founder-photo">
    <picture><source type="image/webp" srcSet={imagePath + '-480.webp 480w, ' + imagePath + '-960.webp 960w'} sizes={photo === "family" ? "(max-width: 639px) calc(100vw - 44px), (max-width: 900px) 80vw, 54vw" : "(max-width: 639px) calc(100vw - 44px), (max-width: 900px) 80vw, 36vw"} />
      <img src={imagePath + '-960.webp'} width={960} height={720} loading="lazy" decoding="async" alt={item.alt} />
    </picture>
    <figcaption>{item.caption} <span>Personal photo</span></figcaption>
  </figure>
}

const familyAlbum = [
  { file: 'drew-callison-family-group', alt: 'Drew Callison and a group of smiling family members posing for a photograph', caption: 'Together with family' },
  { file: 'drew-callison-personal-portrait-together', alt: 'Drew Callison and a smiling woman sharing a close embrace', caption: 'A moment together', feature: true },
  { file: 'drew-callison-arcade-moment', alt: 'Drew Callison and a smiling child beside an arcade game', caption: 'Making memories' },
  { file: 'drew-callison-pier-moment', alt: 'Drew Callison smiling with a child beside a railing overlooking the ocean', caption: 'By the ocean' },
  { file: 'drew-callison-boating-moment', alt: 'Drew Callison and a smiling older woman seated together on a boat', caption: 'Out on the water' },
] as const

function FamilyAlbum() {
  return <div className="ge-family-album" aria-label="Family photo album">
    {familyAlbum.map((photo, index) => {
      const path = '/images/artist/' + photo.file
      const sizes = index === 0 ? '(max-width: 639px) calc(100vw - 80px), 43vw' : index === 1 ? '(max-width: 639px) 40vw, 43vw' : '(max-width: 639px) 40vw, 30vw'
      return <figure key={photo.file} className={'ge-family-album-tile' + (index < 2 ? ' ge-family-album-feature' : '')}>
        <picture><source type="image/webp" srcSet={path + '-360.webp 360w, ' + path + '-720.webp 720w, ' + path + '-960.webp 960w'} sizes={sizes} />
        <img src={path + '-720.webp'} width={720} height={540} loading="lazy" decoding="async" alt={photo.alt} /></picture>
        <figcaption>{photo.caption}</figcaption>
      </figure>
    })}
  </div>
}

export default function AboutPage() {
  return <div className="ge-experience ge-founder-story">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, '\\u003c') }} />
    <section className="ge-hero ge-about-hero">
      <div className="ge-shell ge-about-grid">
        <div className="ge-about-portrait"><ArtistPortrait priority className="ge-real-portrait" /><p>Drew Callison <span>Writer · Producer · Marketing Engineer · Branson, Missouri</span></p></div>
        <div><p className="ge-kicker">Meet the person behind Gemini Evolution</p><h1>Meet Drew.<br/><em>Still becoming.</em></h1>
          <p className="ge-hero-description">My life has taken me across the country, through the blessings of family, through personal and business struggles, and into an evolving relationship with Jesus. Gemini Evolution is the music that comes out of that journey.</p>
          <p>I'm not sharing a story of having everything figured out. I'm sharing the story of a life that keeps teaching me about faith, love and grace, and a God who never gives up on us.</p>
          <div className="ge-hero-actions"><a href="#my-story" className="ge-button ge-button-outline">Read my story <ArrowRight size={18} aria-hidden="true" /></a><ReleaseAction /></div>
        </div>
      </div>
    </section>
    <section className="ge-shell ge-founder-journey" aria-labelledby="journey-title">
      <p className="ge-kicker">Four chapters · One evolving life</p><h2 id="journey-title">The road to the Ozarks.</h2>
      <ol className="ge-journey-grid">{chapters.map((chapter, i) => <li key={chapter.place}><span className="ge-journey-number" aria-hidden="true">0{i+1}</span><p className="ge-kicker">{chapter.subtitle}</p><h3>{chapter.place}</h3><p>{chapter.text}</p></li>)}</ol>
      <div className="ge-founder-family">
        <div><p className="ge-kicker">Family &amp; gratitude</p><h2>Time together.</h2></div>
        <FounderStoryPhoto photo="family" />
        <FamilyAlbum />
      </div>
    </section>
    <div className="ge-long-story-wrap"><article className="ge-shell ge-long-story" id="my-story">
      <header><p className="ge-kicker">My personal story</p><h2>A life of blessings and battles.</h2><p className="ge-lede">Life has been a gift, even in the chapters I wouldn't have chosen. I have been blessed with a home and a great family. I've also known loss, personal struggles and the pressures and challenges that come with business.</p><FounderStoryPhoto photo="beach" /></header>
      <div className="ge-story-body">
        <p>My road began in California and took me to the Missouri Ozarks, back to Southern California for college, then through four years in New York, before I made Branson my home. Along the way, I've experienced moments of joy and success, and moments that left me wrestling with myself. Some of those struggles were the result of circumstances I couldn't control; others came from my own mistakes and choices.</p>
        <p>My personal journey has also included substance abuse and alcoholism. Those are difficult parts of my story, but they are part of it. They don't define the entirety of who I am, and I don't share them to draw attention to the struggle itself. I share them because life isn't always as polished as it looks from the outside, and I know I'm not the only person who has faced hard things.</p>
        <p>There have been times when I couldn't see how I was going to move forward. I have had to learn, time and again, that a difficult chapter is not the whole story. Getting back up does not mean pretending the pain never happened. It means accepting that I can still grow, still learn and still move toward the person I want to become.</p>
        <blockquote>“In some of the darkest moments, when I was knocked down and wanted to crawl up in a ball and not get back up, it was knowing that God had a purpose for me and my faith that allowed me to keep standing up.”<cite>Drew Callison</cite></blockquote>
        <h2>Life happens for me.</h2><blockquote>“life doesn't happen to me, it happens for me.”<cite>Drew Callison</cite></blockquote>
        <p>One of the most meaningful shifts in my perspective has been learning to see life not as something that happens <em>to</em> me, but as something that happens <em>for</em> me. That doesn't make the loss, pain or mistakes any less real. It changes the way I look for purpose in the experience and what I can learn from it.</p>
        <p>My relationship with Jesus continues to evolve. I believe God has a plan for me and is always there, even when I can't see what the next step looks like. I draw strength from my faith that He won't put something in my path that I cannot face. Looking at my own life, I feel loved and blessed to have this human experience, even in its most imperfect moments.</p>
        <p>Faith doesn't mean that I have every answer, that every day is easy, or that I never make mistakes. It means I can turn to God again. I can keep standing up, keep fighting and keep working toward the best version of myself.</p>
        <blockquote>“The power of Jesus is the power of love for all.”<cite>Drew Callison</cite></blockquote>
      </div>
    </article></div>
    <section className="ge-shell ge-founder-studio" aria-labelledby="studio-title">
      <figure><Image src="/images/artist/ozarks-double-exposure.webp" width={1500} height={644} unoptimized alt="Illustrative likeness of Drew wearing headphones with an Ozarks-inspired landscape at sunrise" /><figcaption>Gemini Evolution · Illustrative creative artwork, not documentary photography</figcaption></figure>
      <div><p className="ge-kicker">The music behind the person</p><h2 id="studio-title">A soundtrack to becoming.</h2>
        <p>Gemini Evolution is my artist identity, and Table Rock Studios is the creative home behind it. The name reflects a journey that is still unfolding. The music comes from what I write, what I feel and what I hope to communicate through each song.</p>
        <p>Music has been a way to work through struggle, find motivation and lift myself up. Sometimes a song lets me sit with sadness rather than push it away. At other times, it helps me rediscover hope. That range of feeling is why my creative journey isn't confined to a single sound.</p>
      </div>
    </section>
    <div className="ge-long-story-wrap ge-founder-creative"><article className="ge-shell ge-long-story">
      <header><p className="ge-kicker">The heart and the craft</p><h2>Turning experience into music.</h2><p className="ge-lede">The tools are part of the creative process. The inspiration, faith and personal experiences are what give the music its meaning.</p><FounderStoryPhoto photo="headset" /></header>
      <div className="ge-story-body">
        <p>I lead the writing and creative direction, drawing on my own experiences and faith. In my creative work I bring those ideas together using digital music software, applications and AI-assisted tools, shaping the songs into something I hope will connect with others.</p>
        <p>{productionDisclosure}</p>
        <p>One of my greatest personal hopes is that other musicians may be inspired by the songs and choose to bring them to life in their own voices, arrangements and performances. I would love to see this music reach a bigger stage and help encourage more people.</p>
        <h2>Different work. The same purpose.</h2>
        <p>In my professional life, I'm a Marketing Engineer. I want to help people and businesses grow, discover what they're capable of and take the next meaningful step toward their potential. That desire to lift others up also runs through my music.</p>
        <p>My hope is to remind people that they are made for more, that God loves them, and that no matter where they come from or how hard life knocks them down, God is always there to lift them back up.</p>
        <blockquote>“They were made for more. God loves them.”<cite>Drew Callison</cite></blockquote><p>All of this is for God's glory. If a song can offer a moment of hope or encouragement to someone who is hurting, it will have served a purpose far greater than simply making music.</p>
      </div>
    </article></div>
    <section className="ge-shell ge-founder-album"><div><p className="ge-kicker">The first chapter in song</p><h2>Made to Rise.</h2><p>Fifteen songs about grace, trust, struggle and standing back up, beginning with “I’m Still Standing.” This album brings together a message I've had to learn repeatedly: there is still purpose in your life, even when the world feels heavy.</p><Link href={album.path} className="ge-text-link">Discover the album and listen to a preview <ArrowRight size={18} aria-hidden="true" /></Link></div><div className="ge-founder-album-action"><ReleaseAction /></div></section>
    <section className="ge-shell ge-about-values"><p className="ge-kicker">Our purpose</p><h2>Hope. Love. Encouragement.</h2><StoryValues /></section>
    <section className="ge-shell ge-connect ge-about-connect"><h2>Connect with Gemini Evolution.</h2><p>Follow the journey through these official artist profiles.</p><SocialLinks /><p><a href={album.labelUrl}>Visit Table Rock Studios</a>, the independent creative home behind the project.</p></section>
  </div>
}
