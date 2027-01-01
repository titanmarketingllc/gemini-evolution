import Link from 'next/link'
import { madeToRise, release } from '@/lib/made-to-rise'
import { SocialLinks } from '@/components/artist/artist-experience'

const links = [{ href: '/', label: 'Home' },{ href: madeToRise.path, label: 'Made to Rise' },{ href: '/about', label: 'Meet Drew' },{ href: '/#listen', label: 'Listen' }, { href: '/press', label: 'Press' }]
export function Footer() {
  return <footer className="ge-footer pb-24 md:pb-0">
    <div className="ge-shell py-10">
      <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-start">
        <div className="text-center md:text-left"><Link href="/" className="ge-wordmark">Gemini Evolution<small>Faith · Hope · Grace</small></Link><p className="mt-4 text-sm">Music for the moments you need to stand again.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2">{links.map(item => <Link key={item.href} href={item.href} className="text-sm min-h-11 flex items-center">{item.label}</Link>)}</nav>
        <SocialLinks />
      </div>
      <div className="mt-8 pt-6 border-t border-white/15 text-center text-xs"><p>© {new Date().getFullYear()} <a href={madeToRise.labelUrl} className="underline underline-offset-4">Table Rock Studios</a>. Gemini Evolution is the faith-centered project of Drew Callison.</p><p className="mt-2"><a href={release.href} className="underline underline-offset-4">{release.shortCta}</a></p></div>
    </div>
  </footer>
}
