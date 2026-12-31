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

## Add a project

On GitHub, give the project's repository the topic **`portfolio`**. That is all it needs. The next
morning there is a pull request here with its page, its place in the list, its column in the kit bag, a
cover and a share picture. Cloudflare adds a preview to it. Read it, change what you like, merge it, and
it is live. To leave a project out again, take the topic away.

To have it right away, run **Add projects** from the Actions tab, or do the same by hand:

```bash
npm run projects:add                       # every repository with the topic
npm run projects:add -- LuckyP86H/my-game  # one of them, with or without it
```

**To say it in your own words,** put a `portfolio.json` at the root of the project's repository. Every
field is optional, and later edits to it arrive here the same way.

```json
{
  "title": "My Game",
  "category": "Games",
  "description": "One sentence on what it does.",
  "wont": "finish this sentence: a limit the project keeps.",
  "details": "One paragraph on how it works.",
  "planned": { "about": "What comes next.", "parts": { "Stack": ["Bun", "Hono"] } },
  "technologies": ["TypeScript", "Hono", "D1"]
}
```

What is missing is taken from GitHub: the repository's name and description, and the tools in its
`package.json`, `pyproject.toml` or `requirements.txt`. A project without `wont`, `details`
or `planned` has a shorter page. What is `planned` is shown as not built yet, and does not count in the
kit bag.

| Part of a project      | Where it comes from                                                         |
| ---------------------- | --------------------------------------------------------------------------- |
| Words and tools        | Its entry in `src/content/projects.json`, written by `projects:add`          |
| Place in the list      | The order of that file. A new project starts at the top                     |
| Link to the live demo  | **Website** in the repository's details on GitHub                           |
| Cover                  | Drawn to match its category. To replace it, save a 1200 by 400 picture as `public/assets/images/covers/<id>.webp`: neon line art on `#0d0c1e` |
| Share picture          | Drawn by `npm run projects:pictures`                                        |
| Row in the kit bag     | `src/content/kit.json`, which says which tools count as what                |
| Something to try       | Optional: a component in `src/components/work/`, listed in `exhibits.ts`    |

Every build checks the entries and stops with a plain message if a field is wrong or a picture is
missing. `npm run projects:check` lists projects whose repository has changed since they were last read.

The workflow needs one setting, once: **Settings, Actions, General, Allow GitHub Actions to create and
approve pull requests**. Without it the branch is still pushed, and the run links to a page that opens
the pull request.

### Links to live demos

Fill in **Website** in the repository's details on GitHub, and the portfolio links to it the next time a
page is opened. New details can take a few minutes to reach GitHub's search, which is what the pages ask.

Every build asks as well and saves the answers in `src/content/github.json`, for visitors without
JavaScript and for when GitHub does not answer. It also opens each website, and one that is gone or
behind a login is not linked. `liveUrl` in `projects.json` is for a repository whose Website is empty.

## Change the rest

Everything visitors read is in `src/content/`, apart from the text beside the projects you can try,
which is in `src/components/work/`.

| To change                                | Edit                         |
| ---------------------------------------- | ---------------------------- |
| Name, links, time zone                   | `site.ts`                    |
| The five shots and the roles they reveal | `shots.ts`                   |
| The "About" paragraphs and habits        | `about-me.ts`                |
| Jobs and events                          | `experience.ts`              |
| Which projects can be tried, and the verb | `exhibits.ts`               |
| The Stack Quiz questions                 | `quiz.ts`                    |
| The kit bag                              | `kit.json`, and `skills.ts` for the tools that cross the net |

## Change the look

Colours, fonts and sizes are in `src/app/tokens.css`, one block per theme. After a change to them, run
`npm run projects:pictures -- --all` to redraw the share pictures. Visitors follow their system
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
