import { redirect } from 'next/navigation'
import {
  buildCallbackCompletePath,
  resolveCallbackNext,
} from '@/lib/authCallback'
import HashSessionCallback from './HashSessionCallback'

export const dynamic = 'force-dynamic'

export default function AuthCallbackPage({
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

  // PKCE ?code= and token_hash links must be completed in a route handler so
  // session cookies can be written. Hash tokens stay in the browser.
  if (searchParams.code || searchParams.token_hash || searchParams.type || searchParams.error) {
    redirect(
      buildCallbackCompletePath({
        code: searchParams.code,
        tokenHash: searchParams.token_hash,
        type: searchParams.type,
        next: searchParams.next,
        error: searchParams.error,
      })
    )
  }

  return <HashSessionCallback nextPath={nextPath} />
}
