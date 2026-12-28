import { describe, expect, it, vi } from 'vitest'
import {
  buildCallbackCompletePath,
  completeServerAuthCallback,
  parseHashSession,
  resolveCallbackNext,
} from './authCallback'

describe('resolveCallbackNext', () => {
  it('defaults to /app and rejects open redirects', () => {
    expect(resolveCallbackNext(undefined)).toBe('/app')
    expect(resolveCallbackNext('/app')).toBe('/app')
    expect(resolveCallbackNext('https://evil.example')).toBe('/app')
    expect(resolveCallbackNext('//evil.example')).toBe('/app')
  })

  it('rejects backslash, tab, and mixed-slash open redirects', () => {
    expect(resolveCallbackNext('/\\evil.example')).toBe('/app')
    expect(resolveCallbackNext('/\t/evil.example')).toBe('/app')
    expect(resolveCallbackNext('/\\/evil.example')).toBe('/app')
    expect(resolveCallbackNext('/app')).toBe('/app')
  })

  it('rejects dot-segment paths that collapse into a protocol-relative redirect', () => {
    expect(resolveCallbackNext('/..//evil.example')).toBe('/app')
    expect(resolveCallbackNext('/.//evil.example')).toBe('/app')
    expect(resolveCallbackNext('/%2e%2e//evil.example')).toBe('/app')
    expect(resolveCallbackNext('/a/../..//evil.example')).toBe('/app')
    expect(resolveCallbackNext('/app/..//evil.example')).toBe('/app')
  })
})

describe('parseHashSession', () => {
  it('reads invite/magic-link hash tokens', () => {
    const parsed = parseHashSession(
      '#access_token=tok_access&refresh_token=tok_refresh&type=invite'
    )
    expect(parsed).toEqual({
      kind: 'session',
      access_token: 'tok_access',
      refresh_token: 'tok_refresh',
    })
  })

  it('treats hash errors as a failed callback', () => {
    expect(parseHashSession('#error=access_denied&error_description=expired')).toEqual({
      kind: 'error',
    })
  })
})

describe('completeServerAuthCallback', () => {
  it('exchanges a PKCE code and reports signed_in', async () => {
    const supabase = {
      auth: {
        exchangeCodeForSession: vi.fn().mockResolvedValue({ error: null }),
        verifyOtp: vi.fn(),
      },
    }

    await expect(
      completeServerAuthCallback(supabase, { code: 'pkce-code' })
    ).resolves.toBe('signed_in')
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('pkce-code')
  })

  it('verifies invite token_hash links', async () => {
    const supabase = {
      auth: {
        exchangeCodeForSession: vi.fn(),
        verifyOtp: vi.fn().mockResolvedValue({ error: null }),
      },
    }

    await expect(
      completeServerAuthCallback(supabase, {
        tokenHash: 'hashed-invite-token',
        type: 'invite',
      })
    ).resolves.toBe('signed_in')
    expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({
      type: 'invite',
      token_hash: 'hashed-invite-token',
    })
  })

  it('fails closed when verification errors', async () => {
    const supabase = {
      auth: {
        exchangeCodeForSession: vi.fn(),
        verifyOtp: vi.fn().mockResolvedValue({ error: { message: 'otp_expired' } }),
      },
    }

    await expect(
      completeServerAuthCallback(supabase, {
        tokenHash: 'expired',
        type: 'invite',
      })
    ).resolves.toBe('failed')
  })

  it('asks the browser to finish hash-token callbacks', async () => {
    const supabase = {
      auth: {
        exchangeCodeForSession: vi.fn(),
        verifyOtp: vi.fn(),
      },
    }

    await expect(completeServerAuthCallback(supabase, {})).resolves.toBe('needs_hash')
  })
})

describe('buildCallbackCompletePath', () => {
  it('forwards PKCE and invite query params to the cookie-writing route', () => {
    expect(
      buildCallbackCompletePath({
        code: 'pkce-code',
        next: '/app',
      })
    ).toBe('/api/auth/callback/complete?code=pkce-code&next=%2Fapp')
    expect(
      buildCallbackCompletePath({
        tokenHash: 'hashed-invite',
        type: 'invite',
        next: '/app',
      })
    ).toBe('/api/auth/callback/complete?token_hash=hashed-invite&type=invite&next=%2Fapp')
  })
})
