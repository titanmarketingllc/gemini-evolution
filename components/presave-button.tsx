import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { getRelease, isReleased, type Release } from '@/lib/site'

// Before release: HyperFollow pre-save (or the email list until the link exists).
// After release: Buy (if a buy link exists) and Listen.
export function PresaveButton({ release, size = 'lg' }: { release: Release; size?: 'default' | 'lg' }) {
  // Tracks on the album use the album's links when they have none of their own.
  const album = release.partOf ? getRelease(release.partOf) : undefined
  const presave = release.presaveUrl || album?.presaveUrl || ''
  const listen = release.streamLinks[0] || album?.streamLinks[0]
  const buy = release.buyLinks[0] || album?.buyLinks[0]
  const cls = 'rounded-full px-8'

  if (isReleased(release) && (buy || listen)) {
    return (
      <div className="flex flex-col sm:flex-row gap-3">
        {buy && (
          <Button asChild size={size} className={`${cls} glow-gold`}>
            <a href={buy.url} target="_blank" rel="noopener noreferrer">Buy Made to Rise</a>
          </Button>
        )}
        {listen && (
          <Button asChild size={size} variant={buy ? 'outline' : 'default'} className={buy ? `${cls} bg-transparent` : `${cls} glow-gold`}>
            <a href={listen.url} target="_blank" rel="noopener noreferrer">Listen now</a>
          </Button>
        )}
      </div>
    )
  }
  if (!isReleased(release) && presave) {
    return (
      <Button asChild size={size} className={`${cls} glow-gold`}>
        <a href={presave} target="_blank" rel="noopener noreferrer">Pre-save on Spotify &amp; Apple Music</a>
      </Button>
    )
  }
  return (
    <Button asChild size={size} className={`${cls} glow-gold`}>
      <Link href="/gifts">Get it first by email</Link>
    </Button>
  )
}
