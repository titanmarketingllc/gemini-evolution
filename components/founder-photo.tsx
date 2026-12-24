import Image from 'next/image'

// Drew's approved profile photo: an unedited phone original, cropped only.
// Keep it unretouched. Do not run it through AI upscaling or enhancement.
export function FounderPhoto({ size = 160, className = '' }: { size?: number; className?: string }) {
  return (
    <Image
      src="/images/drew-callison.jpg"
      alt="Drew Callison, creator of Gemini Evolution"
      width={size}
      height={size}
      className={`rounded-full object-cover ${className}`}
    />
  )
}
