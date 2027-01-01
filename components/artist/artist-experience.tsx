import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, AudioLines, Headphones, Heart, LockKeyhole, Music2, Sunrise } from 'lucide-react'
import { madeToRise as album, release, type Store } from '@/lib/made-to-rise'
import { artistProfiles, albumTracks, leadSample, productionDisclosure } from '@/lib/artist-content'

type Platform = { id: Store; name: string; mark?: string }
const platforms: Platform[] = [
  { id: 'spotify', name: 'Spotify', mark: 'spotify' },
  { id: 'apple', name: 'Apple Music', mark: 'applemusic' },
  { id: 'youtube', name: 'YouTube Music', mark: 'youtubemusic' },
  { id: 'amazon', name: 'Amazon Music' },
]

export function PlatformMark({ mark, size = 26 }: { mark: string; size?: number }) {
  return <Image src={`/images/platforms/${mark}.svg`} width={size} height={size} alt="" aria-hidden="true" unoptimized />
}

// Resize-only WebP derivatives preserve the approved authentic portrait, with original JPEG fallback.
export function ArtistPortrait({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  return <picture className={className}>
    <source type="image/webp" srcSet="/images/artist/drew-callison-420.webp 420w, /images/artist/drew-callison-840.webp 840w" sizes="(max-width: 639px) calc(100vw - 44px), (max-width: 960px) 420px, 520px" />
    <Image src="/images/drew-callison.jpg" width={1500} height={1500} fetchPriority={priority ? 'high' : undefined} loading={priority ? 'eager' : 'lazy'} unoptimized alt="Drew Callison, writer and producer behind Gemini Evolution" />
  </picture>
}

export function ReleaseAction({ className = '' }: { className?: string }) {
  return <a className={`ge-button ${release.phase === 'find' ? 'ge-button-outline' : 'ge-button-spotify'} ${className}`} href={release.href}>
    {release.phase !== 'find' && <span className="ge-spotify-icon"><PlatformMark mark="spotify" size={23} /></span>}{release.cta}<ArrowRight size={18} aria-hidden="true" />
  </a>
}

export function PlatformGrid() {
  return <section id="listen" className="ge-platform-section ge-shell" aria-labelledby="listen-title">
    <div className="ge-section-heading">
      <div><p className="ge-kicker">The next chapter</p><h2 id="listen-title">Find the music.</h2></div>
      <p>Choose how you want to connect with Gemini Evolution.</p>
    </div>
    <div className="ge-platform-grid">
      {platforms.map(platform => {
        const verified = release.verifiedStores.find(store => store.id === platform.id)
        const href = platform.id === 'spotify' && release.phase === 'presave' ? release.href : verified?.href
        const status = platform.id === 'spotify' && release.phase === 'presave' ? 'Pre-save now'
          : verified ? 'Listen now' : release.phase === 'presave' ? 'Coming January 8' : 'Link pending verification'
        const contents = <>
          <span className="ge-platform-mark">{platform.mark ? <PlatformMark mark={platform.mark} /> : <Music2 size={26} aria-hidden="true" />}</span>
          <span className="ge-platform-label"><strong>{platform.name}</strong><small>{status}</small></span>
          {href && <ArrowRight size={17} className="ml-auto shrink-0" aria-hidden="true" />}
        </>
        return href ? <a key={platform.id} href={href} className={`ge-platform-card ge-platform-active ${platform.id === 'spotify' ? 'ge-platform-spotify' : ''}`}>{contents}</a>
          : <div key={platform.id} className="ge-platform-card">{contents}</div>
      })}
    </div>
    <p className="ge-platform-note">{release.storeHeading}{' '}<a href={artistProfiles.spotify}>Visit the official Spotify artist profile.</a>{release.phase !== 'presave' && <> <a href={album.smartLink}>All release destinations.</a></>}</p>
  </section>
}

export function SocialLinks() {
  return <div className="ge-socials" aria-label="Official artist profiles">
    <a href={artistProfiles.spotify}><PlatformMark mark="spotify" size={22} />Spotify artist<ArrowRight size={15} aria-hidden="true" /></a>
    <a href={artistProfiles.instagram}><PlatformMark mark="instagram" size={22} />Instagram<ArrowRight size={15} aria-hidden="true" /></a>
    <a href={artistProfiles.facebook}><PlatformMark mark="facebook" size={22} />Facebook<ArrowRight size={15} aria-hidden="true" /></a>
  </div>
}

export function FirstListen({ compact = false }: { compact?: boolean }) {
  return <section className={`ge-listen-panel ${compact ? 'ge-listen-compact' : ''}`} aria-labelledby="first-listen">
    <div className="ge-listen-top">
      <span className="ge-feature-icon"><Headphones size={28} aria-hidden="true" /></span>
      <div><p className="ge-kicker">First listen · Track 01</p><h2 id="first-listen">{leadSample.name}</h2></div>
      <span className="ge-duration">{leadSample.duration}</span>
    </div>
    <p>{leadSample.description} If you’ve ever felt like life has knocked you down one time too many, this song is for you.</p>
    <audio controls preload="none" aria-label={`Play a ${leadSample.duration} excerpt of ${leadSample.name}`} className="ge-audio">
      <source src={leadSample.url} type="audio/mpeg" /> Your browser does not support audio playback.
    </audio>
    <div className="ge-listen-bottom"><span><AudioLines size={16} aria-hidden="true" /> Short preview · not the full album track</span><a href={release.href}>{release.shortCta} <ArrowRight size={14} aria-hidden="true" /></a></div>
  </section>
}

export function VipInvitation() {
  return <section className="ge-vip-panel" aria-labelledby="vip-title">
    <div className="ge-feature-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
    <div><p className="ge-kicker">A personal invitation</p><h2 id="vip-title">Founding listeners</h2>
      <p>We’re preparing invitation-only album access for the friends and family who have shared in this journey. A personal code will be required when the offer opens.</p>
      <p className="ge-vip-status">Coming soon · Orders are not yet available.</p></div>
  </section>
}

export function StoryValues() {
  return <div className="ge-values" aria-label="What the music stands for">
    {[{ icon: Heart, title: 'Love for all', text: 'You are loved. No background or past mistake can put you beyond God’s love.' },
      { icon: Sunrise, title: 'Hope for tomorrow', text: 'A difficult chapter is not the end of the story. There is still purpose ahead.' },
      { icon: Music2, title: 'Grace to rise', text: 'Standing back up is not about having it all together. It is about trusting the One who lifts us.' }].map(value => <article key={value.title}>
      <value.icon size={24} aria-hidden="true" /><h3>{value.title}</h3><p>{value.text}</p>
    </article>)}
  </div>
}

export function TrackList() {
  return <section aria-labelledby="tracks-title" className="ge-track-list">
    <p className="ge-kicker">The complete journey</p><h2 id="tracks-title">15 songs. One message.</h2>
    <p>Made to Rise follows themes of perseverance, surrender, renewal and praise, opening with the original recording of “I’m Still Standing.”</p>
    <ol>{albumTracks.map((track, index) => <li key={track} id={index === 0 ? 'lead-track' : undefined}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{track}</span>{index === 0 && <span className="ge-track-tag">Opening track</span>}</li>)}</ol>
  </section>
}

export function CreativeDisclosure() {
  return <section className="ge-process" aria-labelledby="creative-title">
    <p className="ge-kicker">Behind the sound</p><h2 id="creative-title">A real story, a new way to make music.</h2>
    <p>Gemini Evolution is a human-led creative project. Faith, lived experience, the stories and the message come first. Technology is part of the creative process, not the reason the music exists.</p>
    <p>{productionDisclosure}</p>
    <p>Drew hopes working artists will connect with these songs and bring their own voices and live arrangements to them someday. That is an ambition, not an announcement of any partnership or performance.</p>
    <Link href="/about" className="ge-text-link">Meet the writer and producer <ArrowRight size={17} aria-hidden="true" /></Link>
  </section>
}
