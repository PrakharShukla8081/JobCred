# JobCred handoff

Last update: 29 December 2026, after step 7.8. Neeche "7.8" section sabse naya hai; purane sections se farak ho to use maano. This file is the current status. Where it differs from the older PDF sections or `CLAUDE.md`, ask the user; for build status, this file wins.

## START HERE: naye Claude ya AI ke liye

User is file ke saath latest code zip dega. Coding aap karoge. User se Hinglish mein baat karo.

1. Code padho aur pehle `pnpm install`, `lint`, `typecheck`, `test`, `build` chalao. Is file par bharosa karne se pehle code se verify karo.
2. "Agla step" se chhota step chuno aur 2-3 line mein plan batao.
3. `CLAUDE.md`, `AGENTS.md`, `apps/web/AGENTS.md` follow karo. Next.js code se pehle `apps/web/node_modules/next/dist/docs/` padho. Sirf maanga hua badlo; code comments English mein.
4. Sirf badli aur nayi files ki zip do, repo root ke paths ke saath (`jobcred-phaseX.zip`). `node_modules`, `.next`, `.env` kabhi nahi.
5. Terminal commands do: `unzip -o ~/Downloads/<zip> -d .`, `pnpm install`, lint, typecheck, test, build, zarurat ho to `pnpm db:migrate` (sirf test database), git commit, push.
6. Browser test steps do. Jo test nahi hua use saaf likho.
7. **Har step ke saath ye file update karke zip mein daalo, saare changes aur pending tests ke saath.**
8. User abhi har step test nahi kar raha; end mein sab ek saath test karega. Isliye "Pending testing" list badhate raho.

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
- Roles: ADMIN, REVIEWER, EMPLOYER, CANDIDATE. REVIEWER access `/admin/team` se milta hai.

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
| 7 | Reporting, billing, hardening, launch | 7.1 done; 7.2, 7.3a-c aur 7.5 ka code likha, project mein run nahi hua; 7.3 report aur 7.4 runbook done |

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
| 7.3 | `docs/security-review.md`: sirf report, code nahi badla | - |
| 7.3a | S1: `/api/auth/organization/*` HTTP par band, org deletion band. S2: default `creatorRole`, owner invite sirf owner/ADMIN. S3: reset par sessions revoke. S8: redirect fix. Lint/typecheck/test/build nahi chale | - |
| 7.3b | S4: rate limit database mein. S5: 10 CV uploads/24h, DOCX unpack limit 30 MB. S10, S11, S13, S14 fix | 0015 `rate_limit` (`db:generate` se) |
| 7.3c | S9: CSP header. 4 directives enforced, poori policy Report-Only | - |
| 7.4 | `docs/runbook.md` aur `docs/ops/*.sql` (health checks, cleanup, anonymise). Code nahi badla. SQL local Postgres par dummy data se chali | - |
| 7.5 | S6: ADMIN/REVIEWER ke liye TOTP MFA aur backup codes. `/account/security`, `/two-factor`, audit `MFA_ENABLED`/`MFA_DISABLED`, `docs/ops/reset-mfa.sql`. `REQUIRE_STAFF_MFA` default off. Lint/typecheck/test/build nahi chale | `two_factor` table aur `user.two_factor_enabled` (`db:generate` se) |

## Zaroori files

- Auth aur guard: `server/auth.ts`, `server/auth-guard.ts`
- Organizations: `server/organizations/`; roles aur rubric: `server/roles/`
- Candidate: `server/candidates*.ts`, `server/cv-*.ts`, `server/privacy*.ts`
- Matching aur review: `server/pipeline*.ts`, `server/matching.ts`, `server/review*.ts`, `server/evidence*.ts`
- Reporting: `server/reporting*.ts`, `app/api/admin/report/`
- Billing: `server/billing*.ts`, `app/admin/billing/`
- Email: `server/email.ts`, `server/notifications/`
- Shortlist, report, feedback: `server/shortlist*.ts`, `server/report*.ts`, `server/feedback*.ts`
- MFA: `server/mfa-policy.ts`, `components/auth/mfa-setup.tsx`, `components/auth/two-factor-form.tsx`, `lib/totp-uri.ts`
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

