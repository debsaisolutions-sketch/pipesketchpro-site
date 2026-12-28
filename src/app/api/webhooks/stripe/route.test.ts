import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SUPABASE = 'https://example-project.supabase.co'
const WEBHOOK_SECRET = 'whsec_test_secret'
const STRIPE_KEY = 'sk_test_dummy'

type FetchCall = {
  url: string
  method: string
  body: unknown
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function checkoutEvent(email: string) {
  return {
    id: 'evt_test_checkout',
    object: 'event',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_123',
        object: 'checkout.session',
        customer_email: email,
        customer_details: { email },
      },
    },
  }
}

async function postWebhook(email: string) {
  const payload = JSON.stringify(checkoutEvent(email))
  const stripe = new Stripe(STRIPE_KEY, { apiVersion: '2024-06-20' })
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: WEBHOOK_SECRET,
  })

  const { POST } = await import('./route')
  const req = new NextRequest('https://pipesketchpro.com/api/webhooks/stripe', {
    method: 'POST',
    headers: { 'stripe-signature': signature },
    body: payload,
  })
  return POST(req)
}

describe('POST /api/webhooks/stripe checkout onboarding', () => {
  const calls: FetchCall[] = []
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    calls.length = 0
    process.env.STRIPE_SECRET_KEY = STRIPE_KEY
    process.env.STRIPE_PSP_WEBHOOK_SECRET = WEBHOOK_SECRET
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_service_role'
    process.env.NEXT_PUBLIC_SUPABASE_URL = SUPABASE

    fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })
      return jsonResponse({ error: 'unexpected fetch' }, 500)
    })
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('creates a new customer and requests an invite email through /auth/v1/invite', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        return jsonResponse({ users: [] })
      }
      if (url.includes('/auth/v1/invite') && method === 'POST') {
        return jsonResponse({
          id: 'user-new-1',
          email: 'new.buyer@example.com',
        })
      }
      if (url.includes('/rest/v1/profiles') && method === 'PATCH') {
        return jsonResponse([])
      }
      if (url.includes('/rest/v1/profiles') && method === 'POST') {
        return jsonResponse([{ id: 'user-new-1', psp_standalone: true }])
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('New.Buyer@Example.com')
    expect(res.status).toBe(200)

    const invite = calls.find(call => call.url.includes('/auth/v1/invite'))
    expect(invite).toBeTruthy()
    expect(invite?.method).toBe('POST')
    expect(invite?.url).toContain(
      'redirect_to=' +
        encodeURIComponent('https://pipesketchpro.com/api/auth/callback?next=/app')
    )
    expect(invite?.body).toEqual({ email: 'new.buyer@example.com' })
    expect(calls.some(call => call.url.includes('/auth/v1/admin/generateLink'))).toBe(false)
    expect(calls.some(call => call.url.includes('/auth/v1/admin/generate_link'))).toBe(false)

    const profileWrite = calls.find(
      call => call.url.includes('/rest/v1/profiles') && call.method !== 'GET'
    )
    expect(profileWrite).toBeTruthy()
    expect(
      calls.some(
        call =>
          call.method === 'PATCH' &&
          call.url.includes('/rest/v1/profiles?id=eq.user-new-1')
      )
    ).toBe(true)
  })

  it('matches an existing customer by exact email and does not invite again', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        return jsonResponse({
          users: [
            {
              id: 'user-other',
              email: 'other.person@example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
            {
              id: 'user-existing',
              email: 'Existing.Buyer@Example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
          ],
        })
      }
      if (url.includes('/rest/v1/profiles') && method === 'PATCH') {
        return jsonResponse([{ id: 'user-existing', psp_standalone: true }])
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('existing.buyer@example.com')
    expect(res.status).toBe(200)
    expect(calls.some(call => call.url.includes('/auth/v1/invite'))).toBe(false)
    expect(
      calls.some(
        call =>
          call.method === 'PATCH' &&
          call.url.includes('/rest/v1/profiles?id=eq.user-existing')
      )
    ).toBe(true)
    expect(
      calls.some(call => call.url.includes('/rest/v1/profiles?id=eq.user-other'))
    ).toBe(false)
  })

  it('does not write an unrelated profile when lookup returns a list with no exact match', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        // Simulates GoTrue ignoring a bad email filter and returning other users.
        return jsonResponse({
          users: [
            {
              id: 'user-newest-unrelated',
              email: 'someone.else@example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
          ],
        })
      }
      if (url.includes('/auth/v1/invite') && method === 'POST') {
        return jsonResponse({
          id: 'user-paying',
          email: 'paying.buyer@example.com',
        })
      }
      if (url.includes('/rest/v1/profiles') && method === 'PATCH') {
        return jsonResponse([{ id: 'user-paying', psp_standalone: true }])
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('paying.buyer@example.com')
    expect(res.status).toBe(200)

    const profileWrites = calls.filter(
      call => call.url.includes('/rest/v1/profiles') && call.method !== 'GET'
    )
    expect(profileWrites.length).toBeGreaterThan(0)
    for (const write of profileWrites) {
      expect(write.url).not.toContain('user-newest-unrelated')
      expect(JSON.stringify(write.body || {})).not.toContain('user-newest-unrelated')
    }
    expect(
      calls.some(call => call.url.includes('id=eq.user-paying'))
    ).toBe(true)
    expect(calls.some(call => /admin\/users\?email=/.test(call.url))).toBe(false)
  })

  it('fails safely without writing profiles when invite fails', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        return jsonResponse({
          users: [
            {
              id: 'user-newest-unrelated',
              email: 'someone.else@example.com',
            },
          ],
        })
      }
      if (url.includes('/auth/v1/invite')) {
        return jsonResponse({ error: 'invite_failed', msg: 'smtp unavailable' }, 500)
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('paying.buyer@example.com')
    expect(res.status).toBe(500)
    const payload = await res.json()
    expect(payload.error).toBe('Onboarding failed')
    expect(
      calls.some(call => call.url.includes('/rest/v1/profiles') && call.method !== 'GET')
    ).toBe(false)
  })

  it('pages past the first user-lookup page to find an exact email match', async () => {
    const pageOne = Array.from({ length: 200 }, (_, i) => ({
      id: `user-page1-${i}`,
      email: `other${i}@example.com`,
      email_confirmed_at: '2026-01-01T00:00:00Z',
    }))

    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        if (url.includes('page=1')) return jsonResponse({ users: pageOne })
        if (url.includes('page=2')) {
          return jsonResponse({
            users: [
              {
                id: 'user-page2',
                email: 'paged.buyer@example.com',
                email_confirmed_at: '2026-01-01T00:00:00Z',
              },
            ],
          })
        }
      }
      if (url.includes('/rest/v1/profiles') && method === 'PATCH') {
        return jsonResponse([{ id: 'user-page2', psp_standalone: true }])
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('paged.buyer@example.com')
    expect(res.status).toBe(200)
    expect(calls.some(call => call.url.includes('page=2'))).toBe(true)
    expect(calls.some(call => call.url.includes('/auth/v1/invite'))).toBe(false)
    expect(calls.some(call => call.url.includes('id=eq.user-page2'))).toBe(true)
    expect(calls.some(call => call.url.includes('id=eq.user-page1-0'))).toBe(false)
  })

  it('fails closed when lookup finds duplicate exact email matches', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        return jsonResponse({
          users: [
            {
              id: 'user-dup-1',
              email: 'dup.buyer@example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
            {
              id: 'user-dup-2',
              email: 'Dup.Buyer@Example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
          ],
        })
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('dup.buyer@example.com')
    expect(res.status).toBe(500)
    expect(
      calls.some(call => call.url.includes('/rest/v1/profiles') && call.method !== 'GET')
    ).toBe(false)
  })

  it('matches an already-registered user after invite reports the email exists', async () => {
    let lookups = 0
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = (init?.method || 'GET').toUpperCase()
      const body = init?.body ? JSON.parse(String(init.body)) : null
      calls.push({ url, method, body })

      if (url.includes('/auth/v1/admin/users')) {
        lookups += 1
        if (lookups === 1) return jsonResponse({ users: [] })
        return jsonResponse({
          users: [
            {
              id: 'user-raced',
              email: 'raced.buyer@example.com',
              email_confirmed_at: '2026-01-01T00:00:00Z',
            },
          ],
        })
      }
      if (url.includes('/auth/v1/invite')) {
        return jsonResponse({ error_code: 'email_exists', msg: 'already registered' }, 422)
      }
      if (url.includes('/rest/v1/profiles') && method === 'PATCH') {
        return jsonResponse([{ id: 'user-raced', psp_standalone: true }])
      }
      return jsonResponse({ error: 'unexpected fetch', url }, 500)
    })

    const res = await postWebhook('raced.buyer@example.com')
    expect(res.status).toBe(200)
    expect(lookups).toBe(2)
    expect(calls.some(call => call.url.includes('id=eq.user-raced'))).toBe(true)
  })

  it('rejects a bad webhook signature without calling Supabase', async () => {
    const { POST } = await import('./route')
    const req = new NextRequest('https://pipesketchpro.com/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'stripe-signature': 'bad-signature' },
      body: JSON.stringify(checkoutEvent('paying.buyer@example.com')),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    expect(calls).toHaveLength(0)
  })
})
