import { z } from 'zod'

export const CDN_VIDEO_PREFIX = 'https://perry-media.stealthgrowthin.workers.dev/videos/'

export const aspectSchema = z.enum(['16:9', '9:16'])
export const sourceTypeSchema = z.enum(['mp4', 'youtube'])
export const categorySchema = z.enum([
  'Commercial & Celebrity',
  'Branded Series & Cinema',
  'Vertical Reels',
])
export const collectionSchema = z.enum([
  'commercial-celebrity',
  'branded-series-cinema',
  'celebrity-brand',
  'motorsport',
  'ai-studies',
  'executive',
])
export const engagementTypeSchema = z.enum([
  'Full-Time Remote Role',
  'Monthly Retainer',
  'Single AI Ad Film',
  'Agency Partnership',
])

const optionalUrl = z.string().url().optional()

const optionalText = z.string().min(1).optional()

export const projectSchema = z
  .object({
    id: z.string().min(1).meta({ title: 'Project ID (slug)' }),
    order: z.number().int().positive().meta({ title: 'Display Order' }),
    title: z.string().min(1).meta({ title: 'Title' }),
    subtitle: z.string().min(1).meta({ title: 'Subtitle' }),
    tag: z.string().min(1).meta({ title: 'Tag' }),
    aspect: aspectSchema.meta({ title: 'Aspect Ratio' }),
    category: categorySchema.meta({ title: 'Category' }),
    collection: collectionSchema.meta({ title: 'Collection' }),
    sourceType: sourceTypeSchema.meta({ title: 'Video Source' }),
    videoUrl: optionalUrl.meta({
      title: 'CDN Video URL (MP4)',
      description: `Paste direct CDN MP4 URL (e.g. ${CDN_VIDEO_PREFIX}my-film.mp4)`,
    }),
    youtubeId: optionalText.meta({
      title: 'YouTube Video ID',
      description: '11-character YouTube ID (only used when sourceType is youtube)',
    }),
    posterUrl: optionalUrl.meta({
      title: 'Poster Image URL (optional)',
      description: 'Optional still thumbnail URL shown before playback starts',
    }),
  })
  .superRefine((item, ctx) => {
    if (item.sourceType === 'mp4' && !item.videoUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['videoUrl'],
        message: 'A direct CDN videoUrl is required when sourceType is "mp4".',
      })
    }
    if (item.sourceType === 'youtube' && !item.youtubeId) {
      ctx.addIssue({
        code: 'custom',
        path: ['youtubeId'],
        message: 'A youtubeId is required when sourceType is "youtube".',
      })
    }
  })

export const btsSchema = z
  .object({
    sourceType: sourceTypeSchema.default('youtube').meta({ title: 'Video Source' }),
    videoUrl: optionalUrl.meta({
      title: 'CDN Video URL (MP4)',
      description: `Direct CDN MP4 URL (e.g. ${CDN_VIDEO_PREFIX}bts-clip.mp4)`,
    }),
    youtubeId: optionalText.meta({
      title: 'YouTube Video ID',
      description: '11-character YouTube ID when sourceType is youtube',
    }),
    posterUrl: optionalUrl.meta({
      title: 'Poster Image URL (optional)',
    }),
    title: z.string().min(1).meta({ title: 'BTS Film Title' }),
    subtitle: z.string().min(1).meta({ title: 'Subtitle' }),
    tag: z.string().min(1).meta({ title: 'Tag' }),
  })
  .superRefine((item, ctx) => {
    if (item.sourceType === 'mp4' && !item.videoUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['videoUrl'],
        message: 'A direct CDN videoUrl is required when BTS sourceType is "mp4".',
      })
    }
    if (item.sourceType === 'youtube' && !item.youtubeId) {
      ctx.addIssue({
        code: 'custom',
        path: ['youtubeId'],
        message: 'A youtubeId is required when BTS sourceType is "youtube".',
      })
    }
  })

export const pipelineStepSchema = z.object({
  title: z.string().min(1).meta({ title: 'Step Title' }),
  description: z.string().min(1).meta({ title: 'Description' }),
  bts: btsSchema.optional().meta({ title: 'Behind-the-Scenes Video' }),
})

