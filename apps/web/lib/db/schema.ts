import { boolean, pgEnum, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const leadType = pgEnum('lead_type', ['employer_pilot', 'contact', 'partnership', 'candidate_interest'])

export const leads = pgTable('leads', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: leadType('type').notNull(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 254 }).notNull(),
  company: varchar('company', { length: 160 }).notNull(),
  organization: varchar('organization', { length: 160 }).notNull(),
  roleToHire: varchar('role_to_hire', { length: 160 }),
  partnershipType: varchar('partnership_type', { length: 80 }),
  message: text('message').notNull().default(''),
  consentToContact: boolean('consent_to_contact').notNull().default(false),
  consentAt: timestamp('consent_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