## MFA (7.5) kaise on karein

1. Migration lagao. Iske bina koi bhi sign in nahi kar payega.
2. Har ADMIN aur REVIEWER sign in karke `/account/security` par setup kare aur backup codes save kare.
3. Uske baad hi `REQUIRE_STAFF_MFA=true` set karke app restart karo.

- Flag off ho tab bhi jisne setup kiya usse code maanga jata hai.
- Jisne setup nahi kiya, uska password kisi aur ko pata ho to woh apna authenticator jod sakta hai. Isliye flag on karte hi sab turant setup karein.
- Secret aur backup codes `BETTER_AUTH_SECRET` se encrypted hain; secret badalne par sabko MFA reset karna padega.
- "Trust this device" aur staff ke liye disable button jaan-boojh kar nahi diya.
- Library ka behaviour 1.6 aur latest docs se liya hai; 1.7.30 ka installed code nahi dekha. Ye browser test mein confirm karo: enable, code se sign in, backup code, audit entry.

## Production se pehle baaki

- Resend account, verified sender domain aur env vars; asli email abhi kabhi nahi bheji gayi. Email retry, job queue.
- Private object storage (abhi local `.storage`), malware scan. CV upload limit (10/24h) laga hai, par ek saath requests se thoda zyada ho sakta hai.
- CV parsing job queue par (abhi Next.js `after()`).
- Consent notices, privacy policy, terms ka legal review (DPDP).
- Rate limit ab database mein hai, par client IP header hosting ke hisaab se set karna baaki. Staff MFA on karna (upar "MFA (7.5)" dekho).
- DOCX/PDF parsing par timeout nahi (job queue ke saath karo).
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

## Pending testing (user end mein ek saath karega)

- 7.2 files: `jobcred-phase7-2.zip` wale changes `jobcred-phase7-3.zip` mein bhi hain.
- Commands: `pnpm install`, `pnpm --filter @jobcred/web db:generate` (0014, sirf `pilot_billing`), lint, typecheck, test, build, `pnpm db:migrate` (test database).
- 7.2 browser: ADMIN `/admin/billing` par draft roles na dikhein; save aur reload; Invoiced bina reference error de; Paid save ho; EMPLOYER ko access na mile.
- Phase 1 se 7.1 tak ka browser UI test: koi test output report nahi hua.

- 7.3a commands: upar wale hi (koi nayi migration nahi).
- 7.3b: `db:generate` se `rate_limit` table ki migration (0015; agar 0014 pehle nahi bani thi to dono tables ek file mein aayengi, theek hai). `db:migrate` ke bina sign in/sign up fail honge.
- 7.3b browser: galat password 11 baar, 11va block ho (server restart ke baad bhi); lead form 6va submit block ho; 11va CV upload 429 de; normal DOCX upload ho; role submit, status change, rubric approve pehle jaise chalein; candidate detail aur review page chalein.
- 7.3a browser: (1) ADMIN se organization banao, owner invite accept ho. (2) Sign in ke baad DevTools console mein `fetch('/api/auth/organization/list').then(r => r.status)` 404 de. (3) Do browsers mein sign in, ek se password reset, doosra logged out ho. (4) `/sign-in?redirect=/%09/example.com` se login karne par `/account` khule.
- 7.3c browser (production build, `pnpm build` phir `pnpm --filter @jobcred/web start`): home, resources, sign in, candidate, employer, ops, admin pages kholkar console mein "Content Security Policy" violations dekho. Violation na ho to `next.config.mjs` mein Report-Only policy ko enforce karo (`frame-ancestors` saath rakho).

