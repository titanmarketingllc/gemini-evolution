import type { Metadata, Viewport } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import './globals.css'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { artist, liveProfiles, SITE_URL } from '@/lib/site'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })

const title = 'Gemini Evolution | Christian & Gospel Music from the Ozarks'
const description =
  'Gemini Evolution is a Christian and Gospel artist from Table Rock Studios. The debut album Made to Rise, featuring “I’m Still Standing,” arrives January 2027. 20% of proceeds go to Bloom Church.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | Gemini Evolution' },
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, type: 'website', siteName: artist.name, url: SITE_URL },
  twitter: { card: 'summary_large_image', title, description },
}

export const viewport: Viewport = {
  themeColor: '#0b0d12',
  width: 'device-width',
  initialScale: 1,
}

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  '@id': `${SITE_URL}/#artist`,
  name: artist.name,
  url: SITE_URL,
  genre: ['Christian', 'Gospel'],
  description: `${artist.shortBio} ${artist.aiDisclosure}`,
  foundingLocation: { '@type': 'Place', name: artist.home },
  recordLabel: { '@type': 'Organization', name: artist.label },
  sameAs: liveProfiles().map((p) => p.url),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} bg-background`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster theme="dark" position="top-center" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
