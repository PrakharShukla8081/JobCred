# JobCred handoff

Last update: 27 December 2026, after phase 7.2. This file is the current status. Where it differs from the older PDF sections or `CLAUDE.md`, ask the user; for build status, this file wins.

## START HERE: naye Claude ya AI ke liye

User is file ke saath latest code zip dega. Coding aap karoge. User se Hinglish mein baat karo.

1. Code padho aur pehle `pnpm install`, `lint`, `typecheck`, `test`, `build` chalao. Is file par bharosa karne se pehle code se verify karo.
2. "Agla step" se chhota step chuno aur 2-3 line mein plan batao.
3. `CLAUDE.md`, `AGENTS.md`, `apps/web/AGENTS.md` follow karo. Next.js code se pehle `apps/web/node_modules/next/dist/docs/` padho. Sirf maanga hua badlo; code comments English mein.
4. Sirf badli aur nayi files ki zip do, repo root ke paths ke saath (`jobcred-phaseX.zip`). `node_modules`, `.next`, `.env` kabhi nahi.
5. Terminal commands do: `unzip -o ~/Downloads/<zip> -d .`, `pnpm install`, lint, typecheck, test, build, zarurat ho to `pnpm db:migrate` (sirf test database), git commit, push.
6. Browser test steps do. Jo test nahi hua use saaf likho.
7. **Har step ke saath ye file update karke zip mein daalo.**

Kabhi nahi:
- Production database par kuch mat chalwao; `db:push` use mat karo.
- Secret, token ya database URL chat mein mat maango.
- Hard rules mat todo.

## Product aur hard rules

JobCred: AI-assisted, human-reviewed tech talent platform (India; pehle backend aur DevOps/cloud). Job portal, staffing agency ya background verification company nahi. Employer paisa deta hai, candidate ke liye launch par free.

Flow: employer role -> rubric approve -> consent wale candidates -> rule-based matching -> reviewer -> shortlist approval -> employer report -> feedback.

- Employer candidates search ya browse nahi karta. Sirf apni organization ki approved aur consented shortlist dekhta hai.
- Do consent: processing se pehle, aur har role/employer ke saath naam/contact share karne se pehle.
- Koi auto-reject nahi. Percentage score nahi, sirf Strong / Partial / Insufficient evidence.
- Matching input mein naam, gender, photo, DOB, age, address nahi.
- CV private. Dev mein sirf dummy data. "Verified" tabhi likho jab sach mein check hua ho.

Stack: pnpm monorepo, Next.js 16.4.6 (`apps/web`), TypeScript, Drizzle, PostgreSQL (Neon), Better Auth 1.7.30, Zod, `packages/shared`. Server logic `apps/web/server/` mein (`apps/api` abhi nahi bana).

## Setup

