# Phase 1 Data Model

This document describes the Phase 1 database entities for authentication, organizations, memberships, invitations, and audit events. It does not provide schema or migration code.

## Scope and conventions

- Database code for Phase 1 is implemented in `apps/web/server/` and database access is server-side only.
- Primary keys are Better Auth IDs where applicable and UUIDs or Better Auth-compatible text IDs for custom tables.
- Timestamp columns use PostgreSQL `TIMESTAMPTZ`.
- Memberships are not soft-deleted: removal deletes the `member` row and creates an audit event.
- Organization and user deletion behavior is explicit and must never be inferred from a missing membership.
- Business authorization must use a central role guard. Global roles are limited to `ADMIN`, `REVIEWER`, `EMPLOYER`, and `CANDIDATE` from `packages/shared`; Better Auth organization roles are `owner`, `admin`, and `member`.
- Every employer-owned or employer-visible record should carry `organizationId` directly or have a required relation to a record that carries it.
- Audit data is append-only and enforced in PostgreSQL, not only by application conventions.

## User roles

A user's Phase 1 role is:

- `ADMIN`: platform administration and basic administrative operations.
- `REVIEWER`: human evidence review and shortlist quality review.
- `EMPLOYER`: access only to data belonging to the employer's organization.
- `CANDIDATE`: candidate profile, consent, corrections, and deletion operations.

A person may need candidate functionality without being an employer member. Organization membership should therefore be separate from the global application role. The initial model should not infer an organization's role from email domain or lead-form data.

## Better Auth tables

JobCred will use Better Auth with the PostgreSQL/Drizzle adapter and the organization plugin. The following table names and columns match the Better Auth Drizzle schema, using its singular names: `user`, `session`, `account`, `verification`, `organization`, `member`, and `invitation`. Column names are Better Auth's camelCase Drizzle names.

The global JobCred role lives only in the `user.role` extension column. Better Auth organization roles are separate and are limited to `owner`, `admin`, and `member`. Public signup is server-configured to assign only `EMPLOYER` or `CANDIDATE`; public signup and public API fields can never assign `ADMIN` or `REVIEWER`. Platform role changes must be performed by server-side admin operations and audited.

### Core Better Auth tables

#### `user`

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Better Auth user identifier. |
| `name` | `VARCHAR(120)` | Not null | Display name. |
| `email` | `VARCHAR(254)` | Unique, not null | Login email, stored in normalized lowercase form. |
| `emailVerified` | `BOOLEAN` | Not null, default `false` | Whether the auth provider has verified the email. |
| `image` | `TEXT` | Nullable | Optional profile image URL. |
| `role` | Enum `jobcred_role` | Not null | Global JobCred role: `ADMIN`, `REVIEWER`, `EMPLOYER`, or `CANDIDATE`. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Account creation time. |
| `updatedAt` | `TIMESTAMPTZ` | Not null, default now | Last account update time. |

**Indexes**

- Unique index on `email`.
- Index on `role`.

**Relations**

- One user to many sessions.
- One user to many accounts.
- One user to many organization memberships.
- One user to many invitations as inviter.
- One user to many audit events as actor or subject.

**Foreign keys**

