import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  clearSessionCookie,
  createSessionToken,
  isAdminConfigured,
  isAuthenticated,
  requireSameOrigin,
  setSessionCookie,
  verifyPassword,
} from '@/lib/cms-auth'
import { getStorageMode } from '@/lib/cms-storage'

export const dynamic = 'force-dynamic'

const loginBodySchema = z.object({
  password: z.string().min(1),
})

export async function GET() {
  const configured = isAdminConfigured()
  const storageMode = getStorageMode()
  const authenticated = configured ? await isAuthenticated() : false
  return NextResponse.json({
    configured,
    authenticated,
    storageMode,
    repo: process.env.GITHUB_REPO?.trim() || 'harshalsawatkar/perry-ai',
    branch: process.env.GITHUB_BRANCH?.trim() || 'main',
  })
}

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 })
  }
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: 'CMS_ADMIN_PASSWORD is not configured (minimum 6 characters).' },
      { status: 503 },
    )
  }
  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const parsed = loginBodySchema.safeParse(rawBody)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Password is required.' }, { status: 400 })
  }
  if (!verifyPassword(parsed.data.password)) {
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 })
  }
  const token = createSessionToken()
  if (!token) {
    return NextResponse.json({ error: 'Could not create session.' }, { status: 500 })
  }
  const response = NextResponse.json({ ok: true })
  setSessionCookie(response, token)
  return response
}

export async function DELETE(request: Request) {
  if (!requireSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 })
  }
  const response = NextResponse.json({ ok: true })
  clearSessionCookie(response)
  return response
}
