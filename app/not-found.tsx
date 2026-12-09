import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-32 text-center">
      <h1 className="font-serif text-4xl font-bold mb-4">Page not found</h1>
      <p className="text-muted-foreground mb-8">The page you’re looking for isn’t here.</p>
      <Button asChild className="rounded-full"><Link href="/">Back home</Link></Button>
    </div>
  )
}
