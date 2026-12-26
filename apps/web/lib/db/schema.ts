export * from './auth-schema'
import { organization, user } from './auth-schema'

import { boolean, jsonb, pgEnum, pgTable, text, timestamp, uuid, varchar, index } from 'drizzle-orm/pg-core'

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

export const auditEvent = pgTable('audit_event', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').references(() => organization.id, { onDelete: 'restrict' }),
  actorUserId: text('actor_user_id').references(() => user.id, { onDelete: 'restrict' }),
  actorRole: text('actor_role'),
  organizationRole: text('organization_role'),
  action: varchar('action', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 100 }).notNull(),
  entityId: text('entity_id'),
  subjectUserId: text('subject_user_id').references(() => user.id, { onDelete: 'restrict' }),
  result: text('result').notNull(),
  metadata: jsonb('metadata').notNull().default({}),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('audit_event_organization_id_created_at_idx').on(table.organizationId, table.createdAt),
  index('audit_event_actor_user_id_idx').on(table.actorUserId),
  index('audit_event_entity_idx').on(table.entityType, table.entityId),
  index('audit_event_subject_user_id_created_at_idx').on(table.subjectUserId, table.createdAt),
  index('audit_event_action_created_at_idx').on(table.action, table.createdAt),
  index('audit_event_created_at_idx').on(table.createdAt),
])
