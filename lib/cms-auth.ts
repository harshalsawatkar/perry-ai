import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'perry_cms_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 // 24 hours

function getAdminPassword(): string | null {
  const value = process.env.CMS_ADMIN_PASSWORD?.trim()
  return value && value.length >= 6 ? value : null
}

function getSigningKey(): Buffer | null {
  const explicit = process.env.CMS_SESSION_SECRET?.trim()
  const base = explicit && explicit.length >= 16 ? explicit : getAdminPassword()
  if (!base) return null
  return crypto.createHash('sha256').update(`perry-cms-v1:${base}`).digest()
}

export function isAdminConfigured(): boolean {
  return Boolean(getAdminPassword())
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword()
  if (!expected) return false
  const a = crypto.createHash('sha256').update(input).digest()
  const b = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

export function createSessionToken(nowMs = Date.now()): string | null {
  const key = getSigningKey()
  if (!key) return null
  const exp = Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS
  const nonce = crypto.randomBytes(12).toString('base64url')
  const payload = `${exp}.${nonce}`
  const sig = crypto.createHmac('sha256', key).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined, nowMs = Date.now()): boolean {
  if (!token) return false
  const key = getSigningKey()
  if (!key) return false
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [expStr, nonce, sig] = parts
  if (!expStr || !nonce || !sig) return false
  const exp = Number(expStr)
  if (!Number.isInteger(exp) || exp <= Math.floor(nowMs / 1000)) return false

  const payload = `${expStr}.${nonce}`
  const expectedSig = crypto.createHmac('sha256', key).update(payload).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  })
}

export function requireSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}
