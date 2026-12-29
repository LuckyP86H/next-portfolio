# next-portfolio

Paul Xu's portfolio: a single page that reads as an engineering record (case studies, a project
index, then experience and skills), built with Next.js 15 (App Router, static export), React 19,
TypeScript and Tailwind CSS. It deploys to GitHub Pages and Cloudflare Workers.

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

- `site.ts`: name, role, company, dates, links and location. The header, opening, About,
  footer and contact sections all read from it, so update it in one place.
- `about-me.ts`: the paragraphs in About.
- `case-studies.ts`: the case-study sections, the extra detail in three project dialogs and the
  "kill a worker" figure. Every number in it comes from the linked repository, so re-check it
  when that repository changes.
- `skills.ts`: skill areas, their tools, and the jobs and projects that show them. Project ids
  and employer names are checked at build time.
- `experience.ts`: jobs and conferences.
- `projects.ts`: the project index (strongest first, all shown), code snippets and optional images. Each entry summarises its
  repository's README and records a `verified` date. Run `npm run projects:check` to list
  entries whose repo's default branch has changed since (add `-- --strict` to exit non-zero). To
  refresh one, re-read the repo's README, update the entry, then bump `verified`.

## Design system

Colours, faces, type sizes and spacing live in `src/app/tokens.css`, and `tailwind.config.js`
maps onto them (replacing Tailwind's own palette and type scale). Motion is limited to state
changes and is switched off by `prefers-reduced-motion`.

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
