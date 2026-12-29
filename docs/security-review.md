# Security review (7.3), 27 December 2026

Report 7.3 mein bani. **Fixed in 7.3a (run karke verify nahi hua):** S1, S2, S3, S8. **Fixed in 7.3b (run karke verify nahi hua):** S4 (IP header hosting tay hone tak pending), S5 (upload limit aur DOCX size; malware scan, job queue baaki), S10, S11, S13, S14. **7.3c:** S9 aadha: 4 directives enforced, poori CSP Report-Only hai; browser check ke baad enforce karni hai. **7.4:** S7 ke liye `docs/runbook.md` aur `docs/ops/anonymise-candidate.sql` hai; retention periods abhi tay nahi. Baaki khule hain. Neeche ka text fix se pehle ki halat batata hai.

**Tareeka:** code padhkar review. App chalayi nahi gayi, `pnpm audit` nahi chala (network band). Better Auth ka source available nahi tha; library behaviour wale points uske docs ya AI ki jaankari par hain, fix se pehle installed version par confirm karo. Website ke UI components poore nahi padhe.

## High

### S1. Better Auth ke organization endpoints JobCred ke rules bypass karte hain
- Kahan: `server/auth.ts` (organization plugin), `app/api/auth/[...all]/route.ts`.
- `/api/auth/organization/*` seedha khula hai. `accept-invitation` call karne par `invitationAccountAction` ka check (candidate data ya staff account block) aur JobCred ka audit nahi chalta.
- Organization owner isi raaste se member remove, role change, organization update/delete kar sakta hai, bina audit ke. Delete DB ke foreign keys par fail ho sakta hai, par library pehle members hata de to organization adhoora reh sakta hai (confirm nahi).
- Fix: `disableOrganizationDeletion`; `organizationHooks` mein eligibility check aur audit, ya jo endpoints use nahi hote unhe route par block karo. Dhyan: app `auth.api.acceptInvitation` use karta hai, use chalte rehna chahiye.

## Medium

### S2. `creatorRole: 'member'`
- Docs `owner` (default) ya `admin` batate hain. Library `creatorRole` ko protected role maanti hai, isliye `member` set karne se `owner` ki protection hat sakti hai (admin kisi ko owner bana/invite kar sake) aur owner `member` invite na kar paye. AI ki jaankari, confirm karo.
- `createOrganizationInvitation` bhi admin ko `owner` invite karne deta hai.
- Fix: `creatorRole` hatao (default `owner`) aur `owner` role sirf owner/platform ADMIN de.

### S3. Password reset ke baad purane sessions chalte rehte hain
- `emailAndPassword.revokeSessionsOnPasswordReset` set nahi hai.
- Fix: `true` karo.

### S4. Rate limit kamzor
- Better Auth aur lead form dono memory mein count karte hain; serverless ya multiple instances par limit bikhar jaati hai.
- IP `X-Forwarded-For` / `x-real-ip` se aata hai; hosting set na ho to spoof ho sakta hai.
- Fix: database storage, aur hosting ke hisaab se `ipAddressHeaders` / `trustedProxies`. Hosting provider user se poochho.

### S5. CV upload aur parsing se server par load
- Upload par rate limit nahi; ek candidate jitni chahe 5 MB files bhar sakta hai.
- DOCX zip hota hai; `mammoth` ke liye unzip size ki limit nahi (zip bomb se memory khatam ho sakti hai). PDF par 20 page limit hai.
- Malware scan nahi; production storage abhi nahi bana.
- Fix: per-user upload limit, DOCX ka uncompressed size check, parsing job queue mein timeout ke saath.

### S6. ADMIN/REVIEWER par MFA nahi
- Status: code likha (7.5), run nahi hua. TOTP aur backup codes; `REQUIRE_STAFF_MFA=true` karne par hi zaroori hota hai, default off. Production mein on karna baaki.
- Limit: pehli baar setup sirf password se hota hai.

### S7. Deletion/retention ka tareeka nahi
- Data request sirf status track karta hai. `audit_event` append-only hai aur foreign keys `restrict` hain, isliye user row delete nahi hogi; anonymise karne ka script ya runbook nahi hai.
- Fix: 7.4 runbook mein anonymise steps; retention period client/lawyer se.

