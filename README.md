# next-portfolio

Paul Xu's portfolio: a badminton rally that introduces Paul, twelve side projects (six of them to try
on the page), a page for each one, and a serve you can try at the end. It follows the system's light or
dark theme, and has one for tired eyes. A Next.js static site.

There is a version for terminals too:

```bash
curl https://next-portfolio.paulxu155.workers.dev/paul.txt
```

## Run it

```bash
npm install
npm run dev   # http://localhost:3000
```

## Change the content

Everything visitors read is in `src/content/`, apart from the text beside the projects you can try,
which is in `src/components/work/`.

| To change                                | Edit              |
| ---------------------------------------- | ----------------- |
| Name, links, education                   | `site.ts`         |
| The five shots and the roles they reveal | `shots.ts`        |
| The "About" paragraphs and habits        | `about-me.ts`     |
| Jobs and conferences                     | `experience.ts`   |
| Projects, strongest first                | `projects.ts`     |
| Which of them can be tried, and the verb | `exhibits.ts`     |
| The Stack Quiz questions                 | `quiz.ts`         |
| The rows of the kit bag                  | `skills.ts`       |

A new entry in `projects.ts` gets its own page, a place in the list and a column in the kit bag. Then:

- Finish the sentence "It won't" in `wont`.
- Check the entry against the project's repository and set its `verified` date.
  `npm run projects:check` lists entries whose repository has changed since.
- Save its cover as `public/assets/images/covers/<id>.webp`: 1200 by 400, neon line art on `#0d0c1e`, so
  that it matches the others.
- Run `node scripts/share-image.cjs` to draw the picture shown when its link is shared.

### Links to live demos

They are not kept here. Fill in **Website** in the repository's details on GitHub, and the portfolio
links to it the next time a page is opened.

- Every page asks GitHub when it is opened, so there is nothing to build. New details can take a few
  minutes to reach GitHub's search, which is what it asks.
- Every build asks as well and saves the answers in `src/content/github.json`. That is what visitors
  see without JavaScript, or when GitHub does not answer. `npm run projects:sync` does it by hand.
- The build also opens each website. One that is gone or behind a login is not linked.
- `liveUrl` in `projects.ts` is for a repository whose Website is empty.

Titles and descriptions are still written here. They say more than a repository's description does.

## Change the look

Colours, fonts and sizes are in `src/app/tokens.css`, one block per theme. Visitors follow their system
until they pick a theme. Add `?theme=light`,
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
`NEXT_PUBLIC_BASE_PATH` to override. On a new domain, change `home` in `site.ts` as well.

## License

MIT
