import { release } from '@/lib/made-to-rise'
import { PlatformMark } from '@/components/artist/artist-experience'
// One explicit release state still controls mobile, desktop and footer.
export function MobileBottomBar() {
  return <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0d1722] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
    <a href={release.href} className="ge-mobile-cta">{release.phase !== 'find' && <span className="ge-spotify-icon"><PlatformMark mark="spotify" size={23}/></span>}{release.shortCta}</a>
  </div>
}
