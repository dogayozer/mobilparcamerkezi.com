import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createSession } from '@/lib/auth'
import { exchangeGoogleCode, googleCredentials, STATE_COOKIE, verifyGoogleIdToken } from '@/lib/googleAuth'
import { findOrCreateGoogleCustomer } from '@/lib/googleCustomer'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const fail = NextResponse.redirect(new URL('/giris?hata=google', url))
  const store = await cookies()
  const creds = googleCredentials()
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const expected = store.get(STATE_COOKIE)?.value
  if (!creds || !code || !state || !expected || state !== expected) return fail

  try {
    const idToken = await exchangeGoogleCode(code, `${url.origin}/api/auth/google/callback`, creds.clientId, creds.clientSecret)
    const identity = idToken && (await verifyGoogleIdToken(idToken, creds.clientId))
    if (!identity) return fail
    const user = await findOrCreateGoogleCustomer(identity.email, identity.name)
    await createSession({ userId: user.id, email: user.email, name: user.name })
    store.delete({ name: STATE_COOKIE, path: '/api/auth/google' })
    return NextResponse.redirect(new URL('/hesabim', url))
  } catch (e) {
    console.error('Google login error:', e)
    return fail
  }
}