- 7.5 commands: `db:generate` (two_factor table aur user column; pichli migrations na bani hon to sab ek file mein aayengi), `db:migrate` (test database), phir lint, typecheck, test, build.
- 7.5 browser: (1) flag off: ADMIN `/account/security` par setup kare, 10 backup codes dikhein, code se on ho. (2) Sign out, sign in: `/two-factor` aaye; galat code fail, sahi code se andar. (3) Ek backup code ek hi baar chale. (4) `REQUIRE_STAFF_MFA=true`: bina MFA wala ADMIN `/admin` kholne par `/account/security` par jaye; CANDIDATE aur EMPLOYER par koi asar nahi. (5) Audit mein `MFA_ENABLED` ho. (6) Dusre browser ka purana session setup ke baad logged out ho.

## CI se check (bina local setup ke)

`.github/workflows/ci.yml` pull request aur `main` par push hone pe lint, typecheck, test aur build chalata hai. Naya kaam pehle alag branch par push karke PR banao; CI green ho tab merge. CI database migration aur browser test nahi karta.

28 December: 7.5 mein backup codes `encrypted` explicitly set kiye aur password check karne wale baaki two-factor endpoints par rate limit lagaya. Bina packages ke TypeScript check (purane code se compare) mein naye errors sirf missing libraries wale dikhe; ye asli typecheck nahi hai.

## 7.6 (29 December)

Doosre Claude session ki report (user ne paste ki, maine khud verify nahi ki): 7.5 code par lint, typecheck, 105 tests aur build pass; migrations 0000-0016 lag gayi; poora browser flow chala. Us session ke fixes user tak nahi pahunche.

- `app/globals.css` ki website wali styles overwrite ho gayi thin (pehli zip mein bhi). Wapas laane ke liye `node scripts/restore-css.mjs`. `app/globals-css.test.ts` tab tak fail hoga.
- Sign in (10), password reset (3), verification email (3) par har email ke hisaab se 15 minute ki limit. Jise email pata ho woh us account ko 15 minute rok sakta hai.
- CV upload par `Origin: null` aur kharab form data ab 500 nahi dete.
- Database pool: default 10, 10 second connection timeout, idle error handle. `app/error.tsx` joda.
- Is step ka code project mein run nahi hua.

Baaki: app restore CSS ke saath dekhna; rate limit browser test; load test (500 users par session API ka jawab record nahi hua, wajah pata nahi); `pnpm audit --prod` (shadcn wali warnings); logged-in pages par baar-baar session read.

## 7.7 (29 December)

**Faisla (user):** project modular monolith hi rahega. Microservices nahi.

### Kya theek hua

| Problem | Fix |
| --- | --- |
| Optional field (location, employment type) khaali ho to role submit fail hota tha | `storedRoleToSubmitInput` null ko empty maanta hai, test ke saath |
| Submit karne par bina save kiye badlav kho jaate the | Submit pehle draft save karta hai |
| Submit aur edit ek saath ho to submitted role badal sakta tha | Save karte waqt DRAFT status dobara check hota hai |
| Processing consent wapas lene wala candidate shortlist mein add ho kar email pa sakta tha | `addToShortlist` consent check karta hai |
| REVIEWER banane ka raasta nahi tha | `/admin/team`: access dena aur hatana, audit ke saath |
| Owner invitation 48 ghante baad expire, dobara bhejne ka raasta nahi | `/admin/organizations` par "Send a new invitation" (purana link band) |
| Organization status badalta nahi tha, SUSPENDED enforce nahi tha | Mark active / Suspend, aur enforcement |
| Leads kisi screen par nahi dikhte the | `/admin/leads` |
| Pilot form mein PRD ke role family aur hiring volume nahi the | Fields jode, migration `0017` |
| Production mein CV upload crash hota | Private S3-compatible bucket (`CV_STORAGE_*`); config na ho to saaf message |
| Inter font lagta hi nahi tha; build ko Google Fonts chahiye tha | Fonts `app/fonts` mein, variable `<html>` par |
| Candidates, Resources, Admin ke mobile styles gayab; admin mobile menu chhupa | `globals.css` mein wapas, test ke saath |
| Sign-up checkbox bada; signed-in pages par headings, lists, tables bina style | Styles jode |
| Employer report ka card website ke example wali class share karta tha | Alag class `shortlist-candidate` |
| Admin menu mein "Coming soon" wale naam | Hataye; overview par asli counts |

