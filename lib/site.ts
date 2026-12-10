// Single source of truth for artist facts, profiles, and releases.
// Edit this file to add links, art, lyrics, or new releases. No database needed.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.thegeminievolution.com').replace(/\/$/, '')

export const artist = {
  name: 'Gemini Evolution',
  label: 'Table Rock Studios',
  genre: 'Christian / Gospel',
  home: 'Table Rock Lake, Missouri Ozarks',
  creator: 'Drew Callison',
  tagline: 'Real faith. New instruments.', // Notion draft tagline, pending Drew's review
  shortBio:
    'Gemini Evolution is Drew Callison’s Christian and Gospel music project from Table Rock Studios in the Missouri Ozarks.',
  // Wording from the Notion "Story, Messaging & Website" draft (Dec 10). Keep track-level credits in the release record.
  aiDisclosure:
    'Drew Callison develops the lyrics and directs production. He uses Suno to generate the vocals and instrumentation, and AI helped with some lyrics. The artwork is also made with AI tools.',
  giving:
    '20% of all proceeds from Gemini Evolution music go to Bloom Church to further God’s work in our community, our country, and the world.',
  givingShort: '20% of all proceeds go to Bloom Church.',
  albumStatement:
    'Trust God when you can see Him working, and hold to Him when you can’t. Stand firm in your faith in Jesus as you grow into all God created you to be.',
}

// Leave a URL empty ('') until the profile exists. Empty links are hidden everywhere.
export const profiles: { key: string; label: string; url: string }[] = [
  { key: 'spotify', label: 'Spotify', url: '' },
  { key: 'apple', label: 'Apple Music', url: '' },
  { key: 'youtube', label: 'YouTube', url: '' },
  { key: 'instagram', label: 'Instagram', url: '' },
  { key: 'facebook', label: 'Facebook', url: '' },
  { key: 'tiktok', label: 'TikTok', url: '' },
]

export const liveProfiles = () => profiles.filter((p) => p.url)

export type Release = {
  slug: string
  title: string
  type: 'Single' | 'Album' | 'Track'
  releaseDate: string // YYYY-MM-DD
  dateIsConfirmed: boolean
  cover: string | null // path under /public, e.g. /images/releases/im-still-standing.jpg
  coverAlt: string
  summary: string
  story: string[] // paragraphs
  lyrics: string | null
  credits: { role: string; name: string }[]
  presaveUrl: string // DistroKid HyperFollow link
  streamLinks: { label: string; url: string }[] // filled on release day
  buyLinks: { label: string; url: string }[] // iTunes, Amazon, Bandcamp, etc. Filled on release day
  tracklist?: { title: string; slug?: string; note?: string }[]
  tracklistFinal?: boolean
  partOf?: string // album slug this track belongs to
  isrc?: string
  durationSeconds?: number
}

// One launch date for the album and its lead single. Change it here and every page follows.
export const LAUNCH_DATE = '2027-01-15'
export const LAUNCH_DATE_CONFIRMED = false

const standardCredits = [
  { role: 'Lyrics', name: 'Drew Callison' },
  { role: 'Producer', name: 'Drew Callison' },
  { role: 'Vocals and instrumentation', name: 'AI-generated (Suno)' },
  { role: 'Label', name: 'Table Rock Studios' },
]

export const releases: Release[] = [
  {
    slug: 'made-to-rise',
    title: 'Made to Rise',
    type: 'Album',
    releaseDate: LAUNCH_DATE,
    dateIsConfirmed: LAUNCH_DATE_CONFIRMED,
    cover: '/images/releases/made-to-rise.jpg',
    coverAlt: 'Made to Rise album cover: a man on an Ozark ledge reaching toward a hand of light beneath a glowing cross in a storm, with a tornado and wildfires in the hills',
    summary: `The debut album from Gemini Evolution, featuring the lead single “I’m Still Standing.” ${artist.albumStatement}`,
    story: [
      'Made to Rise grew out of a season of “blooming into His vision”: learning to trust God in the storm and to keep reaching for His hand when the light is hard to see.',
      artist.giving,
    ],
    lyrics: null,
    credits: [
      { role: 'Songwriter and producer', name: 'Drew Callison' },
      { role: 'Vocals and instrumentation', name: 'AI-generated (Suno)' },
      { role: 'Label', name: 'Table Rock Studios' },
    ],
    presaveUrl: '', // TODO: album HyperFollow link after DistroKid delivery
    streamLinks: [],
    buyLinks: [],
    tracklistFinal: false,
    // Order from release plan v.2. Songs 4-7 and the order are recommendations until the album is delivered.
    tracklist: [
      { title: 'I’m Still Standing', slug: 'im-still-standing', note: 'Lead single' },
      { title: 'The Man God Made Me to Be', slug: 'the-man-god-made-me-to-be' },
      { title: 'Even When' },
      { title: 'All I Need Is Jesus' },
      { title: 'Hands to the Sky' },
      { title: 'Still I Rise' },
      { title: 'Rise Up With the King' },
    ],
  },
  {
    slug: 'im-still-standing',
    title: 'I’m Still Standing',
    type: 'Single',
    releaseDate: LAUNCH_DATE,
    dateIsConfirmed: LAUNCH_DATE_CONFIRMED,
    cover: '/images/releases/im-still-standing.jpg',
    coverAlt: 'I’m Still Standing art: a man standing on a rocky summit in a rainstorm as golden light breaks through the clouds',
    summary:
      'The lead single from Made to Rise. A song for anyone who has been knocked down and is still on their feet by the grace of God.',
    story: [
      'I’m Still Standing is the first song from Gemini Evolution and opens the album Made to Rise.',
      // TODO(Drew): two or three sentences on the story behind the song.
    ],
    lyrics: null, // TODO(Drew): paste lyrics
    credits: standardCredits,
    presaveUrl: '',
    streamLinks: [],
    buyLinks: [],
    partOf: 'made-to-rise',
    durationSeconds: 255,
  },
  {
    slug: 'the-man-god-made-me-to-be',
    title: 'The Man God Made Me to Be',
    type: 'Track',
    releaseDate: LAUNCH_DATE,
    dateIsConfirmed: LAUNCH_DATE_CONFIRMED,
    cover: '/images/releases/the-man-god-made-me-to-be.jpg',
    coverAlt: 'The Man God Made Me to Be art: a weathered man in a rustic workshop looking up toward the light, his smiling reflection in an old mirror',
    summary: 'From Made to Rise: a song about who you’re still becoming and the grace to get there.',
    story: [],
    lyrics: null,
    credits: standardCredits,
    presaveUrl: '',
    streamLinks: [],
    buyLinks: [],
    partOf: 'made-to-rise',
    durationSeconds: 274,
  },
]

export const getRelease = (slug: string) => releases.find((r) => r.slug === slug)

export const isReleased = (r: Release, now = new Date()) =>
  new Date(`${r.releaseDate}T00:00:00-06:00`) <= now

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const featuredRelease = () => releases[0]
export const leadSingle = () => releases[1]

// Free gifts offered for an email signup (replace free downloads).
export const gifts = [
  { title: 'Lyric sheet', detail: 'Printable lyrics for I’m Still Standing, the lead single from Made to Rise.' },
  { title: 'Behind the song', detail: 'A short devotional on the scripture and story behind the single.' },
  { title: 'Phone wallpapers', detail: 'Storm-and-light wallpapers from the Made to Rise artwork.' },
  { title: 'First to hear', detail: 'An email the day Made to Rise is out, with every place to listen and buy.' },
]
