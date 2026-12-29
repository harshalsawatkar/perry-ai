import { defineCollection, defineConfig } from 'v0-cms/config'
import { catalogSchema } from './lib/cms-schema'

export default defineConfig({
  collections: {
    catalog: defineCollection({
      label: 'Portfolio catalog',
      body: false,
      titleField: 'title',
      schema: catalogSchema,
    }),
  },
})
