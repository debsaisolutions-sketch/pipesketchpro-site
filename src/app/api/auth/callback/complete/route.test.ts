import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type CookieAdapter = {
  getAll: () => { name: string; value: string }[]
  setAll: (cookies: { name: string; value: string; options: Record<string, unknown> }[]) => void
}

let cookieAdapter: CookieAdapter | null = null
let exchangeImpl: () => Promise<{ error: { message?: string } | null }>
let verifyImpl: () => Promise<{ error: { message?: string } | null }>

vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: CookieAdapter }) => {
    cookieAdapter = options.cookies
    return {
      auth: {
        exchangeCodeForSession: async () => exchangeImpl(),
        verifyOtp: async () => verifyImpl(),
      },
    }
  },
}))

function setSessionCookies() {
  cookieAdapter?.setAll([
    {
      name: 'sb-example-auth-token',
      value: 'session-cookie-value',
      options: { path: '/', httpOnly: true, sameSite: 'lax' },
    },
  ])
}

async function getComplete(query: string) {
  const { GET } = await import('./route')
  const req = new NextRequest(`https://pipesketchpro.com/api/auth/callback/complete${query}`)
  return GET(req)
}

describe('GET /api/auth/callback/complete', () => {
  beforeEach(() => {
    cookieAdapter = null
    exchangeImpl = async () => {
      setSessionCookies()
      return { error: null }
    }
    verifyImpl = async () => {
      setSessionCookies()
      return { error: null }
    }
  })

  afterEach(() => {
    vi.resetModules()
  })

  it('persists session cookies after a PKCE code exchange and redirects to /app', async () => {
    const res = await getComplete('?code=pkce-code&next=/app')
    expect(res.status).toBeGreaterThanOrEqual(300)
    expect(res.status).toBeLessThan(400)
    expect(res.headers.get('location')).toBe('https://pipesketchpro.com/app')
    expect(res.cookies.get('sb-example-auth-token')?.value).toBe('session-cookie-value')
  })

  it('persists session cookies after token_hash verification and redirects to /app', async () => {
    const res = await getComplete('?token_hash=hashed-invite&type=invite&next=/app')
    expect(res.headers.get('location')).toBe('https://pipesketchpro.com/app')
    expect(res.cookies.get('sb-example-auth-token')?.value).toBe('session-cookie-value')
  })

  it('fails closed when sign-in succeeds but no session cookies are written', async () => {
    exchangeImpl = async () => ({ error: null })
    const res = await getComplete('?code=pkce-code&next=/app')
    expect(res.headers.get('location')).toBe(
      'https://pipesketchpro.com/login?error=auth_callback_failed'
    )
    expect(res.cookies.get('sb-example-auth-token')).toBeUndefined()
  })

  it('does not follow an open-redirect next value', async () => {
    const res = await getComplete('?code=pkce-code&next=/\\evil.example')
    expect(res.headers.get('location')).toBe('https://pipesketchpro.com/app')
  })
})
