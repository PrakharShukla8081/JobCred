import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig } from 'v0-cms/config'

export default defineConfig({
  collections: {
    resources: defineCollection({
      label: 'Resources',
      schema: defaultSchema.extend({
        category: z.enum([
          'Hiring insights',
          'Career guides',
          'Skill development',
          'Industry updates',
        ]),
      }),
    }),
  },
})