- `apps/web/.env.example` ko `.env.local` mein copy karo: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`. Production email ke liye `RESEND_API_KEY`, `EMAIL_FROM`.
- `pnpm db:migrate`, phir `pnpm dev:web`. Dev mein email links terminal mein print hote hain.
- Admin: `pnpm auth:promote-admin <verified-email>` (ye script sirf localhost database par chalti hai).
- Roles: ADMIN, REVIEWER, EMPLOYER, CANDIDATE. REVIEWER dene ka koi screen ya script nahi hai.

## Phase status

| Phase | Kya | Status |
| --- | --- | --- |
| 0 | Audit, Vitest, data model doc | Done; client conflicts open |
| 1 | Auth, roles, organizations, audit, admin shell | Code complete |
| 2 | Role intake, ops queue, mock AI rubric, approval | Code complete |
| 3 | Candidate profile, consent, CV, parsing, data requests | Code complete |
| 4 | Workspace, filters, matching, reviewer, evidence status | Code complete |
| 5 | Assessment | Ruka hai: client scope confirm kare (skip nahi) |
| 6 | 6.1 se 6.4 | Code complete; browser test baaki |
| 7 | Reporting, billing, hardening, launch | 7.1 done; 7.2 code likha, run nahi hua; 7.3-7.4 baaki |

## Progress log

| Step | Kya bana | Migration |
| --- | --- | --- |
| Pehle | Marketing website, lead forms | 0000-0001 |
| 0.1-0.4 | Audit, Vitest, `docs/data-model.md` | - |
| 1.1-1.7 | Schema, Better Auth, auth pages, role guard, invitations, audit, admin shell | 0002-0003 |
| 2.1-2.5 | Role tables, employer intake, ops queue, AIService (sirf mock), rubric versioning | 0004 |
| 3a | `/admin/organizations`: create aur owner invite | - |
| 3b | Candidate tables, processing consent at sign up | 0005 |
| 3c | `/candidate` profile aur skills | - |
| 3d | CV upload/download (PDF/DOCX, 5 MB, local storage) | 0006 |
| 3e | `/candidate/privacy`, `/admin/requests` | 0007 |
| 3f | Rule-based CV parsing (rules-v1), candidate confirm | 0008 |
| 4.1-4.2 | `/ops/roles/[id]/workspace`, candidate detail, filters | 0009 |
| 4.3 | Rule-based blind matching (match-rules-v1) | - |
| 4.4 | Reviewer assign aur scorecard, review history | 0010 |
| 4.5 | Reviewer evidence status aur CV download | - |
| 6.1 | Shortlist aur sharing consent | 0011 |
| 6.1b | Shortlist remove, invited employer role fix, reset rate limit path, account links | - |
| 6.2 | `/employer/roles/[id]/report`, browser print se PDF | - |
| 6.3 | Employer feedback aur stages; ops shortlist page par dikhta hai | 0012 |
| 6.4 | Emails (Resend adapter): sharing request, shortlist ready, auth emails; delivery log, `/admin/notifications` | 0013 |
| 7.1 | `/admin/reports`: filters aur CSV export (sirf ADMIN, export audit hota hai, candidate ka personal data nahi) | - |
| 7.2 | `/admin/billing`: har role ka pilot fee, invoice reference, payment status (sirf ADMIN, audit) | 0014 (`db:generate` se banani hai) |

## Zaroori files

- Auth aur guard: `server/auth.ts`, `server/auth-guard.ts`
- Organizations: `server/organizations/`; roles aur rubric: `server/roles/`
- Candidate: `server/candidates*.ts`, `server/cv-*.ts`, `server/privacy*.ts`
- Matching aur review: `server/pipeline*.ts`, `server/matching.ts`, `server/review*.ts`, `server/evidence*.ts`
- Reporting: `server/reporting*.ts`, `app/api/admin/report/`
- Billing: `server/billing*.ts`, `app/admin/billing/`
- Email: `server/email.ts`, `server/notifications/`
- Shortlist, report, feedback: `server/shortlist*.ts`, `server/report*.ts`, `server/feedback*.ts`
- Schema: `lib/db/schema.ts`, `lib/db/auth-schema.ts` (sab paths `apps/web/` ke andar)

## Faisle aur assumptions (client se confirm karo)

- Match: Strong jab har must-have document/assessment se supported ho; Partial jab kam se kam aadhe must-have milen. Experience/level match mein nahi; skill names exact.
- Pipeline stages: Added, In review, Reviewed. Koi reject stage nahi.
- Employer stages: Interested, Interviewing, On hold, Offer made, Hired, Not proceeding. Sirf employer chunta hai.
- Invited Candidate account, jisme candidate data nahi, accept par Employer ban jata hai.
- Shortlist se hatane par us role ki sharing consent withdraw hoti hai. Approved shortlist edit nahi hoti.
- Report approval ke waqt ka review aur profile dikhati hai; consent har view par check hoti hai. Internal ratings nahi dikhte.
- Consent se pehle anonymous preview nahi bana, jabki `CLAUDE.md` maangta hai.
- Role APPROVED karne ke liye approved rubric zaroori nahi.
- Organization `PENDING_APPROVAL` hi rehti hai; approval flow nahi.
- Email provider Resend maana hai (user ne alag nahi bataya). Failed email retry nahi hota. Auth emails delivery log mein nahi aate.
- Report ki date filter role banne ki tarikh (India time) par hai. Time-to-shortlist metric alag se nahi.
- Assessment: `CLAUDE.md` scope se bahar kehta hai, PRD andar.
- Reviewer CV dekh sakta hai, to review poori tarah blind nahi (matching input blind hai).

- Billing har role ki ek record hai (poore rupees). Status: Not invoiced, Invoiced, Paid, Waived; kisi bhi status se kisi bhi status par ja sakte hain, har save audit hota hai. Invoiced/Paid ke liye fee aur reference zaroori. Screen par newest 100 submitted roles.

## Production se pehle baaki

- Resend account, verified sender domain aur env vars; asli email abhi kabhi nahi bheji gayi. Email retry, job queue.
- Private object storage (abhi local `.storage`), malware scan, upload rate limit.
- CV parsing job queue par (abhi Next.js `after()`).
- Consent notices, privacy policy, terms ka legal review (DPDP).
- Lead rate limit memory mein hai. Privileged accounts par MFA.
- `docs/db-migrations.md` review; backup/restore aur monitoring.
- `CLAUDE.md`/`AGENTS.md` ka `apps/api` wala rule purana hai.

## Test status

- 27 December: lint, typecheck, 85 tests, production build pass (build ke liye Google Fonts stub kiye, AI sandbox mein network block tha).
- Migrations 0000-0013 local Postgres par lagin.
- 6.2 report page asli sign-in ke saath HTTP se test hua. 6.3 access rules database par test hue (login mock), pages HTTP se render hue.
- 6.4: dev mode mein add aur approve se email log bane; failure logging fake Resend response se test hui.
- 7.1 report page aur CSV HTTP se test hue (admin, employer, bina login).
- Browser UI: AI ne test nahi kiya. User ne 6.1b ke baad "done" aur 6.2 ke baad "next" kaha; koi test output nahi aaya. 6.3, 6.4 aur 7.1 se pehle sirf "next" kaha.

- 7.2: AI sandbox mein dependencies install nahi ho sakin (network band), isliye lint, typecheck, test, build, migration aur browser test nahi hue.

## Agla step

Pehle 7.2 verify karo: `pnpm --filter @jobcred/web db:generate` (migration 0014), lint, typecheck, test, build, `pnpm db:migrate` (test database). Phir 7.3 security review (pehle report, phir fix) aur 7.4 backup/restore/monitoring runbook. Phase 5 client confirmation ke baad.