### Kya check hua (AI sandbox, local Postgres, dummy data)

- lint, typecheck, 115 tests, production build (asli fonts ke saath), migrations 0000-0017.
- Chromium mein poora flow: sign up, verify, organization, invitation, reviewer, role submit, rubric, CV upload aur parsing, matching, evidence, review, shortlist, sharing consent, report, feedback, billing, data request, leads, CSV.
- Production build: MFA setup, galat code, backup code ek baar; 11va galat password block; CV bucket (S3 emulator) upload, download, parsing.
- Saare public pages 1280 aur 390 px par; signed-in pages mobile par.

### Kya check nahi hua

- Asli email (Resend), asli bucket (R2/Supabase/S3), Neon, hosting, asli phone, Safari/Firefox, load test, screen reader.
- DOCX upload browser mein nahi chalaya (PDF chalaya).

### Naye assumptions (client se confirm karo)

- Reviewer sirf us verified account ko milta hai jisme candidate ya employer data nahi. Hatane par uske assigned candidates wapas unassigned hote hain.
- `PENDING_APPROVAL` organization kaam kar sakti hai; sirf `SUSPENDED` band hoti hai.
- Role family: Backend, DevOps / Cloud, Other. Hiring volume: 1, 2 to 5, 6 to 10, More than 10.

## 7.8 (29 December)

| Kya | Kyun |
| --- | --- |
| `/employer/team`: owner/admin invite kare, cancel kare, member hataye | FR-002; pehle employer mein sirf ek hi banda aa sakta tha |
| Ek employer account ek hi organization mein | Pages ek hi membership padhte hain |
| Invitation se sign up karne par wapas invitation par lautna | Pehle link dobara kholna padta tha |
| Verification link hamesha result page par khule | Sign-in se mila link chupchaap sign-in par bhej deta tha |
| Sign up par existing account ka saaf message | Doosri baar sign up se password nahi badalta |
| Candidate, employer, account pages par header aur sign out | Navigation nahi tha |
| Failed email "Send again", migration `0018` | FR-015 |
| `LEADS_NOTIFY_EMAIL` | Naye lead ka alert, bina personal data |
| CV limit 4 MB, parsing 30 second | Vercel request limit 4.5 MB |
| CSP enforce | S9 |
| `/api/health` | Uptime monitor |
| `pnpm db:baseline` | `db:push` se bane production database ko migrate karne layak banata hai |
| `docs/ops/promote-admin.sql` | Hosted database par pehla admin |

Check hua: lint, typecheck, 119 tests, build, migrations 0000-0018, Chromium mein 78 checks (dev) aur production build ke checks. `db:baseline` ek pushed-jaise local database par chala: lead bacha, schema naye database jaisa. Neon par nahi chala.

Hosting: Vercel aur Neon. Neon project ki `main` branch production hai, `dev` schema-only copy. User ka test database `dev` branch mein `jobcred_test` hai.

Baaki (bahar ki cheezein ya faisla chahiye): Resend account, private bucket, malware scan service, job queue service, asli AI provider, assessment scope, legal text, retention, anonymous preview.

## 7.9 Redesign (29 December)

| Kya | Kahan |
| --- | --- |
| Naya design system: Manrope font, naye tokens, teen colour themes (default navy + teal, navy + coral, green + lime) | `app/globals.css`, `lib/themes.ts` |
| Footer mein "Colours" se theme badalti hai, choice browser mein save | `components/site/theme-picker.tsx` |
| Naya header, mobile menu, footer | `components/site-header.tsx`, `components/site/site-menu.tsx`, `components/site-footer.tsx` |
| Home hero: candidate record jo 4 step mein claim se share tak jata hai | `components/home-hero.tsx` |
| Apne banaye SVG graphics, evidence ke teen marks | `components/site/art.tsx` |
| Saare public pages naye layout mein | `app/*`, `app/styles/site.css` |
| Login pages split layout | `components/auth/auth-frame.tsx`, `app/styles/forms.css` |
| Candidate, employer, ops, admin ka ek hi sidebar aur mobile menu | `components/workspace/`, `app/styles/workspace.css` |
| Candidate dashboard: profile sections, CV, skills, sharing ki sthiti | `app/candidate/page.tsx` |
| Database codes ki jagah saaf shabd (IN_REVIEW -> In review) | `lib/status.ts` |

