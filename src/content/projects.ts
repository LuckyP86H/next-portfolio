import { basePath } from './site';

/**
 * Projects data for the opening, the project index and each project's own page. All of these are
 * personal projects. None of them is, or describes, work for an employer.
 *
 * Source of truth for each project is its repository README. An entry here is a short
 * summary of that README, so every entry records `verified`: the date it was last checked
 * against the repo. `npm run projects:check` compares that date with the last
 * change to each repo's default branch and lists the entries that have gone stale.
 *
 * Each project makes a promise (`wont`) and shows the `code` that keeps it. An optional `image` is a
 * screenshot of the real thing, never artwork. `liveUrl` is only for a site that works; some
 * projects run locally or are no longer deployed.
 */

export interface Project {
  id: string;
  title: string;
  /** For tight places, such as a column head. Left out when the title is short already. */
  short?: string;
  description: string;
  details: string;
  /** Finishes the sentence "It won't". A limit it keeps, checked in its repository. */
  wont: string;
  /** First and latest year of work, from the repository's history. */
  years: [number, number];
  /** Everyone else who built it, as the repository credits them. */
  team?: string[];
  technologies: string[];
  /** Single primary category used by the filter; see `projectCategories`. */
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
  /** The lines that keep the promise in `wont`, word for word. A line of three dots marks a cut. */
  code: { file: string; lines: [first: number, last: number]; commit: string; text: string };
  /** basePath-relative path of a 16:10 screenshot, and what it shows. The caption is for what it does not. */
  image?: { src: string; alt: string; caption?: string };
  /** For a project with no screen: a real line of its output or settings, shown in place of one. */
  excerpt?: { text: string; caption: string };
  /**
   * ISO date this entry was last checked against the repository README. Left out when an
   * entry has not been re-checked, which `projects:check` reports as unverified.
   */
  verified?: string;
}