- This table has no parent foreign key in the core model.
- Every referencing table must define the behaviors listed in [Foreign-key delete behavior](#foreign-key-delete-behavior).

#### `session`

Required by Better Auth's session authentication.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Session identifier. |
| `expiresAt` | `TIMESTAMPTZ` | Not null | Session expiration. |
| `token` | `TEXT` | Unique, not null | Session token. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Session creation time. |
| `updatedAt` | `TIMESTAMPTZ` | Not null, default now | Session update time. |
| `ipAddress` | `VARCHAR(45)` | Nullable | Optional network address. |
| `userAgent` | `TEXT` | Nullable | Optional client user-agent. |
| `userId` | `TEXT` | Not null, foreign key to `user.id` | Authenticated user. |
| `activeOrganizationId` | `TEXT` | Nullable, foreign key to `organization.id` | Optional active organization for organization-aware sessions. |

**Indexes**

- Unique index on `token`.
- Index on `userId`.
- Index on `expiresAt`.
- Composite index on `(activeOrganizationId, userId)`.

**Relations**

- Many sessions belong to one user.
- A session may reference one active organization.

**Foreign keys**

- `session.userId` → `user.id`: `ON DELETE CASCADE`.
- `session.activeOrganizationId` → `organization.id`: `ON DELETE SET NULL`.

#### `account`

Required by Better Auth for credentials and authentication providers.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Account record identifier. |
| `accountId` | `TEXT` | Not null | Provider or credential account identifier. |
| `providerId` | `TEXT` | Not null | Better Auth provider identifier. |
| `userId` | `TEXT` | Not null, foreign key to `user.id` | Owning user. |
| `accessToken` | `TEXT` | Nullable | Provider access token, if used. |
| `refreshToken` | `TEXT` | Nullable | Provider refresh token, if used. |
| `idToken` | `TEXT` | Nullable | Provider ID token, if used. |
| `accessTokenExpiresAt` | `TIMESTAMPTZ` | Nullable | Access-token expiration. |
| `refreshTokenExpiresAt` | `TIMESTAMPTZ` | Nullable | Refresh-token expiration. |
| `scope` | `TEXT` | Nullable | Provider scopes. |
| `password` | `TEXT` | Nullable | Better Auth credential password hash; never store plaintext passwords. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Account creation time. |
| `updatedAt` | `TIMESTAMPTZ` | Not null, default now | Account update time. |

**Indexes**

- Unique composite index on `(providerId, accountId)`.
- Index on `userId`.

**Relations**

- Many account/provider records belong to one user.

**Foreign keys**

- `account.userId` → `user.id`: `ON DELETE CASCADE`.

#### `verification`

Required by Better Auth for verification codes and time-limited operations.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Verification identifier. |
| `identifier` | `VARCHAR(254)` | Not null | Email address or other verification identifier. |
| `value` | `TEXT` | Not null | Hashed or secure verification value. |
| `expiresAt` | `TIMESTAMPTZ` | Not null | Verification expiration. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Creation time. |
| `updatedAt` | `TIMESTAMPTZ` | Not null, default now | Update time. |

**Indexes**

- Composite index on `(identifier, expiresAt)`.
- Index on `expiresAt` for cleanup.

**Relations**

- No direct foreign-key relation in the Better Auth verification table.

**Foreign keys**

- None.

### Two-factor (step 7.5)

`user.twoFactorEnabled` (boolean, default false) and table `twoFactor` (`id`, `userId` cascade, encrypted `secret` and `backupCodes`, `verified`, `failedVerificationCount`, `lockedUntil`), used by the Better Auth two-factor plugin.

## Phase 1 organization tables

### `organization`

An organization is the tenant boundary for employer data and is represented by Better Auth's organization table.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Better Auth organization identifier. |
| `name` | `VARCHAR(160)` | Not null | Organization display name. |
| `slug` | `VARCHAR(160)` | Unique, not null | URL-safe organization identifier. |
| `logo` | `TEXT` | Nullable | Optional organization logo URL. |
| `metadata` | `TEXT` | Nullable | Better Auth organization metadata string. Non-secret JobCred metadata must be restricted or serialized by application code. |
| `status` | Enum `organization_status` | Not null, default `PENDING_APPROVAL` | JobCred employer approval lifecycle: `PENDING_APPROVAL`, `ACTIVE`, or `SUSPENDED`. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Creation time. |

**Indexes**

- Unique index on `slug`.
- Index on `status`.

**Relations**

- One organization to many members.
- One organization to many invitations.
- One organization to many employer-owned role briefs and shortlists.
- One organization to many audit events.
- One organization to many active session references.

**Foreign keys**

- No parent foreign key is required by Better Auth's organization table.
- Only admins may create organizations; the application server must set `status` and write the `ORGANIZATION_CREATED` audit event.
- The admin who creates an organization must not be its member. The server writes the organization and the `owner` invitation directly, so no temporary creator row exists. Better Auth keeps its default creator role (`owner`), and its organization HTTP endpoints are closed (`server/auth-routes.ts`).
- `session.activeOrganizationId` uses `ON DELETE SET NULL`.
- Organization deletion is not a normal Phase 1 operation. If it becomes required, dependent memberships and invitations must be removed explicitly and employer data must remain retained or deleted according to policy.

### `member`

This table is the Better Auth organization-plugin membership table. It has no membership status or soft-delete fields.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Membership identifier. |
| `organizationId` | `TEXT` | Not null, foreign key to `organization.id` | Organization tenant. |
| `userId` | `TEXT` | Not null, foreign key to `user.id` | Member account. |
| `role` | `TEXT` | Not null | Better Auth organization role: `owner`, `admin`, or `member`. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Membership creation time. |

**Indexes**

- Unique composite index on `(organizationId, userId)`.
- Index on `userId`.
- Index on `organizationId`.
- Index on `role`.

**Relations**

- Many memberships belong to one organization.
- Many memberships belong to one user.

**Foreign keys**

- `member.organizationId` → `organization.id`: `ON DELETE CASCADE`.
- `member.userId` → `user.id`: `ON DELETE CASCADE`.

Removal deletes the membership row. The server must write a `MEMBERSHIP_REMOVED` audit event before or after deletion in the same database transaction. There is no `membership_status`, `deleted_at`, or invitation foreign key on this Better Auth table.

### `invitation`

This table is Better Auth's organization-plugin invitation table. JobCred uses Better Auth's invitation flow and does not add a custom invitation token or `token_hash` column.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Invitation identifier. |
| `organizationId` | `TEXT` | Not null, foreign key to `organization.id` | Target organization. |
| `email` | `VARCHAR(254)` | Not null | Invited person's normalized email address. |
| `role` | `TEXT` | Not null | Better Auth organization role to grant: `owner`, `admin`, or `member`. |
| `status` | `TEXT` | Not null | Better Auth invitation status, normally `pending`, `accepted`, `rejected`, or `canceled`. |
| `expiresAt` | `TIMESTAMPTZ` | Not null | Invitation expiration. Propose 48 hours. |
| `inviterId` | `TEXT` | Not null, foreign key to `user.id` | Member or admin who sent the invitation. |

**Indexes**

- Composite index on `(organizationId, status)`.
- Composite index on `(email, status)`.
- Index on `expiresAt`.
- Index on `inviterId`.

**Relations**

- Many invitations belong to one organization.
- Many invitations are created by one inviter user.
- An accepted invitation creates or updates one Better Auth `member` row according to Better Auth's organization plugin.

**Foreign keys**

- `invitation.organizationId` → `organization.id`: `ON DELETE CASCADE`.
- `invitation.inviterId` → `user.id`: `ON DELETE CASCADE`.

Invitation acceptance must require a verified email that exactly matches the normalized invitation email. Better Auth's email-verification state must be checked server-side. An account with no verified matching email cannot accept the invitation. Email matching alone, role choice, or a valid invitation link is insufficient. Any invitation token and secrets remain managed by Better Auth and must not be duplicated in custom JobCred fields.

## Organization scoping rules

Employer data must never be queried with only a user identifier or global role. Every employer request must establish:

1. The authenticated user.
2. The active or requested `organizationId`.
3. An active `member` row linking the user to that organization.
4. A Better Auth organization role of `owner`, `admin`, or `member` where the route's policy permits it.
5. The required access rule for the resource being read or changed.

Only admins can create organizations. Employer organization creation is not available through public signup or ordinary employer routes. Organization status changes are limited to admins and must write an audit event.

For employer-visible resources, each query must include `organizationId = currentOrganizationId` in the query predicate, join, or central authorization guard.

ADMIN and REVIEWER users use a separate platform access path that does not require an organization member row. An ADMIN or REVIEWER request must pass its global `user.role` check and may access assigned or platform-administration resources without being added to an organization's members table. Employer organization scoping still applies to any employer-data view.

- `CANDIDATE` may access candidate-owned profile and consent records, subject to candidate identity checks.
- `EMPLOYER` may access only the active organization's shortlist records and organization data.
- `REVIEWER` may access assigned or eligible review work through the platform access path, with audit and role checks.
- `ADMIN` may perform platform administration through the platform access path, without a membership requirement.
- No employer role may search or browse candidate records outside a reviewed, consented shortlist flow.

A cross-organization request must be denied before listing, filtering, counting, exporting, or returning data. Error responses should not disclose whether the target organization or entity exists.

## `audit_event`

Audit events record security-sensitive, privacy-sensitive, and business decisions. This is a custom JobCred table and should not rely on Better Auth session data alone.

| Column | PostgreSQL type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `TEXT` | Primary key, not null | Stable audit-event identifier. |
| `organizationId` | `TEXT` | Nullable, foreign key to `organization.id` | Organization scope, when the event belongs to one. |
| `actorUserId` | `TEXT` | Nullable, foreign key to `user.id` | User who performed the action; nullable for system or anonymous actions. |
| `actorRole` | Enum `jobcred_role` | Nullable | Global role used to authorize the action. |
| `organizationRole` | `TEXT` | Nullable | Better Auth role used for an organization-scoped action: `owner`, `admin`, or `member`. |
| `action` | `VARCHAR(100)` | Not null | Stable machine-readable event name. |
| `entityType` | `VARCHAR(100)` | Not null | Type of entity changed or accessed. |
| `entityId` | `TEXT` | Nullable | Identifier of the affected entity. |
| `subjectUserId` | `TEXT` | Nullable, foreign key to `user.id` | Candidate or account affected by the event, when applicable. |
| `result` | Enum `audit_result` | Not null | `SUCCESS`, `DENIED`, or `SYSTEM_ERROR`. |
| `metadata` | `JSONB` | Not null, default `{}` | Sanitized event-specific context; no secrets or unnecessary personal data. |
| `ipAddress` | `VARCHAR(45)` | Nullable | Optional source address. |
| `userAgent` | `TEXT` | Nullable | Optional client user-agent. |
| `createdAt` | `TIMESTAMPTZ` | Not null, default now | Append-only event timestamp. |

Required or expected `action` values include:

- `USER_CREATED`
- `USER_ROLE_CHANGED`
- `USER_DELETED`
- `ORGANIZATION_CREATED`
- `ORGANIZATION_STATUS_CHANGED`
- `INVITATION_SENT`
- `INVITATION_ACCEPTED`
- `MEMBERSHIP_ROLE_CHANGED`
- `MEMBERSHIP_REMOVED`
- `CONSENT_PROCESSING_GRANTED`
- `CONSENT_PROCESSING_REVOKED`
- `CONSENT_SHARING_GRANTED`
- `CONSENT_SHARING_REVOKED`
- `EVIDENCE_STATUS_CHANGED`
- `REVIEW_COMPLETED`
- `SHORTLIST_SENT`
- `DATA_REQUESTED`
- `DATA_CORRECTED`
- `DATA_DELETED`

**Indexes**

- Index on `organizationId`.
- Index on `actorUserId`.
- Composite index on `(organizationId, createdAt DESC)`.
- Composite index on `(entityType, entityId)`.
- Composite index on `(subjectUserId, createdAt DESC)`.
- Composite index on `(action, createdAt DESC)`.
- Index on `createdAt` for retention and investigation.

**Relations**

- An organization-scoped event belongs to zero or one organization.
- An event may belong to zero or one actor user.
- An event may belong to zero or one subject user.

**Foreign keys**

- `audit_event.organizationId` → `organization.id`: `ON DELETE RESTRICT`.
- `audit_event.actorUserId` → `user.id`: `ON DELETE RESTRICT`.
- `audit_event.subjectUserId` → `user.id`: `ON DELETE RESTRICT`.

**Append-only enforcement**

- The database must define a trigger that raises an exception for `UPDATE` or `DELETE` on `audit_event`.
- Database privileges must prevent application roles from issuing `UPDATE` or `DELETE` statements against `audit_event`.
- Inserts may be performed only by the application database role or a dedicated audit role; secret, password, and unnecessary personal fields must be excluded from `metadata`.
- Retention or legal-deletion jobs may not physically delete rows unless separately approved and performed outside normal application access with a documented privileged procedure.

## User deletion

Deleting a user is a server-side privacy operation performed by `apps/web/server` for now. It must be blocked by policy if it conflicts with a required data-retention period or in-progress legal process.

The deletion operation must:

1. Write a `USER_DELETED` audit event in the same database transaction.
2. Revoke and delete all Better Auth sessions for the user.
3. Delete or disable credential and provider accounts so password and provider sign-in cannot succeed.
4. Set `name` to `Deleted User`, set `email` to a stable anonymized address or a reserved deleted-user identifier, set `emailVerified` to `false`, and set `image` to `NULL`.
5. Preserve the immutable user ID only where another record or audit rule requires a stable subject reference.
6. Anonymize or delete candidate personal fields under the separate candidate profile policy without removing audit evidence that must be retained.
7. Remove organization memberships and reject future organization access.

Public sign-in, password reset, verification, session refresh, and provider sign-in must be blocked for the deleted user. The anonymized email must not remain a usable login identity and must not be reused for a new account.

## Foreign-key delete behavior

Every documented foreign key uses one of these behaviors:

| Foreign key | ON DELETE behavior | Purpose |
| --- | --- | --- |
| `session.userId` → `user.id` | `CASCADE` | Remove all sessions when the account is deleted. |
| `session.activeOrganizationId` → `organization.id` | `SET NULL` | Keep a session record without a deleted active organization. |
| `account.userId` → `user.id` | `CASCADE` | Remove provider credentials with the account. |
| `member.organizationId` → `organization.id` | `CASCADE` | Remove memberships with their organization. |
| `member.userId` → `user.id` | `CASCADE` | Remove memberships with the user. |
| `invitation.organizationId` → `organization.id` | `CASCADE` | Remove invitations with their organization. |
| `invitation.inviterId` → `user.id` | `CASCADE` | Remove invitations if the inviter account is deleted. |
| `audit_event.organizationId` → `organization.id` | `RESTRICT` | An audit event prevents deletion of its organization. |
| `audit_event.actorUserId` → `user.id` | `RESTRICT` | An audit event prevents deletion of its actor. |
| `audit_event.subjectUserId` → `user.id` | `RESTRICT` | An audit event prevents deletion of its subject. |

Candidate-profile, role-brief, consent, engagement, review, shortlist, and future tables must use an equivalent documented matrix. Employer-owned records must normally use `ON DELETE CASCADE` for tenant deletion only if legal retention permits it; otherwise use restricted deletion or anonymization plus audit evidence.

## Database ownership and server location

- Database code for Phase 1 lives in `apps/web/server/`.
- Public routes and lead-form handlers must not directly implement new authentication or organization data access.
- Database access remains separate from route handlers and UI components.
- Server modules must enforce central role checks, organization membership checks, verified-email invitation checks, and audit writes.

## Better Auth organization plugin integration

The Better Auth organization plugin owns `organization`, `member`, and `invitation` behavior. JobCred must not create duplicate organization-membership or invitation concepts.

- Core Better Auth tables: `user`, `session`, `account`, and `verification`.
- Organization plugin tables: `organization`, `member`, and `invitation`.
- Session active organization support: `session.activeOrganizationId`.
- Invitation expiry: proposed 48 hours.
- Invitation acceptance: require the authenticated account email to be verified and normalized to exactly match `invitation.email`.
- Invitation secrets/tokens: remain managed by Better Auth; no custom `token_hash` column or duplicate secret storage.
- Organization role values: `owner`, `admin`, and `member` only.
- Global JobCred role values: `ADMIN`, `REVIEWER`, `EMPLOYER`, and `CANDIDATE` only.
- Public signup must not accept a global role or organization role that grants elevated privileges.

## Open questions

- Should users be allowed to belong to multiple employer organizations, or will employers be assigned to one active organization?
- What candidate/organization relation is used outside direct organization membership?
- Should organization slugs be public, or should route and organization lookup require internal IDs?
- How should email changes and identity reuse be handled after account anonymization?
- How long should audit events be retained, and must audit data support export or legal hold?
- What additional personal fields exist for candidates and how are they anonymized or deleted?
- Which data-retention period may legally block immediate user deletion?
- Is 48 hours acceptable for every invitation type, or must selected admin organizations use different expiry periods?
- What organization status transition rules apply after `PENDING_APPROVAL`, `ACTIVE`, and `SUSPENDED`?

## Assumptions

- Better Auth will use the organization plugin and PostgreSQL Drizzle adapter.
- PostgreSQL text IDs from Better Auth are used for auth and organization-plugin tables unless the pinned adapter requires a framework-specific form.
- Custom JobCred tables use Better Auth-compatible text IDs for easy foreign-key integration.
- Better Auth handles invitation secrets, status transitions, and email verification records.
- Only admins create organizations.
- `ADMIN` and `REVIEWER` are global users and do not need organization membership for platform access.
- Password credentials are handled by Better Auth; Google login is not in Phase 1.
- The proposed invitation expiry is 48 hours.
- Resumes and candidate profile data are outside this table set and will be modeled later.
- Role briefs and shortlist records carry `organizationId` and are not modeled in this document.
- Database code lives in `apps/web/server/` for Phase 1.

## Better Auth generated-schema comparison

- Better Auth `1.7.30` is pinned. It was published on 2026-12-07, more than 14 days before this task.
- Generated table names match: `user`, `session`, `account`, `verification`, `organization`, `member`, and `invitation`.
- Generated Better Auth columns use camelCase in Drizzle and snake_case in PostgreSQL, while the document names the Drizzle properties.
- The CLI generated text primary and foreign-key IDs, matching the Better Auth-compatible ID decision.
- Better Auth core timestamps are PostgreSQL `timestamp` (without time zone) in the generated SQL. JobCred's custom `audit_event.createdAt` is `TIMESTAMPTZ`.
- The CLI generated `invitation.role` as nullable; the JobCred schema changes it to not null because an invitation must define an organization role.
- The CLI did not add a foreign key or relation from `session.activeOrganizationId` to `organization.id`; the JobCred schema adds `ON DELETE SET NULL`.
- The CLI did not generate the unique `(organizationId, userId)` member constraint; the JobCred schema adds it.
- The CLI generated fewer indexes than the initial document in some areas. The migration keeps generated indexes and adds JobCred audit indexes plus the unique member index.
- The regenerated Drizzle migration uses `TIMESTAMPTZ` for every Better Auth and custom timestamp column.
