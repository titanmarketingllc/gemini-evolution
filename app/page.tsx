import type { Metadata } from 'next'
import { ReleaseSpotlight } from '@/components/home/release-spotlight'
import { createClient } from '@/lib/supabase/server'
import { HeroSection } from '@/components/home/hero-section'
import { FeaturedMusicSection } from '@/components/home/featured-music-section'
import { HowItWorksSection } from '@/components/home/how-it-works-section'
import { AboutTeaserSection } from '@/components/home/about-teaser-section'
import { DonationSection } from '@/components/home/donation-section'
import { SocialFollowSection } from '@/components/home/social-follow-section'
import type { SiteStats, Song } from '@/lib/types'

const home = 'https://www.thegeminievolution.com/'
export const metadata: Metadata = {
  alternates: { canonical: home },
  openGraph: {
    title: 'Gemini Evolution | Made to Rise',
    description: 'Gemini Evolution is a faith-centered music project from Table Rock Studios. Pre-save the debut album Made to Rise, arriving January 8, 2027.',
    url: home,
    type: 'website',
    images: [{ url: '/images/releases/gemini-evolution-share.jpg', width: 1200, height: 630, alt: 'Gemini Evolution and the Made to Rise album cover' }],
  },
}

async function getSiteStats(): Promise<SiteStats> {
  const supabase = await createClient()
  
  const [profilesResult, songsResult, downloadsResult, donorsResult] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('songs').select('id', { count: 'exact', head: true }),
    supabase.from('songs').select('download_count'),
    supabase.from('donations').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
  ])

  const totalDownloads = downloadsResult.data?.reduce((sum, s) => sum + (s.download_count || 0), 0) || 0

  return {
    total_members: profilesResult.count ?? 0,
    total_songs: songsResult.count ?? 0,
    total_downloads: totalDownloads,
    total_donors: donorsResult.count ?? 0,
  }
}

async function getFeaturedSongs(): Promise<Song[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('songs')
    .select('*')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(3)

  return (data as Song[]) || []
}

export default async function HomePage() {
  const [stats, featuredSongs] = await Promise.all([
    getSiteStats(),
    getFeaturedSongs(),
  ])

  return (
    <div className="flex flex-col">
      <ReleaseSpotlight />
      <HeroSection stats={stats} />
      <FeaturedMusicSection songs={featuredSongs} />
      <HowItWorksSection />
      <AboutTeaserSection />
      <DonationSection donorCount={stats.total_donors} />
      <SocialFollowSection />
    </div>
  )
}
