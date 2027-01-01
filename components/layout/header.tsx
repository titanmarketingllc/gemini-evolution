'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { madeToRise, release } from '@/lib/made-to-rise'

const links = [{ href: '/', label: 'Home' },{ href: madeToRise.path, label: 'Made to Rise' },{ href: '/about', label: 'Meet Drew' },{ href: '/#listen', label: 'Listen' }, { href: '/press', label: 'Press' }]
export function Header() {
  const [open, setOpen] = useState(false)
  return <header className="ge-header">
    <div className="ge-header-inner">
      <Link href="/" className="ge-wordmark" onClick={() => setOpen(false)}>Gemini Evolution<small>Faith · Hope · Grace</small></Link>
      <nav className="hidden md:flex" aria-label="Main">{links.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}</nav>
      <a href={release.href} className="ge-header-cta hidden md:inline-flex">{release.cta}</a>
      <button className="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center" aria-expanded={open} aria-controls="ge-mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={25} /> : <Menu size={25} />}</button>
    </div>
    <nav hidden={!open} id="ge-mobile-nav" aria-label="Mobile" className="ge-header-mobile md:hidden">{links.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}<a href={release.href} className="text-amber-200">{release.cta}</a></nav>
  </header>
}