/** Ordered strongest first. The index lists them in this order. */
export const projects: Project[] = [
  {
    id: 'news-fit-to-scrape',
    title: 'News That Is Fit to Scrape',
    short: 'News',
    description: 'AI news every weekday, written up in English and Chinese.',
    details:
      'On weekday mornings a Temporal workflow collects AI news from seven feeds and Hacker News, groups it into stories, and has a model write each one up in both languages. Every summary is checked against its source. One that fails is rewritten once, and if it fails again the story is dropped and the edition goes out without it. It also made a weekly podcast with two AI hosts. That is paused: after three rounds of listening, they still did not sound like one conversation.',
    wont: 'print a story that fails its source check twice.',
    years: [2019, 2026],
    technologies: ['TypeScript', 'Temporal', 'Next.js', 'Vercel AI SDK', 'SQLite', 'Cloudflare Workers'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/News-That-Is-Fit-to-Scrape',
    image: {
      src: '/assets/images/news-fit-to-scrape.webp',
      alt: 'A daily edition with a lead story, two more headlines and a button to play the podcast. The stories shown are samples.',
    },
    code: {
      file: 'apps/worker/src/workflows/index.ts',
      lines: [154, 174],
      commit: '03c97045be44256eb0aceb2454dffaaa129858ed',
      text: `await llm.summarizeStory({ storyId: input.storyId, promptVersion });
let verdict = await llm.checkSummary({ storyId: input.storyId, promptVersion });
if (!verdict.ok) {
  const feedback = verdict.problems.map((p) => \`- \${p}\`).join('\\n');
  await llm.summarizeStory({ storyId: input.storyId, promptVersion, feedback });
  verdict = await llm.checkSummary({ storyId: input.storyId, promptVersion });
  if (!verdict.ok) {
    // ...
    throw ApplicationFailure.nonRetryable(
      \`story \${input.storyId}: summary failed the fact check twice: \${verdict.problems.join('; ')}\`,
      'SummaryCheckFailed',
    );
  }
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'learning-celery',
    title: 'Learning Celery by breaking it',
    short: 'Celery',
    description: 'A side project: kill Celery’s worker processes mid-task and see what survives.',
    details:
      'I built this to learn how Celery behaves when things go wrong, in a repository named after what rhymes with salary. A pretend job is split into chunks that workers process side by side before a last task merges them. The processing is faked with timers and random numbers, because the plumbing is the point. A script kills a worker mid-chunk, once with hardened settings and once with Celery’s defaults, and it all runs on one computer with Docker Compose.',
    wont: 'redo a chunk that is already done, however often the queue asks.',
    years: [2026, 2026],
    technologies: ['Python', 'Celery', 'RabbitMQ', 'Redis', 'PostgreSQL', 'FastAPI', 'Docker Compose'],
    tags: ['Backend & Systems'],
    githubUrl: 'https://github.com/LuckyP86H/learn-what-rhyme-with-salary',
    excerpt: {
      text: '# "default" is *exactly* what Celery ships with; it is here so you can watch it fail.',
      caption: 'A comment in its config file.',
    },
    code: {
      file: 'app/tasks/pipeline.py',
      lines: [95, 103],
      commit: '6f1d4ce8178df33811b3be28783872dc3eef082d',
      text: `claim = repo.claim_chunk(chunk_id, actor, redelivered=redelivered)

if claim.outcome is ClaimOutcome.ALREADY_DONE:
    # Idempotency in action: a redelivery (or a police re-dispatch) for finished work.
    log.info("chunk already completed; skipping", extra=_ctx(claim))
    return claim.result or {}
if claim.outcome is ClaimOutcome.BUSY:
    # Someone else holds a live lease. Do NOT return a result (the chord would count this as done).
    raise self.retry(countdown=settings.lease_retry_seconds)`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'smart-bookstore',
    title: 'Smart Bookstore',
    short: 'Bookstore',
    description: 'Works out when two listings are the same book, in English or Chinese.',
    details:
      'Merchants list books; customers browse, buy and review them. A book-identity engine links listings of the same work, Chinese and English editions included. It treats a printed ISBN as a claim. If the title or the author contradicts the reference record, nothing is linked automatically. One Cloudflare Worker serves both the React site and the ConnectRPC API, with embeddings from Workers AI and data in Supabase Postgres.',
    wont: 'take an ISBN’s word for it.',
    years: [2026, 2026],
    technologies: ['TypeScript', 'ConnectRPC', 'pgvector', 'React', 'Cloudflare Workers', 'Supabase', 'Workers AI'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/smart-bookstore',
    image: {
      src: '/assets/images/smart-bookstore.webp',
      alt: 'The shop page: books with prices and stock, filters on the left and a cart on the right.',
    },
    code: {
      file: 'worker/src/identity/agreement.ts',
      lines: [3, 132],
      commit: 'c3d5f924e356fb46fd218e23761aa3a18de6cb0e',
      text: `// An ISBN printed on a listing is a CLAIM, not a fact: the seller can
// type an honest book's ISBN onto a different book (PR 2's fixtures
// plant exactly that — "Design Patterns" carrying Effective Java's
// ISBN). So after the isbn_index join names the edition the ISBN
// belongs to, the listing's own title/author must AGREE with that
// edition's reference metadata before anything auto-links. Disagreement
// demotes the listing to Path B with the mismatch recorded as evidence.
// ...
/** Auto-link only when neither signal contradicts the ISBN's claim. */
export function bandsPass(bands: AgreementBands): boolean {
  return bands.title !== "mismatch" && bands.author !== "mismatch";
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'bamazon',
    title: 'Bamazon',
    description: 'A shop with a cart, a stockroom and a page that shows the profit.',
    details:
      'Shoppers browse, search and check out; managers restock and add products; supervisors see profit by department. The cart cookie holds only product IDs and quantities, and the server re-reads prices and stock at every step, so a sale cannot oversell. Checkout works without JavaScript. An LLM concierge turns plain-words requests into validated filters, and a judgment model scores restock urgency and gates deal and purchase-order proposals. Every AI feature has a labelled, deterministic fallback.',
    wont: 'trust a price that comes from your browser.',
    years: [2019, 2026],
    technologies: ['Astro', 'Cloudflare Workers', 'D1', 'TypeScript', 'LLM', 'Zod', 'Playwright'],
    tags: ['Web Apps'],
    githubUrl: 'https://github.com/LuckyP86H/bamazon',
    liveUrl: 'https://bamazon.paulxu155.workers.dev/',
    image: {
      src: '/assets/images/bamazon.webp',
      alt: 'A product grid with prices, stock levels and one item sold out.',
    },
    code: {
      file: 'src/lib/cart-lines.ts',
      lines: [44, 59],
      commit: 'e367fead94c1c95fe290fed73cf5b7c0af7623bc',
      text: `/** Prices a cart from the current catalogue. Quantities above the live stock are kept but flagged. */
export function priceCart(items: CartItems, products: PricedProduct[]): PricedCart {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: CartLine[] = [];
  const unavailable: string[] = [];
  for (const [id, quantity] of Object.entries(items)) {
    const product = byId.get(id);
    if (!product || !product.active || product.stock <= 0) {
      unavailable.push(id);
      continue;
    }
    lines.push({ product, quantity, lineCents: product.priceCents * quantity });
  }
  const totalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  return { lines, unavailable, totalCents };
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'giftastic',
    title: 'GifTastic',
    description: 'Paste a message, get the right reaction GIF.',
    details:
      'A vision agent searches, looks at one frame of each promising clip, and picks one to three with reasons and alt text, streamed as it works under strict step and image budgets. So far it has only run with a scripted stand-in for the model. Mood suggestions come from a small lexicon, with no AI at all. The GIPHY API key stays on the server, results are cached at the edge, and clips play as MP4, about ten times lighter than GIF. The live demo uses bundled clips with the agent switched off.',
    wont: 'let the model pick a clip it has not looked at. If it runs out of steps, plain code picks instead.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Vision LLM', 'SSE'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Gif-Tastic-Dynamic',
    liveUrl: 'https://gif-tastic-dynamic.paulxu155.workers.dev/',
    image: {
      src: '/assets/images/giftastic.webp',
      alt: 'Three picks for a message, each with a reason. Scripted picks and test patterns stand in for the agent’s.',
      caption: 'Demo mode: scripted picks and test patterns, not the agent.',
    },
    code: {
      file: 'src/lib/server/agent/agent.ts',
      lines: [183, 196],
      commit: '91fc8828b63d8bd84ca6e1d7f81725b23745279e',
      text: `if (call.name === "choose") {
  const args = schemas.choose.safeParse(call.args);
  if (!args.success) return fail("choose needs 1-3 picks, each with id, why and alt.");
  const unseen = args.data.picks.filter((p) => !looked.has(p.id));
  if (unseen.length)
    return fail(\`Look at a clip before choosing it: \${unseen.map((p) => p.id).join(", ")}.\`);
  // ...
  return { picks };
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'weft',
    title: 'Weft',
    description: 'Lets Claude file and search notes in your own Obsidian vault.',
    details:
      'Claude does the thinking and Weft does the deterministic part. It scrubs secrets, emails and phone numbers from every note it writes and every snippet it returns, files new notes in an inbox folder, and searches the vault. It also suggests links by ranking existing notes on the rare words they share, in Chinese as well as English. It makes no network calls, holds no API keys, and never edits or deletes an existing note.',
    wont: 'overwrite a note. It does not touch the network either.',
    years: [2026, 2026],
    technologies: ['Python', 'MCP', 'uv', 'pytest'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Weft',
    excerpt: {
      text: 'Ping [REDACTED:email] or [REDACTED:phone]. [REDACTED:credential]',
      caption: 'One line of a note, after Weft has been through it.',
    },
    code: {
      file: 'src/weft/vault.py',
      lines: [79, 95],
      commit: '38cb5d885573db9e270729b71b550de578017f86',
      text: `def create_unique(self, directory: str, filename: str, content: str) -> Path:
    """Create \`\`filename\`\` in \`\`directory\`\` without ever overwriting a file.

    On a name collision, \`\`-2\`\`, \`\`-3\`\`, ... is appended to the stem.
    Creation uses exclusive mode, so two writers cannot pick the same name.
    """
    target_dir = self.resolve(directory)
    target_dir.mkdir(parents=True, exist_ok=True)
    for name in self._candidate_names(filename):
        path = target_dir / name
        try:
            with path.open("x", encoding="utf-8") as handle:
                handle.write(content)
        except FileExistsError:
            continue
        return path
    raise VaultError(f"Could not find a free name for {filename}")`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'clickster',
    title: 'Clickster',
    description: 'Click every card once. The board reshuffles after each click.',
    details:
      'Click every card exactly once: each click reshuffles the board, and a repeat click ends the run. Play Classic, Timed or Daily, where everyone gets the same deck. A curator agent builds a deck from any theme by searching Openverse, with a judgment model gating each card. An AI host reacts to streaks and busts, and scores live in Redis sorted sets. Without API keys, everything falls back to a labelled demo mode.',
    wont: 'forgive a second click.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Redis', 'AI agents'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/clicky-game',
    image: {
      src: '/assets/images/clickster.webp',
      alt: 'Twelve cartoon animal cards, with a score of 5 out of 12.',
    },
    code: {
      file: 'src/lib/engine.ts',
      lines: [65, 75],
      commit: 'b8a972d52cb42ae73258a7da786d5efe2fd117a6',
      text: `// The core guard: a repeat click busts the run.
if (state.clicked.includes(cardId)) {
  const event: GameEvent = {
    type: 'bust',
    cardId,
    score: state.score,
    streak: state.score,
    remaining: total - state.clicked.length
  };
  return { ...state, clicks, status: 'bust', lastEvent: event };
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'crystal-collector',
    title: 'Crystal Collector',
    short: 'Crystal',
    description: 'Add up four hidden numbers to hit a target exactly.',
    details:
      'Hit the target exactly with four crystals whose values stay hidden until clicked. One pure rules engine runs in both the browser and a Cloudflare Worker, which replays every submitted run, so the leaderboard only accepts wins the rules allow. Daily boards are seeded by date and checked with a coin-change solver, which also shows the shortest route on the result screen.',
    wont: 'deal a board you cannot win. In 2019 it sometimes did.',
    years: [2019, 2026],
    technologies: ['React', 'TypeScript', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Crystal-Collector',
    liveUrl: 'https://crystal-collector.paulxu155.workers.dev/',
    image: {
      src: '/assets/images/crystal-collector.webp',
      alt: 'A board with a target of 33, a score of 18 and four crystals, two of them still hidden.',
    },
    code: {
      file: 'shared/engine.ts',
      lines: [129, 147],
      commit: 'd8c2c63fc4cf1020af06809eca3c44ec8f680ce8',
      text: `/**
 * Draws boards until one is winnable and not tediously long. The original game
 * could deal boards with no winning route at all (for example target 19 with
 * four 12s); rejecting them here removes that whole class of unfair round.
 */
export function generatePuzzle(rng: Rng): Puzzle {
  for (;;) {
    const target = randomInt(rng, TARGET_MIN, TARGET_MAX);
    const a = drawDistinctValue(rng, []);
    const b = drawDistinctValue(rng, [a]);
    const c = drawDistinctValue(rng, [a, b]);
    const d = drawDistinctValue(rng, [a, b, c]);
    const values: CrystalValues = [a, b, c, d];
    const solution = solve(values, target);
    if (solution && solution.clicks <= MAX_MIN_CLICKS) {
      return { target, values, minClicks: solution.clicks };
    }
  }
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'letter-guess',
    title: 'Letter Guess',
    short: 'Letter',
    description: 'Guess one letter in five tries, alone or racing friends.',
    details:
      'The computer picks a letter and you get five tries. Solo tracks streaks, Daily gives everyone the same letter each UTC day with a shareable result grid, and Friends rooms run on a Durable Object, so the server picks each letter and nobody can peek. Signing in to keep your history across devices is optional, and switched off in the live demo. The SolidJS client and the Worker share one set of game rules.',
    wont: 'let your friends peek at the letter.',
    years: [2019, 2026],
    technologies: ['SolidJS', 'TypeScript', 'Cloudflare Workers', 'Durable Objects', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Letter-Guess-Game',
    liveUrl: 'https://letter-guess-game.paulxu155.workers.dev/',
    image: {
      src: '/assets/images/letter-guess.webp',
      alt: 'A solo game with three wrong guesses and two lives left.',
    },
    code: {
      file: 'src/shared/room.ts',
      lines: [44, 84],
      commit: '4b8008b87bfdb5b68b6098a2c47d3293b145f56d',
      text: `// What every client may see. The secret is included only once the round is over.
// ...
export function publicView(state: RoomState): PublicRoom {
  const over = state.phase === "round_over" || state.phase === "match_over";
  return {
    // ...
    revealed: over ? state.secret : null,
  };
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'walkwaitapp',
    title: 'WalkWaitApp',
    short: 'WalkWait',
    description: 'Stand at a Toronto bus stop and it tells you to walk, wait or call a cab.',
    details:
      'A team app from 2019, built with React, Express and MySQL. It compared Google’s walking time with a live prediction for the next bus, padded by a random 1 to 25% and a minute or two at rush hour. Under 20 minutes on foot, the faster option won. Over 20 minutes it said wait, or cab if the buses were bunched up or none was due at your stop. The README sketches an integral over the waiting time; the code never got that far. I worked on the import of routes and stops, the favourites and the navigation bar. Teammates wrote the decision itself.',
    wont: 'pretend the bus is coming. With none due at your stop, you walk, or take a cab if it is far.',
    years: [2019, 2019],
    team: ['Sharon Chien', 'Quang Chieu Nguyen', 'Holland Gronau'],
    technologies: ['React', 'Node.js', 'Express', 'MySQL', 'Passport.js', 'Google Distance Matrix API'],
    tags: ['Backend & Systems'],
    githubUrl: 'https://github.com/walk-wait/WalkWaitApp',
    image: {
      src: '/assets/images/walkwaitapp.webp',
      alt: 'Three phone screens from 2019: one says walk, one says wait, one says cab.',
    },
    code: {
      file: 'controllers/appController.js',
      lines: [86, 92],
      commit: '521b4fa9ac3d1ddc94029842d9cab8ee4564747f',
      text: `//Conditions array if/else for walk or wait determination
const walkTimeCondition = walkData < 20;
const busTimeCondition = busData.eta >= walkData;
const busBunchCondition = busData.bunch;
const noBusCondition = busData.eta === 999999 || busData.nextBus === 999999
// returns string 'walk', 'wait', 'cab'
const travelMode = getTravelMode(walkTimeCondition, busTimeCondition, busBunchCondition, noBusCondition)`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'trivia-game',
    title: 'Stack Quiz',
    description: 'Twenty seconds a question on backend and data tools. What you miss comes back.',
    details:
      'Five questions, twenty seconds each. The bank holds 46 on nine topics, from Python and queues to statistics and LLMs. The rules are a pure TypeScript engine with no Vue in it, so running out of time is an ordinary state change that a test can check without a browser. The date picks the daily five, so everyone gets the same ones without a server. Questions you miss come back later, spaced further apart each time you get them right. The leaderboard shares the engine’s scoring rules and turns away scores that do not fit the number of right answers.',
    wont: 'freeze when time runs out. The 2019 one did.',
    years: [2019, 2026],
    technologies: ['Vue 3', 'TypeScript', 'Pinia', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Trivia-Game',
    liveUrl: 'https://trivia-game.paulxu155.workers.dev/',
    image: {
      src: '/assets/images/stack-quiz.webp',
      alt: 'A question about the chi-square test with four answers and 16 seconds left.',
    },
    code: {
      file: 'src/engine/quiz.ts',
      lines: [94, 103],
      commit: 'dfdcf347b332c0332abcdf828975dc1d3f272a1a',
      text: `/**
 * Time passed. When the clock reaches zero the question counts as unanswered and moves to
 * feedback. (The 2019 version never advanced at this point, so the game froze.)
 */
export function tick(quiz: Quiz, elapsedMs: number): Quiz {
  if (quiz.phase !== "answering" || elapsedMs <= 0) return quiz;
  const remainingMs = Math.max(0, quiz.remainingMs - elapsedMs);
  const next = { ...quiz, remainingMs };
  return remainingMs === 0 ? record(next, null) : next;
}`,
    },
    verified: '2026-12-29',
  },
  {
    id: 'ill-hue-minate',
    title: 'illHUEminate',
    description: 'Pick a colour from a photo and a Philips Hue bulb across the room turns that colour.',
    details:
      'A team project from 2019. Give it a picture and a colour-tagging service sent back its palette as swatches. Clicking one converted it to the CIE xy coordinates Hue bulbs understand and sent it to the bulb over the home network, with a slider for brightness. Submitted pictures were kept in Firebase to fill a carousel. It needs a Hue bulb on the same network, so there is no live demo. I set up the project and its first page. Teammates wrote the colour code.',
    wont: 'take RGB for an answer. Bulbs want a point on a chart from 1931.',
    years: [2019, 2019],
    team: ['Phuoc Phan', 'Sarah Sakhi', 'Holland Gronau'],
    technologies: ['JavaScript', 'jQuery', 'Bootstrap', 'Firebase', 'Philips Hue API'],
    tags: ['Web Apps'],
    githubUrl: 'https://github.com/LuckyP86H/illHUEminate',
    image: {
      src: '/assets/images/illhueminate.webp',
      alt: 'The 2019 page: a rainbow title, a box for an image address and a brightness slider.',
    },
    code: {
      file: 'assets/js/phue.js',
      lines: [146, 152],
      commit: '715354f46a591857388a6703ad3ac9f56bf22234',
      text: `red = red > 0.04045 ? Math.pow((red + 0.055) / (1.0 + 0.055), 2.4) : red / 12.92;
green = green > 0.04045 ? Math.pow((green + 0.055) / (1.0 + 0.055), 2.4) : green / 12.92;
blue = blue > 0.04045 ? Math.pow((blue + 0.055) / (1.0 + 0.055), 2.4) : blue / 12.92;

var X = red * 0.649926 + green * 0.103455 + blue * 0.197109;
var Y = red * 0.234327 + green * 0.743075 + blue * 0.022598;
var Z = red * 0.0 + green * 0.053077 + blue * 1.035763;`,
    },
    verified: '2026-12-29',
  },
];

/** Each project has a page of its own. */
export const projectPath = (id: string) => `${basePath}/projects/${id}`;

/** A project by id. A renamed or removed one fails the build instead of leaving a dead link. */
export function projectById(id: string) {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`no project "${id}" in projects.ts`);
  return project;
}

/** "2019, rebuilt 2026", or the one year it was built in. */
export const yearsOf = ({ years: [first, latest] }: Project) =>
  first === latest ? String(first) : `${first}, rebuilt ${latest}`;

/** What it won't do, without the remark after it: "overwrite a note". */
export const promiseOf = ({ wont }: Project) => wont.split('.')[0];

/** The project's `code` on GitHub, at the commit it was copied from, so the lines stay the same. */
export const codeUrl = ({ githubUrl, code: { commit, file, lines } }: Project) =>
  `${githubUrl}/blob/${commit}/${file}#L${lines[0]}-L${lines[1]}`;

/**
 * Category filter buttons. "All" first, then categories describing what a project
 * *is* rather than the tech it's built with — every project carries exactly one.
 *
 *  - AI & Agents:      LLM agents, RAG and MCP are the point of the project.
 *  - Games:            playable games, whatever the stack.
 *  - Backend & Systems: services, queues and labs for learning how they fail.
 *  - Web Apps:         product-style apps where the UI and full stack are the point.
 */
export const projectCategories = ['All', 'AI & Agents', 'Games', 'Backend & Systems', 'Web Apps'];