export const rateSchema = z.object({
  title: z.string().min(1),
  badge: z.string().min(1),
  price: z.string().min(1),
  details: z.array(z.string().min(1)),
  cta: z.string().min(1),
  engagementType: engagementTypeSchema,
  featured: z.boolean().optional(),
})

export const catalogSchema = z.object({
  title: z.string().min(1),
  heroVideo: projectSchema.optional().meta({
    title: 'Hero Flagship Background Video',
    description: 'Controls the full-bleed looping Hero video (CDN MP4 or YouTube)',
  }),
  islandReel: projectSchema.optional().meta({
    title: 'Dynamic Island Reel Video',
    description: 'Controls the top floating REEL pill video (CDN MP4 or YouTube)',
  }),
  projects: z.array(projectSchema).meta({
    title: 'Portfolio Videos (Films & Reels)',
    description: 'All 16:9 widescreen films and 9:16 vertical reels. Sorted by order ascending.',
  }),
  pipeline: z.array(pipelineStepSchema).optional(),
  rates: z.array(rateSchema).optional(),
  studioStack: z.array(z.string().min(1)).optional(),
})

export type CmsProject = z.infer<typeof projectSchema>
export type CmsBts = z.infer<typeof btsSchema>
export type CmsPipelineStep = z.infer<typeof pipelineStepSchema>
export type CmsRate = z.infer<typeof rateSchema>
export type CmsCatalog = z.infer<typeof catalogSchema>

export const FILM_COLLECTIONS: ReadonlyArray<{ value: CmsProject['collection']; label: string }> = [
  { value: 'commercial-celebrity', label: 'Commercial & Celebrity' },
  { value: 'branded-series-cinema', label: 'Branded Series & Cinema' },
]

export const REEL_COLLECTIONS: ReadonlyArray<{ value: CmsProject['collection']; label: string }> = [
  { value: 'celebrity-brand', label: 'Celebrity & Brand' },
  { value: 'motorsport', label: 'Motorsport & Royal Enfield' },
  { value: 'ai-studies', label: 'AI Studies' },
  { value: 'executive', label: 'Executive' },
]

export function extractYouTubeId(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace(/^\/+/, '').split('/')[0] ?? ''
      return id.slice(0, 11)
    }
    const vParam = url.searchParams.get('v')
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam
    const match = url.pathname.match(/\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)
    if (match?.[1]) return match[1]
  } catch {
    // Plain ID or partial string; return trimmed so Zod validation handles it cleanly.
  }
  return trimmed
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
}

export function sortProjectsByOrder<T extends { order: number }>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => a.order - b.order)
}

export function normalizeCatalogForSave(catalog: CmsCatalog): CmsCatalog {
  const cleanProject = (project: CmsProject): CmsProject => ({
    ...project,
    videoUrl: project.sourceType === 'mp4' ? project.videoUrl?.trim() || undefined : undefined,
    youtubeId: project.sourceType === 'youtube' ? project.youtubeId?.trim() || undefined : undefined,
    posterUrl: project.posterUrl?.trim() || undefined,
  })
  return {
    ...catalog,
    heroVideo: catalog.heroVideo ? cleanProject(catalog.heroVideo) : undefined,
    islandReel: catalog.islandReel ? cleanProject(catalog.islandReel) : undefined,
    projects: catalog.projects.map((p, idx) => ({ ...cleanProject(p), order: idx + 1 })),
    pipeline: catalog.pipeline?.map((step) => ({
      ...step,
      bts: step.bts
        ? {
            ...step.bts,
            videoUrl: step.bts.sourceType === 'mp4' ? step.bts.videoUrl?.trim() || undefined : undefined,
            youtubeId: step.bts.sourceType === 'youtube' ? step.bts.youtubeId?.trim() || undefined : undefined,
            posterUrl: step.bts.posterUrl?.trim() || undefined,
          }
        : undefined,
    })),
  }
}

export function renumberProjects<T extends { order: number }>(projects: readonly T[]): T[] {
  return projects.map((project, index) => ({ ...project, order: index + 1 }))
}
