# JobCred: Project Brief for AI Tools (Phase 1 only)

Read this file before every task. If a request conflicts with it, ask first.
For current build status and next step, read `docs/HANDOFF.md` and update it with every change.

## What JobCred is
Talent intelligence + career development platform. Tagline: "Hire better. Become better."
NOT a job portal, NOT a staffing agency, NOT a background-verification company.
Flow: Employer submits a role brief -> JobCred + employer agree criteria -> discovery among CONSENTED candidates -> AI-assisted evidence review -> human reviewer approves -> employer gets a reviewed shortlist report -> employer feedback.

## Repository layout and database boundary
- This repository is a pnpm workspace. The Next.js website lives in `apps/web`; shared packages belong in `packages/*`; there is no separate API app.
- JobCred stays a modular monolith (user decision, 29 December 2026). Only server code in `apps/web/server` and server-rendered pages may access the database, always behind the central role guard.
- Run workspace commands from the repository root. Web app configuration, routes, and source files are owned by `apps/web`.

## Scope: PHASE 1 ONLY
IN: marketing website (9 pages), lead/pilot forms, employer intake, candidate signup/invite + profile + CV upload, two-stage consent, AI skill extraction, structured matching, reviewer workflow, shortlist report (web + PDF), employer feedback, basic admin.
OUT (do not build): candidate skill-gap reports, course recommendations, portfolios, employer self-search of candidates, public job posting, partner portal, payments, WhatsApp/SMS, Google login, built-in assessments, scraping of any kind.

## Roles
ADMIN, REVIEWER, EMPLOYER, CANDIDATE. Nothing else in Phase 1.
Employers NEVER search or browse candidates. They only see reviewed + consented shortlist reports for their own org.

## Hard content rules
- Never invent testimonials, customer logos, numbers, hiring success rates, certifications, team members or photos. Use clearly marked placeholders.
- Never use the word "verified" in UI or copy unless a real check was performed. Use: Self-reported / Document-supported / Assessed.
- Never present the "5 business day shortlist" as a guarantee. Only as "pilot target for eligible roles".
- No percentage match scores. Use bands: Strong match / Partial match / Insufficient evidence.
- AI assists, humans decide. Say so in the UI where relevant.

## Privacy & consent rules
- Stage 1 consent (before any processing): notice + consent for data use and review.
- Stage 2 consent (after review, per employer/job): explicit consent to share name + contact with that employer. Revocable anytime.
- Until Stage 2 consent exists, employer sees an anonymous profile only.
- Blind matching: remove name, gender, photo, DOB, age, address from matching input.
- Candidates can correct data and request deletion.
- Resumes are private files: signed short-lived URLs only, never public.
- Use ONLY dummy/synthetic data in dev. Never send real candidate data to free AI tiers.

## Stack
Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, Drizzle ORM + PostgreSQL (Neon), Zod validation, React Hook Form, Auth.js (or Better Auth), private file storage (Supabase private bucket or S3/R2), email via Resend (or similar).
Server logic goes in `apps/web/server/` modules (jobs, candidates, matching, ai, reviews, shortlists, consent, audit). Keep business logic out of route handlers so it can be extracted later.
AI access only through `apps/web/server/ai/AIService` with provider adapters (Gemini / OpenAI). Validate every AI output with Zod before saving. Store model, prompt_version, input_hash per run.
Long jobs (resume parsing, bulk matching) run as background jobs (Inngest / Trigger.dev), not in request handlers.

## Matching design
Hybrid: skill normalization -> rule-based match (mandatory vs preferred, experience) -> LLM only for explanation and "needs evidence" flags.

## Security
- Every query scoped by organization_id for employer data; add tests for cross-org access.
- Role checks in a central guard, not ad hoc.
- Audit log for: consent changes, evidence status changes, reviews, shortlist send, data requests.
- Rate limit auth + form endpoints. Validate file type/size on upload.
- Secrets only in .env, never committed.

## Design system
Colors: Midnight navy #10213B, Growth teal #0C988C, Cloud blue #E8F2FF, Soft neutral #F5F7FA.
Font: Manrope (self-hosted). Spacious layouts, clear hierarchy, restrained gradients.
Styles: tokens and the three colour themes are in `apps/web/app/globals.css`; website, forms and signed-in styles are in `apps/web/app/styles/`. Use the tokens, never fixed colours, so every theme keeps working. Signed-in pages share `components/workspace/app-shell.tsx`.
Avoid: robot imagery, clutter, heavy gradients, exaggerated claims, anything that looks like a recruitment agency.
Accessibility: WCAG 2.1 AA, visible focus, labelled forms, good contrast. SEO: metadata, semantic HTML, sitemap.
CTAs: Employers = "Discuss a Hiring Pilot". Candidates = "Explore Career Development".

## Website pages
Home, For Employers, For Candidates, How It Works, Resources, About, Partners, Trust and Privacy, Contact / Request a Pilot.

## Working rules for the AI
- Build one feature at a time. Small commits.
- Write tests for access control and consent logic.
- When something is unclear, list the assumption instead of guessing silently.
- Legal pages (privacy policy, terms, consent notice) are DRAFTS needing the client's lawyer review.

## Open items (client has not confirmed yet)
Timeline/budget, target geography (India only vs international), existing candidate database, AI provider + approval for real data, account ownership, brand assets (logo/Figma), employer signup approval, website copy source.
