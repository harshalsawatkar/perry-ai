import { z } from 'zod'
import { defineCollection, defineConfig } from 'v0-cms/config'

const projectSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  tag: z.string().min(1),
  aspect: z.enum(['16:9', '9:16']),
  category: z.enum(['Commercial & Celebrity', 'Branded Series & Cinema', 'Vertical Reels']),
  collection: z.enum(['commercial-celebrity', 'branded-series-cinema', 'celebrity-brand', 'motorsport', 'ai-studies', 'executive']),
  sourceType: z.enum(['mp4', 'youtube']),
  videoUrl: z.string().url().optional(),
  youtubeId: z.string().min(1).optional(),
  posterUrl: z.string().url().optional(),
})

const btsSchema = z.object({
  youtubeId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  tag: z.string().min(1),
})

export default defineConfig({
  collections: {
    catalog: defineCollection({
      label: 'Portfolio catalog',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        projects: z.array(projectSchema),
        pipeline: z.array(z.object({
          title: z.string().min(1),
          description: z.string().min(1),
          bts: btsSchema.optional(),
        })).optional(),
        rates: z.array(z.object({
          title: z.string().min(1),
          badge: z.string().min(1),
          price: z.string().min(1),
          details: z.array(z.string().min(1)),
          cta: z.string().min(1),
          engagementType: z.enum(['Full-Time Remote Role', 'Monthly Retainer', 'Single AI Ad Film', 'Agency Partnership']),
          featured: z.boolean().optional(),
        })).optional(),
        studioStack: z.array(z.string().min(1)).optional(),
      }),
    }),
  },
})
