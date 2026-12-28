import { SUPABASE_URL } from '@/lib/supabase'

export const PSP_INVITE_REDIRECT =
  'https://pipesketchpro.com/api/auth/callback?next=/app'

const USERS_PER_PAGE = 200
const MAX_USER_PAGES = 50

export type AuthUserMatch = {
  id: string
  email: string
  confirmed: boolean
}

export class OnboardingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OnboardingError'
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function emailsMatch(left: string | null | undefined, right: string): boolean {
  if (!left) return false
  return normalizeEmail(left) === normalizeEmail(right)
}

function logSafe(message: string, extra?: Record<string, unknown>) {
  if (extra) {
    console.error(`[psp-webhook] ${message}`, extra)
  } else {
    console.error(`[psp-webhook] ${message}`)
  }
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json()
  } catch {
    return null
  }
}

function errorCode(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined
  const record = payload as Record<string, unknown>
  if (typeof record.error_code === 'string') return record.error_code
  if (typeof record.code === 'string') return record.code
  if (typeof record.error === 'string') return record.error
  return undefined
}

/**
 * Find an auth user by exact email (case-insensitive).
 * GoTrue ignores `?email=` on /admin/users, and `filter` is a partial match,
 * so every candidate is checked against the paying customer's email.
 */
export async function findAuthUserByEmail(
  email: string,
  headers: Record<string, string>
): Promise<AuthUserMatch | null> {
  const target = normalizeEmail(email)
  const matches: AuthUserMatch[] = []

  for (let page = 1; page <= MAX_USER_PAGES; page++) {
    const url =
      `${SUPABASE_URL}/auth/v1/admin/users` +
      `?page=${page}&per_page=${USERS_PER_PAGE}&filter=${encodeURIComponent(target)}`

    const res = await fetch(url, { headers })
    if (!res.ok) {
      logSafe('Auth user lookup failed', { status: res.status })
      throw new OnboardingError('Auth user lookup failed')
    }

    const payload = (await readJson(res)) as { users?: Array<Record<string, unknown>> } | null
    const users = Array.isArray(payload?.users) ? payload!.users! : []

    for (const user of users) {
      const id = typeof user.id === 'string' ? user.id : null
      const userEmail = typeof user.email === 'string' ? user.email : null
      if (!id || !emailsMatch(userEmail, target)) continue
      matches.push({
        id,
        email: userEmail!,
        confirmed: Boolean(user.email_confirmed_at || user.confirmed_at),
      })
    }

    if (users.length < USERS_PER_PAGE) break
    if (page === MAX_USER_PAGES) {
      logSafe('Auth user lookup exceeded page limit')
      throw new OnboardingError('Auth user lookup exceeded page limit')
    }
  }

  if (matches.length > 1) {
    logSafe('Auth user lookup found multiple exact email matches')
    throw new OnboardingError('Auth user lookup found multiple exact email matches')
  }

  return matches[0] ?? null
}

export async function inviteNewCustomer(
  email: string,
  headers: Record<string, string>
): Promise<AuthUserMatch> {
  const target = normalizeEmail(email)
  const url =
    `${SUPABASE_URL}/auth/v1/invite` +
    `?redirect_to=${encodeURIComponent(PSP_INVITE_REDIRECT)}`

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email: target }),
  })
  const payload = await readJson(res)

  if (!res.ok) {
    const code = errorCode(payload)
    logSafe('Invite request failed', { status: res.status, code: code ?? null })
    const err = new OnboardingError('Invite request failed')
    ;(err as OnboardingError & { status?: number; code?: string }).status = res.status
    ;(err as OnboardingError & { status?: number; code?: string }).code = code
    throw err
  }

  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null
  const nestedUser =
    record?.user && typeof record.user === 'object'
      ? (record.user as Record<string, unknown>)
      : null
  const id =
    (typeof record?.id === 'string' && record.id) ||
    (typeof nestedUser?.id === 'string' && nestedUser.id) ||
    null
  const invitedEmail =
    (typeof record?.email === 'string' && record.email) ||
    (typeof nestedUser?.email === 'string' && nestedUser.email) ||
    target

  if (!id || !emailsMatch(invitedEmail, target)) {
    logSafe('Invite response did not include the invited user')
    throw new OnboardingError('Invite response did not include the invited user')
  }

  console.log('[psp-webhook] Invite email requested for new customer')
  return { id, email: invitedEmail, confirmed: false }
}

export async function grantStandaloneAccess(
  user: AuthUserMatch,
  headers: Record<string, string>
): Promise<void> {
  const patchHeaders = {
    ...headers,
    Prefer: 'return=representation',
  }

  const patchRes = await fetch(
    `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`,
    {
      method: 'PATCH',
      headers: patchHeaders,
      body: JSON.stringify({ psp_standalone: true }),
    }
  )

  if (!patchRes.ok) {
    logSafe('Profile entitlement update failed', { status: patchRes.status })
    throw new OnboardingError('Profile entitlement update failed')
  }

  const patched = await readJson(patchRes)
  if (Array.isArray(patched) && patched.length > 0) {
    const row = patched[0] as { id?: string }
    if (row?.id && row.id !== user.id) {
      logSafe('Profile entitlement update returned a different user id')
      throw new OnboardingError('Profile entitlement update returned a different user id')
    }
    return
  }

  const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
    method: 'POST',
    headers: {
      ...headers,
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      id: user.id,
      email: normalizeEmail(user.email),
      psp_standalone: true,
    }),
  })

  if (!insertRes.ok) {
    logSafe('Profile entitlement insert failed', { status: insertRes.status })
    throw new OnboardingError('Profile entitlement insert failed')
  }
}

export async function revokeStandaloneAccessByEmail(
  email: string,
  headers: Record<string, string>
): Promise<void> {
  const user = await findAuthUserByEmail(email, headers)
  if (!user) {
    console.log('[psp-webhook] Cancellation skipped; no exact auth email match')
    return
  }

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ psp_standalone: false }),
    }
  )

  if (!res.ok) {
    logSafe('Profile entitlement revoke failed', { status: res.status })
    throw new OnboardingError('Profile entitlement revoke failed')
  }
}

function isAlreadyRegistered(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const status = (err as { status?: number }).status
  const code = String((err as { code?: string }).code || '').toLowerCase()
  return (
    status === 422 ||
    code.includes('email_exists') ||
    code.includes('already')
  )
}

/**
 * Match or create the paying customer, send an invite when needed,
 * and set psp_standalone only on that user's profile id.
 */
export async function onboardPayingCustomer(
  email: string,
  headers: Record<string, string>
): Promise<AuthUserMatch> {
  const target = normalizeEmail(email)
  let user = await findAuthUserByEmail(target, headers)

  if (!user) {
    try {
      user = await inviteNewCustomer(target, headers)
    } catch (err) {
      if (!isAlreadyRegistered(err)) throw err
      user = await findAuthUserByEmail(target, headers)
      if (!user) {
        logSafe('Invite reported an existing user, but exact email lookup found none')
        throw new OnboardingError('Existing user could not be matched by email')
      }
    }
  } else if (!user.confirmed) {
    try {
      await inviteNewCustomer(target, headers)
    } catch (err) {
      if (!isAlreadyRegistered(err)) throw err
    }
  }

  if (!emailsMatch(user.email, target)) {
    logSafe('Matched auth user email did not equal the paying customer email')
    throw new OnboardingError('Matched auth user email did not equal the paying customer email')
  }

  await grantStandaloneAccess(user, headers)
  console.log('[psp-webhook] psp_standalone=true set for matched user')
  return user
}
