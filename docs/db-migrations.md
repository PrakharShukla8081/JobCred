# Database migration baseline

This procedure applies migrations safely to a database that was previously created with `drizzle-kit push`, including databases that already contain the `leads` table and lead data.

## Rules

- Never run `db:push:prod` or `drizzle-kit push` against production.
- The only migration deployment command is `pnpm db:migrate`.
- Never put `DATABASE_URL` in source control or print it in logs.
- Run and verify the procedure against a throwaway database before production.
- `0000_lush_mephisto.sql` and `0001_lovely_mantis.sql` must not be replayed in an existing pushed database.
- Existing `leads` rows must remain intact.

## 1. Record the production schema baseline

Before migration, create a database backup and export the migration history if it exists:

1. Back up the database using the hosting provider or a supervised database snapshot.
2. Confirm the current database contains the `leads` table and the expected lead columns.
3. Count existing `leads` rows and record the count.
4. Confirm the existing database does not already contain the generated Better Auth `user`, `session`, `account`, `verification`, `organization`, `member`, or `invitation` tables.

Do not run SQL or migration commands until the backup is confirmed.

## 2. Mark 0000 and 0001 as already applied

Drizzle migration state is stored in the `__drizzle_migrations` table. Existing pushed databases do not normally have this table. Baseline only the old migration tags that the database already contains.

With `DATABASE_URL` pointing at the database to prepare, from the repo root:

```sh
pnpm db:baseline
pnpm db:baseline --apply
```

The first command only checks and prints the host, the database name and the lead count. The second writes the history entries for:

- `0000_lush_mephisto`
- `0001_lovely_mantis` (skipped when the `candidate_interest` lead type is missing, so that it runs normally)

It stops without changing anything if the `leads` table differs, if newer tables exist, or if a history already exists.

Do not execute either SQL file. The baseline entry must represent that the schema created by those files already exists. If the database was created by a different push sequence or has missing lead columns, stop and reconcile manually before continuing.

A baseline must not drop or recreate `leads`, `pilot_requests`, or lead rows. `0000` contains a lead migration branch and must be treated only as already applied.

## 3. Add only new migrations

After baseline entries exist, apply migrations starting with `0002...` and `0003...`:

```sh
pnpm db:migrate
```

This command runs only the migration list recorded in Drizzle metadata. It must not run `db:push`.

For a release, verify the migration plan and backup before applying it. If the database cannot establish migration state safely, stop rather than using push.

## 4. Verify preserving leads

After migration, verify:

- `leads` still exists.
- The pre-migration lead count is unchanged.
- Lead enum values and lead insert behavior remain compatible.
- Better Auth and audit tables exist.
- Audit triggers exist.
- No old migration SQL was replayed.

Example verification checks are operational checks, not a substitute for provider-backed backup and migration-state review.

## 5. Rollback policy

- Migration rollback is not automatic.
- Restore from the confirmed backup if 0002 or 0003 creates an unsafe state.
- Do not delete or truncate `leads` during rollback.
- Do not disable or remove the append-only audit trigger unless an approved migration procedure replaces it.

## 6. Local test database

A local test database must be empty and disposable. Confirm there are no user tables or migration history before applying all migrations. Do not set `DATABASE_URL` to a production or shared database.
