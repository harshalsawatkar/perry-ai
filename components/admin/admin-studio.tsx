'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, ExternalLink, Lock, LogOut, RefreshCw, Save } from 'lucide-react'
import { normalizeCatalogForSave, type CmsCatalog, type CmsProject } from '@/lib/cms-schema'
import { ProjectsManager } from '@/components/admin/projects-manager'
import { PipelineManager } from '@/components/admin/pipeline-manager'
import { VideoSourceFields } from '@/components/admin/video-source-fields'

type TabKey = 'projects' | 'hero' | 'island' | 'pipeline'

type SessionInfo = {
  configured: boolean
  authenticated: boolean
  storageMode: 'github' | 'local' | 'unconfigured'
  repo: string
  branch: string
}

type SaveFeedback = {
  kind: 'success' | 'error'
  message: string
  commitUrl?: string
}

const DEFAULT_HERO: CmsProject = {
  id: 'hero-piaggio-2026-electrik-fx',
  order: 1,
  title: 'PIAGGIO 2026 Electrik FX Range',
  subtitle: 'EV Launch Film',
  tag: 'EV Launch Film',
  aspect: '16:9',
  category: 'Commercial & Celebrity',
  collection: 'commercial-celebrity',
  sourceType: 'mp4',
  videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/piaggio-2026-electrik-fx.mp4',
}

const DEFAULT_ISLAND: CmsProject = {
  id: 'island-ai-accurub-2026',
  order: 1,
  title: 'AI ACCURUB 2026',
  subtitle: 'Flagship AI Brand Film',
  tag: 'Flagship AI Film',
  aspect: '16:9',
  category: 'Commercial & Celebrity',
  collection: 'commercial-celebrity',
  sourceType: 'mp4',
  videoUrl: 'https://perry-media.stealthgrowthin.workers.dev/videos/AI%20ACCURUB%202026.mp4',
}

function FeaturedSlotEditor({
  heading,
  description,
  project,
  idPrefix,
  onChange,
}: {
  heading: string
  description: string
  project: CmsProject
  idPrefix: string
  onChange: (next: CmsProject) => void
}) {
  return (
    <div className="space-y-5 rounded-2xl border border-paper/12 bg-elevated/25 p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-paper">{heading}</h2>
        <p className="mt-1 font-mono text-[11px] text-paper/60">{description}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Title</span>
          <input
            value={project.title}
            onChange={(e) => onChange({ ...project, title: e.target.value })}
            className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Subtitle</span>
          <input
            value={project.subtitle}
            onChange={(e) => onChange({ ...project, subtitle: e.target.value })}
            className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Tag</span>
          <input
            value={project.tag}
            onChange={(e) => onChange({ ...project, tag: e.target.value })}
            className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
          />
        </label>
      </div>
      <VideoSourceFields
        idPrefix={idPrefix}
        value={{
          sourceType: project.sourceType,
          videoUrl: project.videoUrl,
          youtubeId: project.youtubeId,
          posterUrl: project.posterUrl,
        }}
        onChange={(src) => onChange({ ...project, ...src })}
      />
    </div>
  )
}

