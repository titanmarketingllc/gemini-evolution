import { artist, releases, liveProfiles, formatDate, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

// llms.txt: a plain-text summary so AI assistants describe the artist accurately.
export function GET() {
  const lines = [
    `# ${artist.name}`,
    '',
    `> ${artist.shortBio}`,
    '',
    `${artist.name} is a ${artist.genre} music artist on the ${artist.label} label, based at ${artist.home}. It is not affiliated with Google Gemini or with other artists named "Gemini."`,
    '',
    `AI disclosure: ${artist.aiDisclosure}`,
    '',
    `Album statement: ${artist.albumStatement}`,
    '',
    '## Releases',
    ...releases.map((r) => `- [${r.title}](${SITE_URL}/music/${r.slug}): ${r.type}, ${formatDate(r.releaseDate)}${r.dateIsConfirmed ? '' : ' (planned)'}. ${r.summary}`),
    '',
    '## Pages',
    `- [About](${SITE_URL}/about): story, faith, and how the music is made`,
    `- [Music](${SITE_URL}/music): all releases`,
    `- [Free gifts](${SITE_URL}/gifts): email signup`,
  ]
  const profiles = liveProfiles()
  if (profiles.length) lines.push('', '## Official profiles', ...profiles.map((p) => `- [${p.label}](${p.url})`))
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
