import { NextResponse } from 'next/server'
import { z } from 'zod'
import { isAdminConfigured, isAuthenticated, requireSameOrigin } from '@/lib/cms-auth'
import { catalogSchema, normalizeCatalogForSave } from '@/lib/cms-schema'
import { loadCatalog, saveCatalog } from '@/lib/cms-storage'

export const dynamic = 'force-dynamic'

const saveRequestSchema = z.object({
  catalog: catalogSchema,
  sha: z.string().nullable(),
  message: z.string().min(1).max(160).optional(),
})

export async function GET() {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: 'CMS_ADMIN_PASSWORD is not configured.' }, { status: 503 })
  }
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  try {
    const result = await loadCatalog()
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load catalog.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!requireSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 })
  }
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: 'CMS_ADMIN_PASSWORD is not configured.' }, { status: 503 })
  }
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  let candidate: unknown = rawBody
  if (rawBody && typeof rawBody === 'object' && 'catalog' in rawBody) {
    const bodyObj = rawBody as { catalog: Record<string, unknown>; sha?: unknown; message?: unknown }
    if (bodyObj.catalog && typeof bodyObj.catalog === 'object' && Array.isArray(bodyObj.catalog.projects)) {
      try {
        const cleaned = normalizeCatalogForSave(bodyObj.catalog as Parameters<typeof normalizeCatalogForSave>[0])
        candidate = { ...bodyObj, catalog: cleaned }
      } catch {
        candidate = rawBody
      }
    }
  }
  const parsed = saveRequestSchema.safeParse(candidate)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    const issuePath = firstIssue?.path.join('.') || 'catalog'
    return NextResponse.json(
      { error: `Validation error at "${issuePath}": ${firstIssue?.message ?? 'Invalid input'}` },
      { status: 400 },
    )
  }
  try {
    const result = await saveCatalog(
      parsed.data.catalog,
      parsed.data.sha,
      parsed.data.message,
    )
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save catalog.'
    const status = message.startsWith('CONFLICT:') ? 409 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
