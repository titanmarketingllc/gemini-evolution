import { liveProfiles } from '@/lib/site'

export function ProfileLinks({ className = '' }: { className?: string }) {
  const links = liveProfiles()
  if (links.length === 0) return null
  return (
    <ul className={`flex flex-wrap justify-center gap-4 text-sm ${className}`}>
      {links.map((p) => (
        <li key={p.key}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer me"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            {p.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
