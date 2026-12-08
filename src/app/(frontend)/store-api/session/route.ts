import { appAuth } from '@/lib/app-auth'
import { signupAuthority } from '@/lib/commerce-access'
import { getPayloadClient } from '@/lib/payload'
import { readStoreInput, storeResponse } from '@/lib/store-http'

const account = (user: { name?: string | null; email?: string | null } | null) =>
  user ? { name: user.name ?? 'Customer', email: user.email ?? '' } : null

export async function GET() {
  return storeResponse({ customer: account(await appAuth.currentUser()) })
}

export async function POST(request: Request) {
  const body = await readStoreInput(request)
  if (!body) return storeResponse({ error: 'Invalid account request.' }, 400)
  if (body.action === 'logout') {
    try {
      await appAuth.logout(request)
      return storeResponse({ customer: null })
    } catch {
      return storeResponse({ error: 'Could not sign out. Please try again.' }, 503)
    }
  }
  if (body.action !== 'signup' && body.action !== 'login') {
    return storeResponse({ error: 'Choose sign in or create account.' }, 400)
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !password ||
    password.length > 128
  ) {
    return storeResponse({ error: 'Enter a valid email and password.' }, 400)
  }
  if (body.action === 'signup') {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (name.length < 2 || name.length > 80 || password.length < 10) {
      return storeResponse(
        { error: 'Enter your name and a password of at least 10 characters.' },
        400,
      )
    }
    try {
      const payload = await getPayloadClient()
      await payload.create({
        collection: 'users',
        overrideAccess: false,
        depth: 0,
        context: { allsolesSignup: signupAuthority },
        data: { name, email, password },
      })
    } catch (error) {
      if (error instanceof Error) {
        console.error(
          'Customer signup failed:',
          error.name,
          'status' in error ? error.status : undefined,
        )
      }
      return storeResponse(
        { error: 'Could not create the account. If you already have one, try signing in.' },
        400,
      )
    }
  }
  try {
    const user = await appAuth.login(email, password, request)
    if (user) return storeResponse({ customer: account(user), role: 'customer' })
  } catch {
    // Not a customer (or wrong password): fall through and try the staff accounts.
  }
  if (body.action === 'login') {
    try {
      const payload = await getPayloadClient()
      const { token, exp } = await payload.login({
        collection: 'admins',
        data: { email, password },
        depth: 0,
      })
      if (token) {
        const { cookies } = await import('next/headers')
        ;(await cookies()).set('payload-token', token, {
          httpOnly: true,
          path: '/',
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          maxAge:
            typeof exp === 'number' ? Math.max(0, exp - Math.floor(Date.now() / 1000)) : 7200,
        })
        return storeResponse({ role: 'admin', redirect: '/admin' })
      }
    } catch {
      // Same response for unknown accounts and invalid passwords.
    }
  }
  return storeResponse(
    { error: 'Could not sign in. Check your email and password or try again in a few minutes.' },
    401,
  )
}
