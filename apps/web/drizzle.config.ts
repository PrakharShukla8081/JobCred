import { defineConfig } from 'drizzle-kit'

const databaseUrl = process.env.DATABASE_URL?.trim()

if (process.argv.includes('push') && !databaseUrl) {
  throw new Error('DATABASE_URL must be set before running db:push.')
}

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl ?? '',
  },
})
