import Image from 'next/image'
import Link from 'next/link'
import { madeToRise as album, release } from '@/lib/made-to-rise'

export function ReleaseSpotlight({ full = false }: { full?: boolean }) {
  const Heading = full ? 'h1' : 'h2'
  return (
    <section aria-labelledby="made-to-rise-heading" className="border-b border-white/10 bg-[#160e19] text-stone-50">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 sm:grid-cols-2 sm:gap-12 sm:px-8 sm:py-16">
        <picture className="mx-auto block w-full max-w-[26rem]">
          <source type="image/webp"
            srcSet="/images/releases/made-to-rise-416.webp 416w, /images/releases/made-to-rise-832.webp 832w"
            sizes="(max-width: 455px) calc(100vw - 40px), (min-width: 640px) and (max-width: 959px) calc((100vw - 112px) / 2), 416px" />
          <Image src={album.cover} width={960} height={960} unoptimized
            alt="Made to Rise album cover by Gemini Evolution" fetchPriority="high" loading="eager"
            className="aspect-square w-full rounded-xl shadow-2xl" />
        </picture>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-200">Gemini Evolution · Debut album</p>
          <Heading id="made-to-rise-heading" className="mt-3 font-serif text-5xl font-bold leading-none md:text-7xl">{album.title}</Heading>
          <p className="mt-5 text-lg text-stone-200">Songs about faith when life gets heavy, and finding the strength to get back up. Featuring “{album.leadTrack}.”</p>
          <p className="mt-4 font-medium text-stone-100">{release.datePrefix}{' '}<time dateTime={album.date}>{album.dateLabel}</time></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={release.href} className="inline-flex min-h-11 items-center rounded-full bg-amber-200 px-5 font-semibold text-[#1b1014] hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{release.cta}</a>
            {!full && <Link href={album.path} className="inline-flex min-h-11 items-center rounded-full border border-stone-300 px-5 font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">About the album</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}
