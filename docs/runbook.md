# Operations runbook (7.4)

Draft. Retention periods, legal notices and the hosting setup are still open.
Never paste a database URL, key or password into a chat or commit it.

## 1. What has to be backed up

| Data | Where | Note |
| --- | --- | --- |
| Database (includes migration history) | PostgreSQL (Neon) | Contains personal data |
| CV files | Private S3-compatible bucket (`CV_STORAGE_*`); local `apps/web/.storage` in development | Turn on versioning or a separate backup for the bucket. A database backup does not include CVs |
| Secrets (`BETTER_AUTH_SECRET`, `DATABASE_URL`, `RESEND_API_KEY`, `CV_STORAGE_SECRET_ACCESS_KEY`) | Hosting settings | Keep a copy in a password manager |

## 2. Backup

1. Neon point-in-time restore: check the history window in the Neon console and set it for the production project.
   The default is short and depends on the plan.
2. Also keep an independent dump, daily and before every production migration:

```sh
pg_dump -Fc --no-owner -f jobcred-$(date +%F).dump "$DATABASE_URL"
```

Store dumps encrypted, outside the repository, with limited access. Delete them after the agreed retention period.

## 3. Restore

Restore into a **new, empty** database first. Never restore on top of production.

```sh
pg_restore --no-owner --exit-on-error -d "$RESTORE_DATABASE_URL" jobcred-YYYY-MM-DD.dump
```

Then check:

- Row counts of `user`, `audit_event`, `leads` match what you expect.
- The three `audit_event_*_guard` triggers exist.
- Deletion requests completed **after** the backup was taken are applied again (section 5).
  Keep the list of completed deletions outside the database, because a restore rolls it back too.
- Only then point the app at the restored database.

Run this drill before launch and every 3 months, and record the date and how long it took (proposed frequency).

## 4. Monitoring

- Daily: `psql "$DATABASE_URL" -f docs/ops/health-checks.sql`
- Weekly: `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/ops/cleanup-expired.sql`
- Server logs, search for: `Unable to store lead submission`, `[JobCred notification] could not be processed`,
  `Lead rate limit could not be checked`, and any 5xx response.

- Uptime: point a monitor at `/api/health`. It answers 200 when the app can reach a migrated database, 503 otherwise.
- Failed candidate and employer emails: `/admin/notifications`, button "Send again".

Not built yet: error tracking and alerts.

## 5. Deletion request

1. Confirm the request comes from the account owner (`/admin/requests`), and set it to In progress.
2. Take a backup.
3. Test database first, then production, run by the person responsible for it:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v email=CANDIDATE -v admin_email=ADMIN -f docs/ops/anonymise-candidate.sql
```

4. Delete the CV files the script printed. In the bucket they are stored as `cv/<file name>`.
5. Mark the request Completed with a note, and add the user id and date to the list kept outside the database.

What it does: removes the profile, skills, CV records, pipeline entries, reviews, shortlist items,
employer feedback, sign-in data and leads with that email; renames the user row; keeps consent records,
data requests (text removed) and audit events. Approved shortlists lose that candidate.

Not covered: backups (they expire with their retention), email already sent, the email provider's logs,
server logs, and reports an employer already saved or printed. The script handles candidate accounts only.

## 6. Retention (client and lawyer must decide)

| Data | Period |
| --- | --- |
| Inactive candidate account and CV | to decide |
| Leads | to decide |
| Audit events (append-only) | to decide |
| Backup dumps | to decide |

## 7. Incident (suspected leak or takeover)

1. Contain: revoke the affected sessions (`DELETE FROM session WHERE user_id = ...`), rotate leaked secrets, or take the app offline.
   Changing `BETTER_AUTH_SECRET` signs people out or breaks existing links.
2. Keep evidence: take a database dump and save server logs before cleaning up.
3. Find what was accessed from `audit_event` (actions such as `CV_DOWNLOADED`, `CANDIDATE_VIEWED`, `REPORT_EXPORTED`).
4. Tell the client at once. A lawyer decides who must be notified and by when (DPDP).

## 8. Staff two-step sign-in (MFA)

- Turn on: each ADMIN and REVIEWER sets up at `/account/security` first, then set `REQUIRE_STAFF_MFA=true` and restart.
- Lost authenticator: use a backup code, then set up again. With no codes left, confirm the person through another channel and run:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v email=STAFF -v admin_email=ADMIN -f docs/ops/reset-mfa.sql
```

- Changing `BETTER_AUTH_SECRET` makes stored authenticator secrets unreadable; reset MFA for every staff account.

## 9. Release checklist

- Backup taken, and `docs/db-migrations.md` read.
- Migrate the database **before** the new code goes live: the new code needs the new tables, and the old code keeps working with them.
- `pnpm lint`, `typecheck`, `test`, `build` pass.
- Migration applied to a test database first.
- After release: sign in, one admin page, one candidate page, then the health checks.
