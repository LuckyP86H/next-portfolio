# next-portfolio

Paul Xu's portfolio: a single-page, dark-only "Developer Chic" Bento dashboard built with
Next.js 15 (App Router, static export), React 19, TypeScript, Tailwind CSS and Framer Motion.
It deploys to GitHub Pages and Cloudflare Workers.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

## Commands

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | Development server                                              |
| `npm run build`     | Lint, type-check and export the static site to `./out`          |
| `npm run lint`      | ESLint (`next/core-web-vitals` + `next/typescript`)             |
| `npm run typecheck` | `tsc --noEmit`                                                  |
| `npm test`          | Playwright E2E suite (run `npx playwright install` once first)  |

`./scripts/validate-ci.sh` runs the same test-then-build sequence as CI.

## Editing content

Everything a visitor reads lives in `src/content/`:

- `site.ts`: name, role, company, dates, links and location. The header, hero, profile
  panel, footer and contact panel all read from it, so update it in one place.
- `about-me.ts`: the paragraphs in the `about.md` terminal panel.
- `skills.ts`: skill areas, their tools, and the jobs and projects that show them. Project ids
  and employer names are checked at build time.
- `experience.ts`: jobs and conferences for `experience.log`.
- `projects.ts`: project cards (strongest first; the first six show by default), code snippets and optional images. Each entry summarises its
  repository's README and records a `verified` date. Run `npm run projects:check` to list
  entries whose repo's default branch has changed since (add `-- --strict` to exit non-zero). To
  refresh one, re-read the repo's README, update the entry, then bump `verified`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`: the Playwright suite must pass, then
`next build` exports the site and publishes `./out` to GitHub Pages. The `/next-portfolio`
base path is applied only in production builds, so local development runs at the root.

The site also deploys to Cloudflare Workers as static assets (`wrangler.jsonc` serves `./out`).
Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`.
`next.config.js` drops the `/next-portfolio` base path when `WORKERS_CI=1` (set by Workers
Builds); set `NEXT_PUBLIC_BASE_PATH` to override it.

The link preview uses `public/assets/images/share_preview.png`, which shows the name, role and
focus areas, so redo it if those change. Its address comes from `NEXT_PUBLIC_SITE_URL`, which
defaults to whichever host is being built.

## License

MIT
