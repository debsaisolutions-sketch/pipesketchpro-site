export const dynamic = 'force-dynamic'

import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import {
  completeServerAuthCallback,
  resolveCallbackNext,
} from '@/lib/authCallback'
import { SUPABASE_URL, getAnonKey } from '@/lib/supabase'

type CookieToSet = {
  name: string
  value: string
  options: Record<string, unknown>
}

function loginErrorRedirect(origin: string) {
  return NextResponse.redirect(new URL('/login?error=auth_callback_failed', origin))
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const nextPath = resolveCallbackNext(requestUrl.searchParams.get('next'))
  const pendingCookies: CookieToSet[] = []

  let supabase
  try {
    supabase = createServerClient(SUPABASE_URL, getAnonKey(), {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: CookieToSet[]) {
          pendingCookies.push(...cookiesToSet)
        },
      },
    })
  } catch {
    console.error('[auth-callback] Supabase client could not be created')
    return loginErrorRedirect(requestUrl.origin)
  }

  const result = await completeServerAuthCallback(supabase, {
    code: requestUrl.searchParams.get('code'),
    tokenHash: requestUrl.searchParams.get('token_hash'),
    type: requestUrl.searchParams.get('type'),
    error: requestUrl.searchParams.get('error'),
  })

  if (result !== 'signed_in') {
    return loginErrorRedirect(requestUrl.origin)
  }

  if (pendingCookies.length === 0) {
    console.error('[auth-callback] Sign-in completed without session cookies')
    return loginErrorRedirect(requestUrl.origin)
  }

  const response = NextResponse.redirect(new URL(nextPath, requestUrl.origin))
  try {
    for (const cookie of pendingCookies) {
      response.cookies.set(cookie.name, cookie.value, cookie.options)
    }
  } catch {
    console.error('[auth-callback] Failed to persist session cookies')
    return loginErrorRedirect(requestUrl.origin)
  }

  return response
}
