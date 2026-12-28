import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase-server'
import {
  completeServerAuthCallback,
  resolveCallbackNext,
} from '@/lib/authCallback'
import HashSessionCallback from './HashSessionCallback'

export const dynamic = 'force-dynamic'

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: {
    code?: string
    token_hash?: string
    type?: string
    next?: string
    error?: string
  }
}) {
  const nextPath = resolveCallbackNext(searchParams.next)
  const supabase = await createServerSupabase()
  const result = await completeServerAuthCallback(supabase, {
    code: searchParams.code,
    tokenHash: searchParams.token_hash,
    type: searchParams.type,
    error: searchParams.error,
  })

  if (result === 'signed_in') {
    redirect(nextPath)
  }

  if (result === 'failed') {
    redirect('/login?error=auth_callback_failed')
  }

  return <HashSessionCallback nextPath={nextPath} />
}
