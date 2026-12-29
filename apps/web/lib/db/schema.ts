export * from './auth-schema'
import { organization, user } from './auth-schema'
import { sql } from 'drizzle-orm'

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
  roleFamily: varchar('role_family', { length: 80 }),
  hiringVolume: varchar('hiring_volume', { length: 40 }),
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

export const candidate = pgTable('candidate', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [uniqueIndex('candidate_user_uidx').on(table.userId)])

export const candidateProfileVersion = pgTable('candidate_profile_version', {
  id: text('id').primaryKey(),
  candidateId: text('candidate_id').notNull().references(() => candidate.id, { onDelete: 'cascade' }),
  version: integer('version').notNull(),
  headline: varchar('headline', { length: 160 }).notNull().default(''),
  experience: jsonb('experience').notNull().default([]),
  education: jsonb('education').notNull().default([]),
  projects: jsonb('projects').notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('candidate_profile_version_uidx').on(table.candidateId, table.version)])

export const candidateSkill = pgTable('candidate_skill', {
  id: text('id').primaryKey(),
  candidateId: text('candidate_id').notNull().references(() => candidate.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 160 }).notNull(),
  evidenceStatus: text('evidence_status').notNull().default('SELF_REPORTED'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('candidate_skill_name_uidx').on(table.candidateId, table.name)])

export const evidence = pgTable('evidence', {
  id: text('id').primaryKey(),
  candidateSkillId: text('candidate_skill_id').notNull().references(() => candidateSkill.id, { onDelete: 'cascade' }),
  kind: varchar('kind', { length: 40 }).notNull(),
  description: text('description').notNull().default(''),
  storageKey: text('storage_key'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('evidence_skill_idx').on(table.candidateSkillId)])

export const consentRecord = pgTable('consent_record', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  stage: text('stage').notNull(),
  purpose: varchar('purpose', { length: 160 }).notNull(),
  noticeVersion: varchar('notice_version', { length: 40 }).notNull(),
  channel: varchar('channel', { length: 40 }).notNull(),
  organizationId: text('organization_id').references(() => organization.id, { onDelete: 'restrict' }),
  jobRequirementId: text('job_requirement_id').references(() => jobRequirement.id, { onDelete: 'restrict' }),
  grantedAt: timestamp('granted_at', { withTimezone: true }).notNull().defaultNow(),
  withdrawnAt: timestamp('withdrawn_at', { withTimezone: true }),
}, (table) => [index('consent_record_user_stage_idx').on(table.userId, table.stage)])

export const candidateDocument = pgTable('candidate_document', {
  id: text('id').primaryKey(),
  candidateId: text('candidate_id').notNull().references(() => candidate.id, { onDelete: 'cascade' }),
  storageKey: text('storage_key').notNull(),
  originalName: varchar('original_name', { length: 200 }).notNull(),
  mimeType: varchar('mime_type', { length: 120 }).notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('candidate_document_candidate_idx').on(table.candidateId, table.createdAt)])

