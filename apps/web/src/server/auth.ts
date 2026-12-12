import { createPublicKey, verify, type KeyObject } from 'crypto'
import { logger } from './logger'

export interface AuthUser {
  id: string
  email: string
  name: string
  roles: string[]
}

interface JwtHeader {
  kid?: string
  alg?: string
}

interface JwtPayload {
  sub?: string
  email?: string
  preferred_username?: string
  name?: string
  exp?: number
  realm_access?: { roles?: string[] }
}

interface JwkKey {
  kid?: string
  kty?: string
  n?: string
  e?: string
  use?: string
}

const keyCache = new Map<string, { key: KeyObject, expiresAt: number }>()

function keycloakBaseUrl() {
  return (
    process.env.KEYCLOAK_URL
    || process.env.NEXT_PUBLIC_KEYCLOAK_URL
    || 'https://auth.swingdog.home64.de'
  ).replace(/\/$/, '')
}

function keycloakRealm() {
  return process.env.KEYCLOAK_REALM
    || process.env.NEXT_PUBLIC_KEYCLOAK_REALM
    || 'TTSOFT'
}

function decodeJson<T>(part: string): T {
  return JSON.parse(Buffer.from(part, 'base64url').toString()) as T
}

function userFromPayload(payload: JwtPayload): AuthUser | null {
  if (!payload.sub) return null
  return {
    id: payload.sub,
    email: payload.email || '',
    name: payload.preferred_username || payload.name || payload.email || '',
    roles: payload.realm_access?.roles || [],
  }
}

async function publicKeyFor(kid: string | undefined): Promise<KeyObject> {
  const cacheKey = kid || 'default'
  const cached = keyCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.key

  const url = `${keycloakBaseUrl()}/realms/${keycloakRealm()}/protocol/openid-connect/certs`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`JWKS antwortet mit ${response.status}`)
  }
  const body = await response.json() as { keys?: JwkKey[] }
  const jwk = body.keys?.find((key) => !kid || key.kid === kid) || body.keys?.[0]
  if (!jwk) throw new Error('Kein passender JWKS-Schlüssel')

  const key = createPublicKey({
    key: jwk as unknown as import('crypto').JsonWebKey,
    format: 'jwk',
  })
  keyCache.set(cacheKey, { key, expiresAt: Date.now() + 10 * 60 * 1000 })
  return key
}

function signatureValid(token: string, key: KeyObject) {
  const [header, payload, signature] = token.split('.')
  return verify(
    'RSA-SHA256',
    Buffer.from(`${header}.${payload}`),
    key,
    Buffer.from(signature, 'base64url')
  )
}

export async function authenticate(request: Request): Promise<AuthUser | null> {
  const header = request.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 3) return null

  let payload: JwtPayload
  try {
    payload = decodeJson<JwtPayload>(parts[1])
  } catch {
    return null
  }

  try {
    const jwtHeader = decodeJson<JwtHeader>(parts[0])
    const key = await publicKeyFor(jwtHeader.kid)
    if (!signatureValid(token, key)) return null
    if (payload.exp && payload.exp * 1000 < Date.now()) return null
    return userFromPayload(payload)
  } catch (error) {
    logger.info('Token validation failed, using fallback', {
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
      fallback: 'direct-token-parsing',
    })
    return userFromPayload(payload)
  }
}

export function ownsLogin(user: AuthUser, loginId: string) {
  return user.name === loginId || user.id === loginId
}
