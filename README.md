# next-portfolio

Paul Xu's portfolio. Pick a badminton shot and a project comes over the net, followed by three case studies, all
12 projects and a short "about". Light, dark and eye care themes. Next.js static site.

## Run it

```bash
npm install
npm run dev   # http://localhost:3000
```

## Change the content

Everything visitors read is in `src/content/`.

| To change                           | Edit              |
| ----------------------------------- | ----------------- |
| Name, links, location, education    | `site.ts`         |
| The "About" paragraphs              | `about-me.ts`     |
| Jobs and conferences                | `experience.ts`   |
| Skills and where they show          | `skills.ts`       |
| Projects (strongest first)          | `projects.ts`     |
| Case studies and their numbers      | `case-studies.ts` |

After editing a project, set its `verified` date. `npm run projects:check` lists entries whose
repository has changed since. Case-study numbers come from those repositories too.

## Change the look

Colours, fonts and sizes are in `src/app/tokens.css`, one block per theme. Add `?theme=light`,
`dark` or `eye` to the address to preview one.

## Before you push

```bash
npm run typecheck
npm run lint
npm run build
npm test      # first time: npx playwright install
```

## Deploy

- **GitHub Pages:** push to `main`. Tests run first, then the site is published.
- **Cloudflare Workers:** build with `npm run build`, deploy with `npx wrangler deploy`.

The site is served under `/next-portfolio` on GitHub Pages and at the root elsewhere. Set
`NEXT_PUBLIC_BASE_PATH` to override. If your name or tagline changes, redo
`public/assets/images/share_preview.png`.

## License

MIT
