// Single source of truth for artist facts, profiles, and releases.
// Edit this file to add links, art, lyrics, or new releases. No database needed.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.thegeminievolution.com').replace(/\/$/, '')

export const artist = {
  name: 'Gemini Evolution',
  label: 'Table Rock Studios',
  genre: 'Christian / Gospel',
  home: 'Table Rock Lake, Missouri Ozarks',
  creator: 'Drew Callison',
  tagline: 'Songs for standing firm when the storm is still blowing.',
  shortBio:
    'Gemini Evolution is a Christian and Gospel music project from Table Rock Studios in the Missouri Ozarks, created by songwriter and producer Drew Callison.',
  aiDisclosure:
    'Gemini Evolution is an AI-voiced artist. Drew Callison writes and produces the songs; the vocals, instrumentation, and artwork are made with AI tools. The faith behind it is real.',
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
  type: 'Single' | 'Album'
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
  isrc?: string
  durationSeconds?: number
}

export const releases: Release[] = [
  {
    slug: 'im-still-standing',
    title: 'I’m Still Standing',
    type: 'Single',
    releaseDate: '2027-01-08',
    dateIsConfirmed: true,
    cover: null,
    coverAlt: 'I’m Still Standing single art: a figure in a storm with gold light breaking through',
    summary:
      'The debut single from Gemini Evolution. A song for anyone who has been knocked down and is still on their feet by the grace of God.',
    story: [
      'I’m Still Standing is the first song from Gemini Evolution and the opening chapter of the album Made to Rise.',
      // TODO(Drew): two or three sentences on the story behind the song.
    ],
    lyrics: null, // TODO(Drew): paste lyrics
    credits: [
      { role: 'Lyrics', name: 'Drew Callison' },
      { role: 'Producer', name: 'Drew Callison' },
      { role: 'Vocals', name: 'Gemini Evolution (AI voice)' },
      { role: 'Label', name: 'Table Rock Studios' },
    ],
    presaveUrl: '', // TODO: DistroKid HyperFollow link after delivery
    streamLinks: [],
    durationSeconds: 255,
  },
  {
    slug: 'the-man-god-made-me-to-be',
    title: 'The Man God Made Me to Be',
    type: 'Single',
    releaseDate: '2027-02-05',
    dateIsConfirmed: false,
    cover: null,
    coverAlt: 'The Man God Made Me to Be single art',
    summary: 'The second single from Made to Rise, about growing into who God created you to be.',
    story: [],
    lyrics: null,
    credits: [
      { role: 'Lyrics', name: 'Drew Callison' },
      { role: 'Producer', name: 'Drew Callison' },
      { role: 'Vocals', name: 'Gemini Evolution (AI voice)' },
      { role: 'Label', name: 'Table Rock Studios' },
    ],
    presaveUrl: '',
    streamLinks: [],
    durationSeconds: 274,
  },
  {
    slug: 'made-to-rise',
    title: 'Made to Rise',
    type: 'Album',
    releaseDate: '2027-03-05',
    dateIsConfirmed: false,
    cover: null,
    coverAlt: 'Made to Rise album art: a figure on an Ozark ledge reaching toward a cross of light',
    summary: `The debut album from Gemini Evolution. ${artist.albumStatement}`,
    story: [
      'Made to Rise grew out of a season of “blooming into His vision”: learning to trust God in the storm and to keep reaching for His hand when the light is hard to see.',
    ],
    lyrics: null,
    credits: [
      { role: 'Songwriter and producer', name: 'Drew Callison' },
      { role: 'Label', name: 'Table Rock Studios' },
    ],
    presaveUrl: '',
    streamLinks: [],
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

// Free gifts offered for an email signup (replace free downloads).
export const gifts = [
  { title: 'Lyric sheet', detail: 'Printable lyrics for I’m Still Standing.' },
  { title: 'Behind the song', detail: 'A short devotional on the scripture and story behind the single.' },
  { title: 'Phone wallpapers', detail: 'Storm-and-light wallpapers from the Made to Rise artwork.' },
  { title: 'First to hear', detail: 'Release-day emails for each new single and the album.' },
]
