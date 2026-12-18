'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { madeToRise } from '@/lib/made-to-rise'
import { Button } from '@/components/ui/button'
import { useSignupModal } from '@/components/signup/signup-modal-provider'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export function MobileBottomBar() {
  const pathname = usePathname()
  const isLaunchPage = pathname === '/' || pathname === madeToRise.path
  const [user, setUser] = useState<User | null>(null)
  const { openModal } = useSignupModal()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  if (isLaunchPage) {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#160e19] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <a href={madeToRise.smartLink} className="flex min-h-11 w-full items-center justify-center rounded-full bg-amber-200 px-5 font-semibold text-[#1b1014] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          Pre-save Made to Rise
        </a>
      </div>
    )
  }

  // Don't show if user is logged in
  if (user) return null

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur border-t border-border">
      <Button 
        onClick={() => openModal()}
        className="w-full rounded-full bg-primary hover:bg-primary/90 glow-violet"
        size="lg"
      >
        Join Free
      </Button>
    </div>
  )
}
