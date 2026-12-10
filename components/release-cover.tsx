import Image from 'next/image'
import { getRelease, type Release } from '@/lib/site'

// Shows the real cover when one is set; otherwise a storm-and-light placeholder.
// Songs from the album without their own art use the album cover.
export function ReleaseCover({ release, priority = false, className = '' }: { release: Release; priority?: boolean; className?: string }) {
  const album = release.partOf ? getRelease(release.partOf) : undefined
  const cover = release.cover || album?.cover || null
  const alt = release.cover ? release.coverAlt : album?.coverAlt || release.coverAlt
  return (
    <div className={`relative aspect-square overflow-hidden rounded-xl border border-border ${className}`}>
      {cover ? (
        <Image src={cover} alt={alt} fill priority={priority} sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
      ) : (
        <div className="absolute inset-0 storm-sky flex flex-col items-center justify-end p-6 text-center" role="img" aria-label={release.coverAlt}>
          <div className="absolute inset-0 light-rays" />
          <p className="relative text-[10px] uppercase tracking-[0.3em] text-primary/90 mb-2">Gemini Evolution</p>
          <p className="relative font-serif text-2xl sm:text-3xl font-bold text-balance">{release.title}</p>
        </div>
      )}
    </div>
  )
}
