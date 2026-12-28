'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase'
import { parseHashSession } from '@/lib/authCallback'

export default function HashSessionCallback({ nextPath }: { nextPath: string }) {
  const [message, setMessage] = useState('Signing you in…')

  useEffect(() => {
    let cancelled = false

    const finish = (path: string) => {
      if (!cancelled) window.location.replace(path)
    }

    const run = async () => {
      const parsed = parseHashSession(window.location.hash)

      if (parsed.kind === 'error' || parsed.kind === 'none') {
        finish('/login?error=auth_callback_failed')
        return
      }

      try {
        const supabase = createBrowserSupabase()
        const { error } = await supabase.auth.setSession({
          access_token: parsed.access_token,
          refresh_token: parsed.refresh_token,
        })
        if (error) {
          if (!cancelled) {
            setMessage('We could not complete sign-in from that email link.')
          }
          finish('/login?error=auth_callback_failed')
          return
        }
        finish(nextPath)
      } catch {
        finish('/login?error=auth_callback_failed')
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [nextPath])

  return (
    <div className="min-h-screen bg-[#0d1f33] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center shadow-2xl">
        <p className="text-[#1a2f4a] font-bold">{message}</p>
        <p className="text-[#1a2f4a]/60 text-sm font-medium mt-2">
          If this takes more than a few seconds, return to login and try again.
        </p>
      </div>
    </div>
  )
}
