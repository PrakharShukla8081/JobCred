# JobCred monorepo

- The pnpm workspace root owns workspace scripts, the lockfile, and package configuration.
- The Next.js website is in `apps/web`; future shared packages go in `packages/*`; the future API app is `apps/api`.
- The database should be accessed only by `apps/api`. The website lead form currently writes directly to the database as a temporary exception; do not extend that pattern.
- The local web environment file belongs at `apps/web/.env.local`. Never commit local `.env` files.
- For Next.js guidance, read the version-matched docs in `apps/web/node_modules/next/dist/docs/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
