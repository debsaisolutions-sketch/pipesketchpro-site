import type { EmailOtpType } from '@supabase/supabase-js'

const ALLOWED_OTP_TYPES: EmailOtpType[] = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]

export function resolveCallbackNext(next: string | null | undefined): string {
  if (!next) return '/app'
  if (!next.startsWith('/') || next.startsWith('//')) return '/app'
  return next
}

export function isAllowedOtpType(type: string | null | undefined): type is EmailOtpType {
  return !!type && (ALLOWED_OTP_TYPES as string[]).includes(type)
}

export type HashSession =
  | { kind: 'session'; access_token: string; refresh_token: string }
  | { kind: 'error' }
  | { kind: 'none' }

export function parseHashSession(hash: string): HashSession {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw) return { kind: 'none' }

  const params = new URLSearchParams(raw)
  if (params.get('error') || params.get('error_code') || params.get('error_description')) {
    return { kind: 'error' }
  }

  const access_token = params.get('access_token')
  const refresh_token = params.get('refresh_token')
  if (access_token && refresh_token) {
    return { kind: 'session', access_token, refresh_token }
  }

  return { kind: 'none' }
}

type ServerAuthClient = {
  auth: {
    exchangeCodeForSession: (code: string) => Promise<{ error: { message?: string } | null }>
    verifyOtp: (args: {
      type: EmailOtpType
      token_hash: string
    }) => Promise<{ error: { message?: string } | null }>
  }
}

export async function completeServerAuthCallback(
  supabase: ServerAuthClient,
  params: {
    code?: string | null
    tokenHash?: string | null
    type?: string | null
    error?: string | null
  }
): Promise<'signed_in' | 'failed' | 'needs_hash'> {
  if (params.error) return 'failed'

  if (params.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(params.code)
    return error ? 'failed' : 'signed_in'
  }

  if (params.tokenHash && isAllowedOtpType(params.type)) {
    const { error } = await supabase.auth.verifyOtp({
      type: params.type,
      token_hash: params.tokenHash,
    })
    return error ? 'failed' : 'signed_in'
  }

  if (params.tokenHash || params.type) return 'failed'

  return 'needs_hash'
}
