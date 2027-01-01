export const madeToRise = {
  title: 'Made to Rise',
  artist: 'Gemini Evolution',
  label: 'Table Rock Studios',
  date: '2027-01-08',
  dateLabel: 'January 8, 2027',
  leadTrack: 'I’m Still Standing',
  path: '/releases/made-to-rise',
  cover: '/images/releases/made-to-rise.jpg',
  smartLink: 'https://distrokid.com/hyperfollow/geminievolution/made-to-rise',
  labelUrl: 'https://tablerockstudios.com/',
  instagram: 'https://www.instagram.com/gemini.evolution/',
} as const

export type ReleasePhase = 'presave' | 'find' | 'live'
export type Store = 'spotify' | 'apple' | 'youtube' | 'amazon'
export type VerifiedPlayback = {
  albumUrl: string
  // A human records a successful public playback check for this exact release,
  // not a distributor delivery status, URL mapping, or scheduled date.
  verifiedAt: string
  leadTrackUrl?: string
}
export type ReleaseConfiguration = {
  phase: ReleasePhase
  verifiedPlayback: Partial<Record<Store, VerifiedPlayback>>
}

// Release desk handoff: no clock-based transitions. Keep this pre-save until
// release day. Change to 'find' for an unverified/partial release; change to
// 'live' only with exact verified public Spotify album AND lead-track evidence.
// Each additional store is independently verified before adding it here.
export const releaseConfiguration: ReleaseConfiguration = {
  phase: 'presave',
  verifiedPlayback: {},
}

const stores = [
  { id: 'spotify', name: 'Spotify' },
  { id: 'apple', name: 'Apple Music' },
  { id: 'youtube', name: 'YouTube Music' },
  { id: 'amazon', name: 'Amazon Music' },
] as const

const spotifyAlbum = 'https://open.spotify.com/album/7nrco3awTTqzckXQETfgdb'
const spotifyLead = 'https://open.spotify.com/track/4hZ4AgOfKDyOyUyXzHiuVX'

function verifiedUrl(store: Store, proof: VerifiedPlayback | undefined): string | undefined {
  if (!proof || !Number.isFinite(Date.parse(proof.verifiedAt))) return
  try {
    const url = new URL(proof.albumUrl)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return
    switch (store) {
      case 'spotify': {
        const lead = new URL(proof.leadTrackUrl || '')
        if (url.origin + url.pathname !== spotifyAlbum ||
            lead.protocol !== 'https:' || lead.username || lead.password || lead.port ||
            lead.origin + lead.pathname !== spotifyLead) return
        break
      }
      case 'apple':
        if (url.hostname !== 'music.apple.com' || !/\/album\/(?:[^/]+\/)?6846402965\/?$/.test(url.pathname)) return
        break
      case 'youtube':
        if (url.hostname !== 'music.youtube.com' || url.pathname !== '/playlist' || !url.searchParams.get('list')) return
        break
      case 'amazon':
        if (url.hostname !== 'music.amazon.com' || !/^\/albums\/[^/]+\/?$/.test(url.pathname)) return
        break
    }
    return url.href
  } catch {
    return
  }
}

