'use client'

import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  CDN_VIDEO_PREFIX,
  FILM_COLLECTIONS,
  REEL_COLLECTIONS,
  renumberProjects,
  slugifyId,
  type CmsProject,
} from '@/lib/cms-schema'
import { VideoSourceFields } from '@/components/admin/video-source-fields'

type FilterKey = 'all' | '16:9' | '9:16' | CmsProject['collection']

type ProjectsManagerProps = {
  projects: CmsProject[]
  onChange: (next: CmsProject[]) => void
  onSetHero: (project: CmsProject) => void
  onSetIsland: (project: CmsProject) => void
}

const FILTER_OPTIONS: ReadonlyArray<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: '16:9', label: '16:9 Films' },
  { key: '9:16', label: '9:16 Reels' },
  { key: 'commercial-celebrity', label: 'Commercial' },
  { key: 'branded-series-cinema', label: 'Cinema' },
  { key: 'celebrity-brand', label: 'Celeb Reels' },
  { key: 'motorsport', label: 'Motorsport' },
  { key: 'ai-studies', label: 'AI Studies' },
  { key: 'executive', label: 'Executive' },
]

function makeBlankProject(nextOrder: number): CmsProject {
  return {
    id: '',
    order: nextOrder,
    title: '',
    subtitle: 'AI Brand Film',
    tag: 'AI Film',
    aspect: '16:9',
    category: 'Commercial & Celebrity',
    collection: 'commercial-celebrity',
    sourceType: 'mp4',
    videoUrl: CDN_VIDEO_PREFIX,
  }
}

function moveItem(list: CmsProject[], fromIndex: number, toIndex: number): CmsProject[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= list.length) return list
  const copy = [...list]
  const [moved] = copy.splice(fromIndex, 1)
  if (!moved) return list
  copy.splice(toIndex, 0, moved)
  return renumberProjects(copy)
}

