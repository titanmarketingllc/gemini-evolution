import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { isReleased, type Release } from '@/lib/site'

// Before release: HyperFollow pre-save (or the email list until the link exists).
// After release: the first streaming link.
export function PresaveButton({ release, size = 'lg' }: { release: Release; size?: 'default' | 'lg' }) {
  const out = isReleased(release)
  if (out && release.streamLinks[0]) {
    return (
      <Button asChild size={size} className="rounded-full glow-gold px-8">
        <a href={release.streamLinks[0].url} target="_blank" rel="noopener noreferrer">Listen now</a>
      </Button>
    )
  }
  if (!out && release.presaveUrl) {
    return (
      <Button asChild size={size} className="rounded-full glow-gold px-8">
        <a href={release.presaveUrl} target="_blank" rel="noopener noreferrer">Pre-save on Spotify &amp; Apple Music</a>
      </Button>
    )
  }
  return (
    <Button asChild size={size} className="rounded-full glow-gold px-8">
      <Link href="/gifts">Get it first by email</Link>
    </Button>
  )
}