export function getReleasePresentation(config: ReleaseConfiguration) {
  const verifiedStores = config.phase === 'presave' ? [] : stores.flatMap(store => {
    const href = verifiedUrl(store.id, config.verifiedPlayback[store.id])
    return href ? [{ ...store, href }] : []
  })
  const spotify = verifiedStores.find(store => store.id === 'spotify')
  // An incomplete or invalid live configuration fails closed to the neutral
  // smart-link state, never to an unverified "out now" claim.
  const phase: ReleasePhase = config.phase === 'presave' ? 'presave'
    : config.phase === 'live' && spotify ? 'live' : 'find'
  const day = madeToRise.dateLabel
  if (phase === 'presave') return {
    phase, verifiedStores,
    href: madeToRise.smartLink,
    cta: 'Pre-save on Spotify', shortCta: 'Pre-save Made to Rise',
    datePrefix: 'Out', dateVerb: 'arrives', dateNote: 'Scheduled for',
    storeHeading: 'Pre-save on Spotify now. The album has been submitted through DistroKid to 25 destinations, including Apple Music, YouTube Music and Amazon Music. Store links will be added when verified.',
    listing: 'Spotify pre-save',
    homeDescription: `Gemini Evolution is a faith-centered music project from Table Rock Studios. Pre-save the debut album Made to Rise, arriving ${day}.`,
    albumDescription: `Made to Rise, the debut album from Gemini Evolution, arrives ${day} on Table Rock Studios. Pre-save the album featuring “I’m Still Standing.”`,
    aboutDescription: `Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri, on Table Rock Studios. His debut album Made to Rise arrives ${day}.`,
    twitterDescription: 'Pre-save Made to Rise, the debut album from Gemini Evolution.',
    llmsStatus: `Debut album, scheduled ${day}.`,
    llmsLinkText: 'Spotify pre-save',
    llmsLinkDetail: 'Official DistroKid HyperFollow. Other store links are not yet verified.',
  }
  if (phase === 'live' && spotify) return {
    phase, verifiedStores,
    href: spotify.href,
    cta: 'Listen on Spotify', shortCta: 'Listen on Spotify',
    datePrefix: 'Out now · Released', dateVerb: 'was released on', dateNote: 'Released',
    storeHeading: 'Made to Rise is out now on Spotify. Start with “I’m Still Standing.” Additional verified listening links appear below.',
    listing: 'Listen on Spotify',
    homeDescription: 'Gemini Evolution is a faith-centered music project from Table Rock Studios. Made to Rise is out now. Listen on Spotify.',
    albumDescription: 'Made to Rise, the debut album from Gemini Evolution, is out now on Spotify. Start with “I’m Still Standing.”',
    aboutDescription: 'Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri, on Table Rock Studios. His debut album Made to Rise is out now on Spotify.',
    twitterDescription: 'Listen on Spotify to Made to Rise, the debut album from Gemini Evolution.',
    llmsStatus: `Debut album, released ${day}; public playback verified on Spotify.`,
    llmsLinkText: 'Listen on Spotify',
    llmsLinkDetail: 'Verified direct album link.',
  }
  return {
    phase, verifiedStores,
    href: madeToRise.smartLink,
    cta: 'Find Made to Rise', shortCta: 'Find Made to Rise',
    datePrefix: 'Release date:', dateVerb: 'has a release date of', dateNote: 'Release date:',
    storeHeading: 'Find Made to Rise using the official release link. Only independently verified listening destinations are listed below.',
    listing: 'Find Made to Rise',
    homeDescription: 'Gemini Evolution is a faith-centered music project from Table Rock Studios. Find the debut album Made to Rise through the official release link.',
    albumDescription: 'Find Made to Rise, the debut album from Gemini Evolution featuring “I’m Still Standing,” through the official release link.',
    aboutDescription: 'Gemini Evolution is Drew Callison’s faith-centered music project from Branson, Missouri, on Table Rock Studios. Find his debut album Made to Rise.',
    twitterDescription: 'Find Made to Rise, the debut album from Gemini Evolution.',
    llmsStatus: `Debut album, release date ${day}.`,
    llmsLinkText: 'Find Made to Rise',
    llmsLinkDetail: 'Official DistroKid HyperFollow. Only independently verified direct listening links are listed.',
  }
}

export const release = getReleasePresentation(releaseConfiguration)

export function renderReleaseLlms(state = release) {
  const links = state.verifiedStores.filter(store => state.phase !== 'live' || store.id !== 'spotify')
    .map(store => `- [Listen on ${store.name}](${store.href}): Independently verified direct album link.`).join('\n')
  const fallback = state.phase === 'live' ? `\n- [All release destinations](${madeToRise.smartLink}): Official DistroKid HyperFollow.` : ''
  return `# Gemini Evolution

> Gemini Evolution is Drew Callison’s faith-centered Christian and Gospel music project from Branson, Missouri, released through independent label Table Rock Studios.

Gemini Evolution is a real, founder-led project, not affiliated with Google Gemini or other artists named "Gemini." Drew Callison shapes the writing and directs production using music software, apps and digital tools including AI. AI contributed to lyrics on all 15 tracks; the recordings use digitally generated vocals and instrumentation, not live performers. The project centers on God’s glory and grace, hope and encouragement, and the love of Jesus for all.

- [Artist home](https://www.thegeminievolution.com/): Official Gemini Evolution website.
- [About Drew Callison](https://www.thegeminievolution.com/about): The person behind Gemini Evolution.
- [Official press and media](https://www.thegeminievolution.com/press): Artist biographies, release facts, approved artwork, short listening excerpt and studio contact.
- [Made to Rise](https://www.thegeminievolution.com/releases/made-to-rise): ${state.llmsStatus} The original recording of “I’m Still Standing” opens the album.
- [${state.llmsLinkText}](${state.href}): ${state.llmsLinkDetail}${fallback}${links ? '\n' + links : ''}
- [Official Spotify artist profile](https://open.spotify.com/artist/0OeVlYRa59RUXZjwVVAkW2): Artist identity; check release state for playback.
- [Facebook](https://facebook.com/thegeminievolution): Official artist page.
- [Instagram](${madeToRise.instagram}): Official Gemini Evolution account.
- [Table Rock Studios](${madeToRise.labelUrl}): The project's independent music label.
`
}
