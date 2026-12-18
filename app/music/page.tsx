import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { MusicCatalog } from '@/components/music/music-catalog'
import type { Song } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Demo Archive | Gemini Evolution',
  description: 'Legacy playback demonstration. Sample audio is not a Gemini Evolution release.',
  robots: { index: false, follow: true },
}

async function getAllSongs(): Promise<Song[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('songs')
    .select('*')
    .order('release_date', { ascending: false })

  return (data as Song[]) || []
}

export default async function MusicPage() {
  const songs = await getAllSongs()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4">
            Demo Archive
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            This older catalog contains sample audio used to demonstrate playback. It is not the Made to Rise tracklist or an official Gemini Evolution release.
          </p>
          <a href="/releases/made-to-rise" className="mt-5 inline-flex min-h-11 items-center underline underline-offset-4">Visit the official Made to Rise album page</a>
        </div>
      </section>

      {/* Music catalog */}
      <MusicCatalog songs={songs} />
    </div>
  )
}
