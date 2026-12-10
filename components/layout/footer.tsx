import Link from 'next/link'
import { artist } from '@/lib/site'
import { ProfileLinks } from '@/components/profile-links'

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/" className="font-serif text-lg font-bold tracking-wide">
            GEMINI EVOLUTION
          </Link>
          <nav className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground" aria-label="Footer">
            <Link href="/music" className="hover:text-foreground">Music</Link>
            <Link href="/about" className="hover:text-foreground">About</Link>
            <Link href="/gifts" className="hover:text-foreground">Free Gifts</Link>
          </nav>
          <ProfileLinks />
        </div>
        <div className="gold-rule" />
        <div className="text-center text-xs text-muted-foreground space-y-2 max-w-3xl mx-auto">
          <p className="text-primary">{artist.giving}</p>
          <p>{artist.aiDisclosure}</p>
          <p>© {new Date().getFullYear()} {artist.label}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
