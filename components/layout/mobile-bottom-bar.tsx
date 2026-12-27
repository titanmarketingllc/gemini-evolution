import { release } from '@/lib/made-to-rise'

// Mobile release CTA uses the same explicit state as the desktop navigation.
export function MobileBottomBar() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#160e19] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <a href={release.href} className="flex min-h-11 w-full items-center justify-center rounded-full bg-amber-200 px-5 font-semibold text-[#1b1014] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        {release.shortCta}
      </a>
    </div>
  )
}