export function ProjectsManager({
  projects,
  onChange,
  onSetHero,
  onSetIsland,
}: ProjectsManagerProps) {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState<CmsProject | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const indexedProjects = useMemo(
    () => projects.map((project, index) => ({ project, index })),
    [projects],
  )

  const visible = useMemo(() => {
    if (filter === 'all') return indexedProjects
    if (filter === '16:9' || filter === '9:16') {
      return indexedProjects.filter(({ project }) => project.aspect === filter)
    }
    return indexedProjects.filter(({ project }) => project.collection === filter)
  }, [indexedProjects, filter])

  const openAdd = () => {
    setEditingIndex(-1)
    setDraft(makeBlankProject(projects.length + 1))
    setFormError(null)
  }

  const openEdit = (index: number) => {
    const target = projects[index]
    if (!target) return
    setEditingIndex(index)
    setDraft({ ...target })
    setFormError(null)
  }

  const closeEditor = () => {
    setEditingIndex(null)
    setDraft(null)
    setFormError(null)
  }

  const applyDraft = () => {
    if (!draft) return
    const title = draft.title.trim()
    const id = slugifyId(draft.id || title)
    if (!title || !id) {
      setFormError('Title and ID are required.')
      return
    }
    if (draft.sourceType === 'mp4' && !draft.videoUrl?.trim()) {
      setFormError('Paste a direct CDN MP4 URL.')
      return
    }
    if (draft.sourceType === 'youtube' && !draft.youtubeId?.trim()) {
      setFormError('Paste a valid YouTube URL or 11-character ID.')
      return
    }
    const clean: CmsProject = {
      ...draft,
      id,
      title,
      subtitle: draft.subtitle.trim() || 'Featured Film',
      tag: draft.tag.trim() || 'Featured',
      videoUrl: draft.sourceType === 'mp4' ? draft.videoUrl?.trim() : undefined,
      youtubeId: draft.sourceType === 'youtube' ? draft.youtubeId?.trim() : undefined,
      posterUrl: draft.posterUrl?.trim() || undefined,
    }
    const duplicate = projects.some((p, i) => p.id === id && i !== editingIndex)
    if (duplicate) {
      setFormError(`ID "${id}" already exists. Pick a unique slug.`)
      return
    }
    if (editingIndex === -1) {
      onChange(renumberProjects([...projects, clean]))
    } else if (editingIndex !== null) {
      const next = [...projects]
      next[editingIndex] = clean
      onChange(renumberProjects(next))
    }
    closeEditor()
  }

  const handleOrderJump = (index: number, rawValue: string) => {
    const target = Number.parseInt(rawValue, 10)
    if (!Number.isFinite(target)) return
    const clamped = Math.max(1, Math.min(projects.length, target)) - 1
    onChange(moveItem(projects, index, clamped))
  }

  const collectionChoices = draft?.aspect === '9:16' ? REEL_COLLECTIONS : FILM_COLLECTIONS

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition ${
                filter === opt.key
                  ? 'border-gold bg-gold text-ink font-semibold'
                  : 'border-paper/15 bg-paper/5 text-paper/70 hover:border-paper/35'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 font-mono text-[11px] font-semibold text-ink transition hover:opacity-90"
        >
          <Plus className="size-3.5" /> Add Video
        </button>
      </div>

      {draft && (
        <div className="rounded-2xl border border-gold/40 bg-elevated/45 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-gold">
              {editingIndex === -1 ? 'Add New Video' : `Editing #${editingIndex !== null ? editingIndex + 1 : ''} — ${draft.title}`}
            </h3>
            <button type="button" onClick={closeEditor} className="text-paper/60 hover:text-paper" aria-label="Close editor">
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Title</span>
              <input
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value
                  setDraft({ ...draft, title, id: editingIndex === -1 ? slugifyId(title) : draft.id })
                }}
                placeholder="My New Film"
                className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Slug ID</span>
              <input
                value={draft.id}
                onChange={(e) => setDraft({ ...draft, id: slugifyId(e.target.value) })}
                placeholder="my-new-film"
                className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 font-mono text-xs text-paper focus:border-gold focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Subtitle</span>
              <input
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Tag</span>
              <input
                value={draft.tag}
                onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Aspect Ratio</span>
              <select
                value={draft.aspect}
                onChange={(e) => {
                  const aspect = e.target.value as CmsProject['aspect']
                  setDraft({
                    ...draft,
                    aspect,
                    category: aspect === '9:16' ? 'Vertical Reels' : 'Commercial & Celebrity',
                    collection: aspect === '9:16' ? 'celebrity-brand' : 'commercial-celebrity',
                  })
                }}
                className="w-full rounded-xl border border-paper/15 bg-deep px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
              >
                <option value="16:9">16:9 Widescreen</option>
                <option value="9:16">9:16 Vertical Reel</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Collection</span>
              <select
                value={draft.collection}
                onChange={(e) => {
                  const collection = e.target.value as CmsProject['collection']
                  const category: CmsProject['category'] =
                    draft.aspect === '9:16'
                      ? 'Vertical Reels'
                      : collection === 'branded-series-cinema'
                        ? 'Branded Series & Cinema'
                        : 'Commercial & Celebrity'
                  setDraft({ ...draft, collection, category })
                }}
                className="w-full rounded-xl border border-paper/15 bg-deep px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
              >
                {collectionChoices.map((choice) => (
                  <option key={choice.value} value={choice.value}>{choice.label}</option>
                ))}
              </select>
            </label>
          </div>

          <VideoSourceFields
            idPrefix="project-draft"
            value={{
              sourceType: draft.sourceType,
              videoUrl: draft.videoUrl,
              youtubeId: draft.youtubeId,
              posterUrl: draft.posterUrl,
            }}
            onChange={(src) => setDraft({ ...draft, ...src })}
          />

          {formError && <p className="font-mono text-xs text-red-300">{formError}</p>}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button type="button" onClick={closeEditor} className="rounded-full border border-paper/20 px-4 py-2 font-mono text-[11px] text-paper/80 hover:border-paper/45">
              Cancel
            </button>
            <button type="button" onClick={applyDraft} className="rounded-full bg-gold px-5 py-2 font-mono text-[11px] font-semibold text-ink hover:opacity-90">
              {editingIndex === -1 ? 'Add to List' : 'Apply Changes'}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {visible.map(({ project, index }) => (
          <div
            key={`${project.id}-${index}`}
            className="flex flex-col gap-3 rounded-2xl border border-paper/12 bg-elevated/25 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <input
                type="number"
                min={1}
                max={projects.length}
                aria-label={`Order for ${project.title}`}
                value={index + 1}
                onChange={(e) => handleOrderJump(index, e.target.value)}
                className="w-12 shrink-0 rounded-lg border border-paper/15 bg-deep/80 px-1.5 py-1.5 text-center font-mono text-xs text-gold focus:border-gold focus:outline-none"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="truncate text-sm text-paper">{project.title}</strong>
                  <span className="rounded-full border border-paper/15 px-2 py-0.5 font-mono text-[9px] uppercase text-paper/65">
                    {project.aspect}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${
                    project.sourceType === 'mp4'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                      : 'bg-red-500/15 text-red-200 border border-red-400/25'
                  }`}>
                    {project.sourceType === 'mp4' ? 'CDN MP4' : 'YouTube'}
                  </span>
                </div>
                <p className="truncate font-mono text-[10px] text-paper/50">
                  {project.collection} · {project.tag} · {project.sourceType === 'mp4' ? project.videoUrl : `yt:${project.youtubeId}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => onChange(moveItem(projects, index, 0))} disabled={index === 0} aria-label="Move to top" className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30">
                <ChevronsUp className="size-3.5" />
              </button>
              <button type="button" onClick={() => onChange(moveItem(projects, index, index - 1))} disabled={index === 0} aria-label="Move up" className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30">
                <ArrowUp className="size-3.5" />
              </button>
              <button type="button" onClick={() => onChange(moveItem(projects, index, index + 1))} disabled={index === projects.length - 1} aria-label="Move down" className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30">
                <ArrowDown className="size-3.5" />
              </button>
              <button type="button" onClick={() => onChange(moveItem(projects, index, projects.length - 1))} disabled={index === projects.length - 1} aria-label="Move to bottom" className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30">
                <ChevronsDown className="size-3.5" />
              </button>
              {project.aspect === '16:9' && (
                <>
                  <button type="button" onClick={() => onSetHero(project)} title="Use as Hero background video" className="inline-flex items-center gap-1 rounded-lg border border-paper/15 px-2 py-1 font-mono text-[9px] uppercase text-paper/75 hover:border-gold hover:text-gold">
                    <Sparkles className="size-3" /> Hero
                  </button>
                  <button type="button" onClick={() => onSetIsland(project)} title="Use as Dynamic Island REEL video" className="rounded-lg border border-paper/15 px-2 py-1 font-mono text-[9px] uppercase text-paper/75 hover:border-gold hover:text-gold">
                    Island
                  </button>
                </>
              )}
              <button type="button" onClick={() => openEdit(index)} aria-label={`Edit ${project.title}`} className="rounded-lg border border-paper/15 p-1.5 text-paper/80 hover:border-gold hover:text-gold">
                <Pencil className="size-3.5" />
              </button>
              <button type="button" onClick={() => onChange(renumberProjects(projects.filter((_, i) => i !== index)))} aria-label={`Delete ${project.title}`} className="rounded-lg border border-paper/15 p-1.5 text-red-300/80 hover:border-red-400 hover:text-red-200">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