Database, permissions, consent aur APIs nahi badle. Koi nayi migration nahi.

Ab use nahi hoti (hatayi ja sakti hain): `app/fonts/inter-*`, `components/brand/jc-monogram.tsx`, `components/header-motion.tsx`, `components/motion-effects.tsx`, `components/motion/`, `components/site-header-navigation.tsx`, `components/workspace-header.tsx`, `lib/gsap.ts`.

Check hua: lint, typecheck, 120 tests, production build; poora flow 118 checks; saare pages 1280, 768, 390 px par bina side scroll ke; axe accessibility scan (WCAG 2.1 A/AA) teeno themes mein. Nahi hua: asli phone, Safari/Firefox, screen reader.

Client se confirm karo: final theme (uske baad picker hata sakte hain), logo mark.

## 7.10 Compact workspace (29 December)

Client ne ek recruiting dashboard ka screenshot sample mein bheja. Uska layout idea liya, hubahu copy nahi.

| Kya | Kahan |
| --- | --- |
| Ek candidate ek screen par: candidate card, scorecard, next actions, role ke baaki candidates | `app/ops/roles/[id]/workspace/[candidateId]/page.tsx` |
| Role ka header, tabs aur stage bar | `components/ops/role-header.tsx` |
| Compact table, "Next step" ke saath | `components/ops/candidate-table.tsx`, `nextStep` in `server/pipeline-policy.ts` |
| Rating 1-5 buttons aur dots (sirf internal) | `components/ops/review-panel.tsx`, `rating-dots.tsx` |
| Menu mein waiting ki ginti | `server/waiting.ts` |
| Admin overview: waiting roles aur follow up list | `app/admin/page.tsx` |
| Queue mein organization ka naam se filter; organization ka short name khud banta hai | `app/ops/roles/page.tsx`, `components/admin/create-organization-form.tsx` |
| Mobile par tables cards ban jati hain | `app/styles/workspace.css` |
| Coral theme mein "Done" aur evidence marks laal nahi | `--good`, `--mark` tokens |

Sample ki ye cheezein jaan-boojh kar nahi li: candidate ki photo aur naam (reviewer ko sirf code), average score se ranking, ek candidate ke kai reviewers, AI summary aur email draft. Inke liye client ka faisla aur AI provider chahiye. Koi migration nahi.

Launch se pehle: final colour chunne ke baad footer ka `ThemePicker` hatao.

## Agla step

1. User ka testing guide ke hisaab se testing.
2. Production: `dev` branch ke `neondb` par `db:baseline` aur `db:migrate` ki rehearsal, phir backup ke baad `main` par, phir hi merge.
3. CV parsing ke liye job queue, malware scan.
4. Client/lawyer: consent notice, privacy policy, terms, retention, assessment scope (Phase 5).

## Sign up fix (30 December 2026, 7.11)
- Page ka script load na ho (jaise 127.0.0.1 par) to form GET se submit hota tha aur password URL mein aata tha. Ab saare client forms method="post" hain.
- next.config.mjs mein allowedDevOrigins: 127.0.0.1.
- Sign up aur sign in ab rate limit, galat web address aur server error alag batate hain (lib/auth-error.ts).
- Local par app http://localhost:3000 par hi kholo; BETTER_AUTH_URL bhi wahi ho.
- Baaki testing guide ke steps abhi poore nahi chalaye gaye. Koi migration nahi.
