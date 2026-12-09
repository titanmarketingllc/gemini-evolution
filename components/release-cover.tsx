import Image from 'next/image'
import type { Release } from '@/lib/site'

// Shows the real cover when one is set; otherwise a storm-and-light placeholder.
export function ReleaseCover({ release, priority = false, className = '' }: { release: Release; priority?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-square overflow-hidden rounded-xl border border-border ${className}`}>
      {release.cover ? (
        <Image src={release.cover} alt={release.coverAlt} fill priority={priority} sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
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
