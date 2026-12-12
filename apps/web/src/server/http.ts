import { NextResponse } from 'next/server'
import { authenticate, type AuthUser } from './auth'

const windowMs = 15 * 60 * 1000
const maxRequests = 100
const hits = new Map<string, { count: number, resetAt: number }>()

function clientAddress(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'local'
}

export function rateLimit(request: Request): NextResponse | null {
  const key = clientAddress(request)
  const now = Date.now()
  const current = hits.get(key)
  if (!current || current.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs })
    return null
  }
  current.count += 1
  if (current.count > maxRequests) {
    return NextResponse.json(
      { success: false, error: 'Zu viele Anfragen von dieser IP, bitte versuchen Sie es später erneut.' },
      { status: 429 }
    )
  }
  return null
}

export async function requireUser(request: Request): Promise<AuthUser | NextResponse> {
  const limited = rateLimit(request)
  if (limited) return limited

  const user = await authenticate(request)
  if (!user) {
    const hasToken = (request.headers.get('authorization') || '').startsWith('Bearer ')
    return NextResponse.json(
      {
        success: false,
        error: hasToken ? 'Ungültiger oder abgelaufener Token' : 'Zugriffstoken fehlt',
      },
      { status: 401 }
    )
  }
  return user
}

export function isResponse(value: AuthUser | NextResponse): value is NextResponse {
  return value instanceof NextResponse
}