export const dataRequestStatus = pgEnum('data_request_status', ['OPEN', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'])

export const dataRequest = pgTable('data_request', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  type: text('type').notNull(),
  details: varchar('details', { length: 2000 }).notNull(),
  status: dataRequestStatus('status').notNull().default('OPEN'),
  resolutionNote: varchar('resolution_note', { length: 1000 }).notNull().default(''),
  handledByUserId: text('handled_by_user_id').references(() => user.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  uniqueIndex('data_request_unfinished_uidx').on(table.userId, table.type).where(sql`${table.status} in ('OPEN', 'IN_PROGRESS')`),
  index('data_request_status_created_idx').on(table.status, table.createdAt),
])

export const cvParse = pgTable('cv_parse', {
  id: text('id').primaryKey(),
  documentId: text('document_id').notNull().references(() => candidateDocument.id, { onDelete: 'cascade' }),
  candidateId: text('candidate_id').notNull().references(() => candidate.id, { onDelete: 'cascade' }),
  status: text('status').$type<'PENDING' | 'DONE' | 'FAILED'>().notNull().default('PENDING'),
  parserVersion: varchar('parser_version', { length: 40 }).notNull(),
  result: jsonb('result'),
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [uniqueIndex('cv_parse_document_uidx').on(table.documentId)])

export const roleCandidate = pgTable('role_candidate', {
  id: text('id').primaryKey(),
  jobRequirementId: text('job_requirement_id').notNull().references(() => jobRequirement.id, { onDelete: 'cascade' }),
  candidateId: text('candidate_id').notNull().references(() => candidate.id, { onDelete: 'cascade' }),
  stage: text('stage').notNull().default('ADDED'),
  assignedReviewerUserId: text('assigned_reviewer_user_id').references(() => user.id, { onDelete: 'restrict' }),
  addedByUserId: text('added_by_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [uniqueIndex('role_candidate_uidx').on(table.jobRequirementId, table.candidateId)])

export const reviewerReview = pgTable('reviewer_review', {
  id: text('id').primaryKey(),
  roleCandidateId: text('role_candidate_id').notNull().references(() => roleCandidate.id, { onDelete: 'cascade' }),
  reviewerUserId: text('reviewer_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  rubricVersion: integer('rubric_version').notNull(),
  ratings: jsonb('ratings').$type<{ skill: string; rating: number; note: string }[]>().notNull(),
  summary: varchar('summary', { length: 2000 }).notNull(),
  matchSnapshot: jsonb('match_snapshot').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('reviewer_review_candidate_idx').on(table.roleCandidateId, table.createdAt)])

export const shortlist = pgTable('shortlist', {
  id: text('id').primaryKey(),
  jobRequirementId: text('job_requirement_id').notNull().references(() => jobRequirement.id, { onDelete: 'restrict' }),
  organizationId: text('organization_id').notNull().references(() => organization.id, { onDelete: 'restrict' }),
  status: text('status').notNull().default('DRAFT'),
  approvedByUserId: text('approved_by_user_id').references(() => user.id, { onDelete: 'restrict' }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('shortlist_role_uidx').on(table.jobRequirementId)])

export const shortlistItem = pgTable('shortlist_item', {
  id: text('id').primaryKey(),
  shortlistId: text('shortlist_id').notNull().references(() => shortlist.id, { onDelete: 'cascade' }),
  roleCandidateId: text('role_candidate_id').notNull().references(() => roleCandidate.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('shortlist_item_uidx').on(table.shortlistId, table.roleCandidateId)])

// Append-only: a new row per update keeps the history of an employer's feedback.
export const employerFeedback = pgTable('employer_feedback', {
  id: text('id').primaryKey(),
  shortlistItemId: text('shortlist_item_id').notNull().references(() => shortlistItem.id, { onDelete: 'cascade' }),
  organizationId: text('organization_id').notNull().references(() => organization.id, { onDelete: 'restrict' }),
  authorUserId: text('author_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  stage: text('stage').notNull(),
  comment: varchar('comment', { length: 1000 }).notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('employer_feedback_item_idx').on(table.shortlistItemId, table.createdAt)])

// Delivery log. The message text and address are not stored.
export const notification = pgTable('notification', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  template: text('template').notNull(),
  templateVersion: text('template_version').notNull(),
  // Lets an admin send a failed email again. Empty for rows written before this column existed.
  jobRequirementId: text('job_requirement_id').references(() => jobRequirement.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('PENDING'),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  sentAt: timestamp('sent_at', { withTimezone: true }),
}, (table) => [index('notification_status_idx').on(table.status, table.createdAt)])

// Manual billing record, one per role. No card or payment data.
export const pilotBilling = pgTable('pilot_billing', {
  id: text('id').primaryKey(),
  jobRequirementId: text('job_requirement_id').notNull().references(() => jobRequirement.id, { onDelete: 'restrict' }),
  organizationId: text('organization_id').notNull().references(() => organization.id, { onDelete: 'restrict' }),
  feeInr: integer('fee_inr').notNull(),
  invoiceReference: varchar('invoice_reference', { length: 80 }).notNull().default(''),
  status: text('status').notNull().default('NOT_INVOICED'),
  updatedByUserId: text('updated_by_user_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [uniqueIndex('pilot_billing_role_uidx').on(table.jobRequirementId)])
