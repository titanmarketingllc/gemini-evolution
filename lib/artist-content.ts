// Public facts verified in the Made to Rise Release Desk, 31 December 2026.
// Keep the streaming state in made-to-rise.ts; do not infer availability from dates.
export const artistProfiles = {
  spotify: 'https://open.spotify.com/artist/0OeVlYRa59RUXZjwVVAkW2',
  instagram: 'https://www.instagram.com/gemini.evolution/',
  facebook: 'https://facebook.com/thegeminievolution',
} as const

export const albumTracks = [
  'I’m Still Standing',
  'The Man God Made Me to Be',
  'Even When',
  'Jesus Take the Lead',
  'All I Need Is Jesus',
  'He Saves Me',
  'Set My Heart Free',
  'In His Hands',
  'Bloom in His Light',
  'Hands to the Sky',
  'Rise and Shine',
  'Who You Are – Oh Jesus',
  'You Can’t Keep Me Down',
  'Still I Rise',
  'Rise Up With the King',
] as const

export const leadSample = {
  name: albumTracks[0],
  url: '/audio/im-still-standing-original-preview-17s.mp3',
  duration: '0:17',
  description: 'A short excerpt from the original album recording.',
} as const

export const artistMission = 'God’s glory and grace, hope and encouragement. No matter where you come from or how hard life knocks you down, God is always there to lift you back up.'

export const productionDisclosure = 'Drew shapes the writing and directs the music using digital production tools, music software, apps and AI. The album’s vocals and instrumentation were digitally generated, and AI contributed to the lyrics on all 15 tracks. These recordings are not live vocal or instrumental performances.'
