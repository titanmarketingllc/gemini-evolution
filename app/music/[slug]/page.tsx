import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ReleaseCover } from '@/components/release-cover'
import { PresaveButton } from '@/components/presave-button'
import { SignupForm } from '@/components/signup-form'
import { artist, releases, getRelease, formatDate, isReleased, SITE_URL } from '@/lib/site'

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return releases.map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRelease((await params).slug)
  if (!r) return {}
  const kind = r.type === 'Album' ? 'album' : r.type === 'Single' ? 'single' : 'song from the album Made to Rise'
  const title = r.type === 'Track' ? r.title : `${r.title} (${r.type})`
  const description = `${r.title} by Gemini Evolution, a Christian/Gospel ${kind} from Table Rock Studios. ${isReleased(r) ? 'Out now.' : r.dateIsConfirmed ? `Releasing ${formatDate(r.releaseDate)}.` : 'Coming January 2027.'} ${artist.givingShort}`
  return {
    title,
    description,
    alternates: { canonical: `/music/${r.slug}` },
    openGraph: { title: `${r.title} · Gemini Evolution`, description, type: 'music.song', url: `${SITE_URL}/music/${r.slug}`, images: [r.cover || getRelease(r.partOf || '')?.cover || '/opengraph-image.jpg'].filter(Boolean) as string[] },
  }
}

export default async function ReleasePage({ params }: Props) {
  const r = getRelease((await params).slug)
  if (!r) notFound()
  const out = isReleased(r)
  const album = r.partOf ? getRelease(r.partOf) : undefined
  const dateText = out ? `Released ${formatDate(r.releaseDate)}` : r.dateIsConfirmed ? formatDate(r.releaseDate) : 'Coming January 2027'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': r.type === 'Album' ? 'MusicAlbum' : 'MusicRecording',
    ...(r.partOf ? { inAlbum: { '@type': 'MusicAlbum', name: getRelease(r.partOf)?.title, url: `${SITE_URL}/music/${r.partOf}` } } : {}),
    ...(r.tracklist ? { numTracks: r.tracklist.length, track: r.tracklist.map((t, i) => ({ '@type': 'MusicRecording', position: i + 1, name: t.title, ...(t.slug ? { url: `${SITE_URL}/music/${t.slug}` } : {}) })) } : {}),
    name: r.title,
    url: `${SITE_URL}/music/${r.slug}`,
    byArtist: { '@id': `${SITE_URL}/#artist`, '@type': 'MusicGroup', name: artist.name },
    genre: ['Christian', 'Gospel'],
    datePublished: r.releaseDate,
    recordLabel: artist.label,
    ...(r.cover ? { image: `${SITE_URL}${r.cover}` } : {}),
    ...(r.isrc ? { isrcCode: r.isrc } : {}),
    ...(r.durationSeconds ? { duration: `PT${Math.floor(r.durationSeconds / 60)}M${r.durationSeconds % 60}S` } : {}),
    ...(r.type === 'Album' ? { albumProductionType: 'StudioAlbum', albumReleaseType: 'AlbumRelease' } : {}),
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="storm-sky relative">
        <div className="absolute inset-0 light-rays" />
        <div className="relative container mx-auto px-4 py-16 grid md:grid-cols-[minmax(0,420px)_1fr] gap-10 items-center">
          <ReleaseCover release={r} priority className="shadow-2xl" />
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-primary mb-3">
              {r.type === 'Album' ? 'The debut album' : r.type === 'Single' ? 'Lead single' : 'From the album'} · {dateText}
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-bold mb-3 text-balance">{r.title}</h1>
            <p className="text-lg text-muted-foreground mb-6">
              Gemini Evolution
              {album && (<> · from <Link href={`/music/${album.slug}`} className="text-foreground hover:text-primary hover:underline underline-offset-4">{album.title}</Link></>)}
            </p>
            <p className="text-lg mb-8 max-w-xl text-pretty">{r.summary}</p>
            <PresaveButton release={r} />
            <p className="mt-6 text-sm text-primary">{artist.givingShort}</p>
            {out && [...r.streamLinks.slice(1), ...r.buyLinks.slice(1)].length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-4 text-sm">
                {[...r.streamLinks.slice(1), ...r.buyLinks.slice(1)].map((l) => (
                  <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">{l.label}</a></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16 grid lg:grid-cols-[1fr_320px] gap-12">
        <div className="space-y-12">
          {r.story.length > 0 && (
            <section>
              <h2 className="font-serif text-3xl font-bold mb-4">The story</h2>
              <div className="space-y-4 text-lg text-muted-foreground">{r.story.map((p, i) => <p key={i}>{p}</p>)}</div>
            </section>
          )}
          {r.tracklist && (
            <section>
              <h2 className="font-serif text-3xl font-bold mb-4">Track list</h2>
              <ol className="divide-y divide-border border-y border-border">
                {r.tracklist.map((t, i) => (
                  <li key={t.title} className="flex items-baseline gap-4 py-3 text-lg">
                    <span className="w-6 text-sm text-muted-foreground tabular-nums">{i + 1}</span>
                    {t.slug ? <Link href={`/music/${t.slug}`} className="hover:text-primary">{t.title}</Link> : <span>{t.title}</span>}
                    {t.note && <span className="text-xs uppercase tracking-[0.2em] text-primary">{t.note}</span>}
                  </li>
                ))}
              </ol>
              {!r.tracklistFinal && <p className="mt-3 text-sm text-muted-foreground">Track list subject to change before release.</p>}
            </section>
          )}
          {r.lyrics && (
            <section>
              <h2 className="font-serif text-3xl font-bold mb-4">Lyrics</h2>
              <div className="whitespace-pre-line text-lg leading-relaxed">{r.lyrics}</div>
            </section>
          )}
        </div>
        <aside className="space-y-8">
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-bold mb-4">Credits</h2>
            <dl className="space-y-2 text-sm">
              {r.credits.map((c) => (
                <div key={c.role} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{c.role}</dt>
                  <dd className="text-right">{c.name}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">{artist.aiDisclosure}</p>
          </section>
        </aside>
      </div>

      <section className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="font-serif text-3xl font-bold mb-4">Get the free lyric sheet and wallpapers</h2>
          <SignupForm source={r.slug} />
        </div>
      </section>
    </article>
  )
}
