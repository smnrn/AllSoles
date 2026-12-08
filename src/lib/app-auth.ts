import 'server-only'
import { cookies } from 'next/headers'
import { createPayloadRequest, JWTAuthentication, logoutOperation } from 'payload'
import { getPayloadClient } from './payload'

const cookieName = 'app-session'

function cookieOptions(request: Request) {
  const secure =
    process.env.NODE_ENV === 'production' ||
    request.headers.get('x-forwarded-proto') === 'https' ||
    request.headers.get('origin')?.startsWith('https://') === true
  return {
    httpOnly: true,
    path: '/',
    secure,
    sameSite: 'lax' as const,
  }
}

export function createAppAuth(collection: 'users') {
  async function getSession() {
    const token = (await cookies()).get(cookieName)?.value
    if (!token) return null
    const payload = await getPayloadClient()
    const headers = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: 'true' })
    const identity = await payload.auth({ headers })
    // Fall back to the local JWT strategy when payload.auth() resolves another collection.
    const { user } =
      identity.user?.collection === collection
        ? identity
        : await JWTAuthentication({ headers, payload })
    return user?.collection === collection ? { user, headers, payload } : null
  }

  return {
    async currentUser() {
      return (await getSession())?.user ?? null
    },
    async login(email: string, password: string, request: Request) {
      const payload = await getPayloadClient()
      const { token, user, exp } = await payload.login({
        collection,
        data: { email, password },
        overrideAccess: false,
        depth: 0,
      })
      if (!token || !user) return null
      const cookieStore = await cookies()
      cookieStore.set(cookieName, token, {
        ...cookieOptions(request),
        maxAge:
          typeof exp === 'number' ? Math.max(0, exp - Math.floor(Date.now() / 1000)) : 60 * 60,
      })
      return user
    },
    async logout(request: Request) {
      const session = await getSession()
      if (session) {
        const { payload, headers, user } = session
        const req = await createPayloadRequest({ payload, user, req: { headers } })
        await logoutOperation({ req, collection: payload.collections[collection] })
      }
      const cookieStore = await cookies()
      cookieStore.set(cookieName, '', { ...cookieOptions(request), maxAge: 0 })
    },
  }
}

export const appAuth = createAppAuth('users')
