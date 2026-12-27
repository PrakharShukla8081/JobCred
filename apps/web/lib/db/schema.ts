export * from './auth-schema'
import { organization, user } from './auth-schema'

import { boolean, jsonb, pgEnum, pgTable, text, timestamp, uuid, varchar, index, integer, uniqueIndex } from 'drizzle-orm/pg-core'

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

export const jobRequirementStatus = pgEnum('job_requirement_status', [
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'APPROVED',
  'PAUSED',
  'CLOSED',
])

export const roleRubricStatus = pgEnum('role_rubric_status', ['DRAFT', 'APPROVED', 'SUPERSEDED'])
export const roleRubricSource = pgEnum('role_rubric_source', ['AI_PROPOSED', 'MANUAL', 'REVIEWER_EDITED'])

export const jobRequirement = pgTable('job_requirement', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organization.id, { onDelete: 'restrict' }),
  createdByUserId: text('created_by_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  title: varchar('title', { length: 160 }).notNull(),
  roleFamily: varchar('role_family', { length: 160 }).notNull(),
  locationMode: varchar('location_mode', { length: 80 }),
  location: varchar('location', { length: 160 }),
  experienceMin: integer('experience_min'),
  experienceMax: integer('experience_max'),
  employmentType: varchar('employment_type', { length: 80 }),
  description: text('description').notNull().default(''),
  roleBrief: text('role_brief').notNull().default(''),
  mandatoryRequirements: jsonb('mandatory_requirements').notNull().default([]),
  notes: text('notes').notNull().default(''),
  status: jobRequirementStatus('status').notNull().default('DRAFT'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  index('job_requirement_organization_status_idx').on(table.organizationId, table.status),
  index('job_requirement_organization_created_idx').on(table.organizationId, table.createdAt),
  index('job_requirement_status_idx').on(table.status),
])

export const roleRubric = pgTable('role_rubric', {
  id: text('id').primaryKey(),
  jobRequirementId: text('job_requirement_id').notNull().references(() => jobRequirement.id, { onDelete: 'cascade' }),
  organizationId: text('organization_id').notNull().references(() => organization.id, { onDelete: 'restrict' }),
  version: integer('version').notNull(),
  status: roleRubricStatus('status').notNull().default('DRAFT'),
  skills: jsonb('skills').notNull().default([]),
  source: roleRubricSource('source').notNull(),
  aiModel: varchar('ai_model', { length: 160 }),
  promptVersion: varchar('prompt_version', { length: 80 }),
  inputHash: varchar('input_hash', { length: 128 }),
  createdByUserId: text('created_by_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  approvedByUserId: text('approved_by_user_id').references(() => user.id, { onDelete: 'restrict' }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  uniqueIndex('role_rubric_job_requirement_version_uidx').on(table.jobRequirementId, table.version),
  index('role_rubric_organization_job_requirement_idx').on(table.organizationId, table.jobRequirementId),
  index('role_rubric_status_idx').on(table.status),
])