## Low

- S8. `lib/internal-redirect.ts`: `/<tab>/evil.example` check pass kar leta hai aur URL parser ise bahar ki site maanta hai. Fix: control characters wali value reject karo, test jodo. (Parser behaviour chala kar dekha; browser mein poora flow nahi.)
- S9. Content-Security-Policy header nahi hai.
- S10. `server/pipeline.ts` `'use server'` file hai aur `getRoleCandidate(..., logView)` export karti hai; ops user call kar paye to view bina audit ho sakta hai. Fix: audit-off wala raasta non-action file mein le jao.
- S11. `submitRole`, `transitionOpsRoleStatus`, `approveRubric`, `saveRubricDraft`: conditional update 0 rows kare tab bhi success aur audit likha jaata hai.
- S12. Organization `status` (jaise `SUSPENDED`) kahin enforce nahi hota.
- S13. `server/auth.ts`: `CI=true` aur secret khali ho to public fallback secret lagta hai. Production env mein `CI` set na ho, ya fallback sirf build phase tak rakho.
- S14. `apps/web/package.json` mein `db:push` script abhi bhi hai.

## Design faisle, client se confirm karo

- Koi bhi REVIEWER unassigned candidate khud le kar uski CV download kar sakta hai (audit hota hai). Abhi REVIEWER role dene ka raasta nahi hai.
- Headline, experience aur CV mein candidate ka naam ho sakta hai, to ops review poori tarah blind nahi.

## Jo theek dikha

- Padhe gaye server actions aur API routes mein role check hai.
- Employer ke reads organization se scoped hain; report aur feedback har baar consent check karte hain.
- Queries Drizzle se parameterised hain; CSV formula injection handle hai.
- CV download `attachment`, `no-store`, `nosniff` ke saath; storage key validate hoti hai.
- Audit metadata sensitive keys aur email redact karta hai.

## 29 December (7.6)

- IP header badal kar sign-in limit bypass ho sakti thi (doosre session ki report). Code: har email ke hisaab se limit (`server/account-limit.ts`). Run nahi hua. Hosting tay hone par trusted proxy IP header bhi set karo.
- `Origin: null` se CV upload par 500. Code fix, `server/same-origin.ts`.
- Dependency warnings: khuli hain, `pnpm audit --prod` se dekho.

## 29 December (7.7)

- S12 fixed: `SUSPENDED` organization ke members roles, report aur feedback nahi khol sakte; naya member join nahi kar sakta.
- Fixed: processing consent wapas lene wala candidate shortlist mein add ho kar email pa sakta tha.
- S1, S3 (sign-in limit), S5 (private storage code), S6 (MFA) browser mein check hue. Malware scan aur parsing job queue abhi baaki.
- `pnpm audit --prod`: critical aur high warnings sirf `shadcn` package se the, jo ab dev dependency hai. `semver` ki moderate warnings baaki.
- CSP Report-Only: browser mein sirf Zod ka `unsafe-eval` check dikha. Zod iske bina bhi chalta hai.

## 29 December (7.8)

- S9 fixed: poori Content-Security-Policy enforce hai. Production build ke pages browser mein bina violation ke chale.
- S2: employer team ke invite, cancel aur remove JobCred ke apne code se hote hain, role check aur audit ke saath. Owner ko koi nahi hata sakta.
- Email retry bhejne se pehle dobara dekhta hai ki consent ya membership abhi hai ya nahi.
- CV parsing par 30 second ki limit. CPU mein atka hua parser phir bhi function ki apni time limit tak chal sakta hai.
- Vercel `X-Forwarded-For` khud set karta hai; dusri hosting par trusted proxy header check karo.

## Fix ka order

1. 7.3a: S1, S2, S3, S8 (bina migration).
2. 7.3b: S4, S5, S10, S11, S13, S14 (S4 database storage ke liye migration lagegi).
3. 7.3c: S9. S6 ka code 7.5 mein; S7 7.4 runbook ke saath.
