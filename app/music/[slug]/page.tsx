import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SongDetail } from '@/components/music/song-detail'
import type { Song } from '@/lib/types'
export const dynamic = 'force-dynamic'

function isDemoAudio(url?: string | null) {
  return /^https?:\/\/(www\.)?soundhelix\.com\/examples\//i.test(url ?? '')
}

interface PageProps {
    params: Promise<{ slug: string }>
}

async function getSongBySlug(slug: string): Promise<Song | null> {
    const supabase = await createClient()

  const { data } = await supabase
      .from('songs')
      .select('*')
      .eq('slug', slug)
      .single()

  return data as Song | null
}

async function getRelatedSongs(genre: string, currentSlug: string): Promise<Song[]> {
    const supabase = await createClient()

  const { data } = await supabase
      .from('songs')
      .select('*')
      .eq('genre', genre)
      .neq('slug', currentSlug)
      .limit(3)

  return (data as Song[]) || []
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params
    const song = await getSongBySlug(slug)

  if (!song) {
        return {
                title: 'Song Not Found | Gemini Evolution',
        }
  }

  if (isDemoAudio(song.audio_url)) {
    return { title: `${song.title} | Demo Archive`, description: 'Playback demonstration with third-party sample audio; not a Gemini Evolution release.', robots: { index: false, follow: true } }
  }

  return {
        title: `${song.title} by Gemini Evolution | Free Download`,
        description: song.description || `Listen to ${song.title} by Gemini Evolution. Free to stream and download.`,
        openGraph: {
                title: `${song.title} by Gemini Evolution | Free Download`,
                description: song.description || `Listen to ${song.title} by Gemini Evolution. Free to stream and download.`,
                images: song.artwork_url ? [song.artwork_url] : ['/images/og-image.jpg'],
        },
  }
}

export default async function SongPage({ params }: PageProps) {
    const { slug } = await params
    const song = await getSongBySlug(slug)

  if (!song) {
        notFound()
  }

  const relatedSongs = await getRelatedSongs(song.genre, slug)

  return (
    <>
      {isDemoAudio(song.audio_url) && (
        <p className="mx-auto max-w-4xl px-5 py-4 text-sm text-muted-foreground">
          Demo archive: this track uses third-party sample audio and is not a Gemini Evolution release.{' '}
          <a className="underline underline-offset-4" href="/releases/made-to-rise">See the official Made to Rise album.</a>
        </p>
      )}
      <SongDetail song={song} relatedSongs={relatedSongs} />
    </>
  )
}
