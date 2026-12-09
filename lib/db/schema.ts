import { pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const pilotRequests = pgTable('pilot_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  workEmail: varchar('work_email', { length: 254 }).notNull(),
  company: varchar('company', { length: 160 }).notNull(),
  roleToHire: varchar('role_to_hire', { length: 160 }).notNull(),
  message: text('message').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
