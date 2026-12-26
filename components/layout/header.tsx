'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { madeToRise } from '@/lib/made-to-rise'

const links = [
  { href: '/', label: 'Home' },
  { href: madeToRise.path, label: 'Made to Rise' },
  { href: '/about', label: 'About' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center">
            <span className="font-serif text-xl font-bold tracking-wide text-foreground">GEMINI EVOLUTION</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main">
            {links.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center">
            <a href={madeToRise.smartLink} className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-accent">
              Pre-save on Spotify
            </a>
          </div>

          <button className="md:hidden p-2 text-foreground" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="md:hidden py-4 border-t border-border" aria-label="Mobile">
            <div className="flex flex-col gap-4">
              {links.map((item) => (
                <Link key={item.href} href={item.href} className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <a href={madeToRise.smartLink} className="text-base font-semibold text-amber-200">Pre-save on Spotify</a>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