export function AdminStudio() {
  const [session, setSession] = useState<SessionInfo | null>(null)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [catalog, setCatalog] = useState<CmsCatalog | null>(null)
  const [sha, setSha] = useState<string | null>(null)
  const [tab, setTab] = useState<TabKey>('projects')
  const [dirty, setDirty] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<SaveFeedback | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/cms/catalog', { cache: 'no-store' })
      const json = (await res.json()) as { catalog?: CmsCatalog; sha?: string | null; error?: string }
      if (!res.ok || !json.catalog) {
        setFeedback({ kind: 'error', message: json.error ?? 'Failed to load catalog.' })
        return
      }
      setCatalog(json.catalog)
      setSha(json.sha ?? null)
      setDirty(false)
    } catch {
      setFeedback({ kind: 'error', message: 'Network error while loading catalog.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch('/api/cms/session', { cache: 'no-store' })
        const info = (await res.json()) as SessionInfo
        if (!active) return
        setSession(info)
        if (info.configured && info.authenticated) {
          await loadData()
        } else {
          setLoading(false)
        }
      } catch {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [loadData])

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    try {
      const res = await fetch('/api/cms/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) {
        setAuthError(json.error ?? 'Sign-in failed.')
        return
      }
      setPassword('')
      setSession((prev) => (prev ? { ...prev, authenticated: true } : prev))
      await loadData()
    } catch {
      setAuthError('Network error while signing in.')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/cms/session', { method: 'DELETE' }).catch(() => undefined)
    setSession((prev) => (prev ? { ...prev, authenticated: false } : prev))
    setCatalog(null)
    setDirty(false)
  }

  const handleSave = async () => {
    if (!catalog) return
    setSaving(true)
    setFeedback(null)
    try {
      const cleaned = normalizeCatalogForSave(catalog)
      const res = await fetch('/api/cms/catalog', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          catalog: cleaned,
          sha,
          message: `Update portfolio catalog (${cleaned.projects.length} videos)`,
        }),
      })
      const json = (await res.json()) as {
        mode?: string
        sha?: string | null
        commitUrl?: string
        error?: string
      }
      if (!res.ok) {
        setFeedback({ kind: 'error', message: json.error ?? 'Save failed.' })
        return
      }
      setSha(json.sha ?? null)
      setDirty(false)
      setFeedback({
        kind: 'success',
        message: json.mode === 'github'
          ? 'Committed to GitHub — Vercel is rebuilding your live portfolio.'
          : 'Saved to local .v0-cms/catalog/portfolio.md.',
        commitUrl: json.commitUrl,
      })
    } catch {
      setFeedback({ kind: 'error', message: 'Network error while saving.' })
    } finally {
      setSaving(false)
    }
  }

  const updateCatalog = (patch: Partial<CmsCatalog>) => {
    if (!catalog) return
    setCatalog({ ...catalog, ...patch })
    setDirty(true)
  }

  if (loading && !session) {
    return (
      <div className="admin-surface flex min-h-screen items-center justify-center bg-deep text-paper font-mono text-xs">
        Loading Perry AI CMS…
      </div>
    )
  }

  if (!session?.configured) {
    return (
      <main className="admin-surface min-h-screen bg-deep px-6 py-16 text-paper">
        <div className="mx-auto max-w-xl space-y-5 rounded-3xl border border-paper/15 bg-elevated/30 p-8">
          <Lock className="size-7 text-gold" />
          <h1 className="text-2xl font-bold">Perry AI CMS Setup Required</h1>
          <p className="text-sm text-paper/75 leading-relaxed">
            Set these environment variables in your <strong>Vercel Project Settings → Environment Variables</strong>, then redeploy:
          </p>
          <ul className="space-y-2 rounded-xl border border-paper/10 bg-deep/70 p-4 font-mono text-xs text-paper/85">
            <li><span className="text-gold">CMS_ADMIN_PASSWORD</span> — strong password (min 6 chars)</li>
            <li><span className="text-gold">CMS_SESSION_SECRET</span> — random 32+ char secret</li>
            <li><span className="text-gold">GITHUB_TOKEN</span> — fine-grained PAT with <code>Contents: Read & Write</code> on this repo</li>
            <li><span className="text-gold">GITHUB_REPO</span> — <code>harshalsawatkar/perry-ai</code> (optional default)</li>
            <li><span className="text-gold">GITHUB_BRANCH</span> — <code>main</code> (optional default)</li>
          </ul>
          <Link href="/" className="inline-flex items-center gap-1.5 font-mono text-xs text-gold hover:underline">
            <ArrowLeft className="size-3.5" /> Back to portfolio
          </Link>
        </div>
      </main>
    )
  }

  if (!session.authenticated) {
    return (
      <main className="admin-surface flex min-h-screen items-center justify-center bg-deep px-6 text-paper">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-5 rounded-3xl border border-paper/15 bg-elevated/30 p-8">
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">PERRY AI · CMS</p>
            <h1 className="text-2xl font-bold">Admin Sign In</h1>
          </div>
          <label className="block space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/65">Password</span>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-paper/15 bg-deep/80 px-3.5 py-2.5 text-sm text-paper focus:border-gold focus:outline-none"
            />
          </label>
          {authError && <p className="font-mono text-xs text-red-300">{authError}</p>}
          <button type="submit" className="w-full rounded-full bg-gold py-2.5 font-mono text-xs font-semibold text-ink hover:opacity-90">
            Unlock CMS
          </button>
          <Link href="/" className="inline-flex items-center gap-1.5 font-mono text-[11px] text-paper/60 hover:text-gold">
            <ArrowLeft className="size-3" /> Back to site
          </Link>
        </form>
      </main>
    )
  }

  return (
    <main className="admin-surface min-h-screen bg-deep pb-28 text-paper">
      <header className="sticky top-0 z-20 border-b border-paper/10 bg-deep/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="rounded-full border border-paper/15 p-2 text-paper/70 hover:border-gold hover:text-gold" aria-label="View live site">
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-gold">
                PERRY AI · VIDEO CMS ({session.storageMode === 'github' ? `${session.repo}@${session.branch}` : 'LOCAL'})
              </p>
              <h1 className="text-lg font-bold">Video &amp; Catalog Manager</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={loadData} className="inline-flex items-center gap-1.5 rounded-full border border-paper/15 px-3 py-1.5 font-mono text-[11px] text-paper/80 hover:border-gold">
              <RefreshCw className="size-3.5" /> Reload
            </button>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-full border border-paper/15 px-3 py-1.5 font-mono text-[11px] text-paper/80 hover:border-paper/45">
              <LogOut className="size-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap gap-2">
          {([
            ['projects', `Films & Reels (${catalog?.projects.length ?? 0})`],
            ['hero', 'Hero Video'],
            ['island', 'Island Reel'],
            ['pipeline', `Process BTS (${catalog?.pipeline?.length ?? 0})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition ${
                tab === key
                  ? 'border-gold bg-gold text-ink font-semibold'
                  : 'border-paper/15 bg-paper/5 text-paper/75 hover:border-paper/35'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading || !catalog ? (
          <div className="rounded-2xl border border-paper/10 p-10 text-center font-mono text-xs text-paper/60">
            Loading catalog…
          </div>
        ) : (
          <>
            {tab === 'projects' && (
              <ProjectsManager
                projects={catalog.projects}
                onChange={(projects) => updateCatalog({ projects })}
                onSetHero={(project) => {
                  updateCatalog({ heroVideo: { ...project, id: `hero-${project.id}`, order: 1 } })
                  setTab('hero')
                }}
                onSetIsland={(project) => {
                  updateCatalog({ islandReel: { ...project, id: `island-${project.id}`, order: 1 } })
                  setTab('island')
                }}
              />
            )}
            {tab === 'hero' && (
              <FeaturedSlotEditor
                heading="Hero Flagship Background Video"
                description="Full-bleed looping background shown first when visitors land on your site."
                project={catalog.heroVideo ?? DEFAULT_HERO}
                idPrefix="hero-video"
                onChange={(heroVideo) => updateCatalog({ heroVideo })}
              />
            )}
            {tab === 'island' && (
              <FeaturedSlotEditor
                heading="Dynamic Island Reel Video"
                description="Video preview and fullscreen playback triggered by the top floating REEL pill."
                project={catalog.islandReel ?? DEFAULT_ISLAND}
                idPrefix="island-reel"
                onChange={(islandReel) => updateCatalog({ islandReel })}
              />
            )}
            {tab === 'pipeline' && (
              <PipelineManager
                pipeline={catalog.pipeline ?? []}
                onChange={(pipeline) => updateCatalog({ pipeline })}
              />
            )}
          </>
        )}
      </div>

      <footer className="fixed right-0 bottom-0 left-0 z-30 border-t border-paper/12 bg-deep/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0 font-mono text-[11px]">
            {feedback ? (
              <span className={`inline-flex flex-wrap items-center gap-2 ${feedback.kind === 'success' ? 'text-emerald-300' : 'text-red-300'}`}>
                {feedback.kind === 'success' && <CheckCircle2 className="size-3.5 shrink-0" />}
                <span>{feedback.message}</span>
                {feedback.commitUrl && (
                  <a href={feedback.commitUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-gold underline">
                    View commit <ExternalLink className="size-3" />
                  </a>
                )}
              </span>
            ) : (
              <span className="text-paper/55">
                {dirty ? 'Unsaved changes — click Save & Publish to update your live site.' : 'All changes synced.'}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!dirty || saving || !catalog}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-mono text-xs font-semibold text-ink transition hover:opacity-90 disabled:opacity-40"
          >
            <Save className="size-3.5" /> {saving ? 'Publishing…' : 'Save & Publish'}
          </button>
        </div>
      </footer>
    </main>
  )
}
