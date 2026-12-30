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
 * Each project carries a representative `snippet` for its page, plus an optional `image`: a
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
  language: string;
  snippet: string;
  /** basePath-relative path of a 16:10 screenshot, and what it shows. */
  image?: { src: string; alt: string };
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
    language: 'typescript',
    image: {
      src: '/assets/images/news-fit-to-scrape.webp',
      alt: 'A daily edition with a lead story, two more headlines and a button to play the podcast. The stories shown are samples.',
    },
    snippet: `if ((input.approval ?? 'auto') === 'required') {
  state.stage = 'awaiting-approval';
  const decided = await condition(
    () => decision !== undefined,
    parseApprovalTimeoutMs(input.approvalTimeout ?? DEFAULT_APPROVAL_TIMEOUT),
  );
  if (!decided && decision === undefined) {
    // Timeout rule: nobody decided, so auto-publish.
    decision = 'approved';
  }
  // ...a rejected edition stops here
}

state.stage = 'publishing';
await io.publishEdition({ editionDate }); // does nothing if this date is already published`,
    verified: '2026-12-29',
  },
  {
    id: 'learning-celery',
    title: 'Learning Celery by breaking it',
    short: 'Celery',
    description: 'A side project: kill Celery’s worker processes mid-task and see what survives.',
    details:
      'A side project for learning how Celery behaves when things go wrong, in a repository named after what rhymes with salary. A pretend job is split into chunks that workers process side by side before a last task merges them. The processing is faked with timers and random numbers, because the plumbing is the point. A script kills a worker mid-chunk, once with hardened settings and once with Celery’s defaults, and it all runs on a laptop with Docker Compose.',
    wont: 'redo a chunk that is already done, however often the queue asks.',
    years: [2026, 2026],
    technologies: ['Python', 'Celery', 'RabbitMQ', 'Redis', 'PostgreSQL', 'FastAPI', 'Docker Compose'],
    tags: ['Backend & Systems'],
    githubUrl: 'https://github.com/LuckyP86H/learn-what-rhyme-with-salary',
    language: 'python',
    excerpt: {
      text: '# "default" is *exactly* what Celery ships with; it is here so you can watch it fail.',
      caption: 'A comment in its config file.',
    },
    snippet: `RELIABILITY_PROFILES: dict[str, dict[str, Any]] = {
    "hardened": {
        "task_acks_late": True,
        "task_reject_on_worker_lost": True,
        "worker_prefetch_multiplier": 1,
        "worker_cancel_long_running_tasks_on_connection_loss": True,
    },
    "default": {
        "task_acks_late": False,
        "task_reject_on_worker_lost": False,
        "worker_prefetch_multiplier": 4,
        "worker_cancel_long_running_tasks_on_connection_loss": False,
    },
}`,
    verified: '2026-12-29',
  },
  {
    id: 'smart-bookstore',
    title: 'Smart Bookstore',
    short: 'Bookstore',
    description: 'Works out when two listings are the same book, in English or Chinese.',
    details:
      'Merchants list books; customers browse, buy and review them. A book-identity engine links listings of the same work, Chinese and English editions included. It treats a printed ISBN as a claim: the title and author must agree with the reference record before anything is linked automatically. One Cloudflare Worker serves both the React site and the ConnectRPC API, with embeddings from Workers AI and data in Supabase Postgres.',
    wont: 'take an ISBN’s word for it.',
    years: [2026, 2026],
    technologies: ['TypeScript', 'ConnectRPC', 'pgvector', 'React', 'Cloudflare Workers', 'Supabase', 'Workers AI'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/smart-bookstore',
    language: 'typescript',
    image: {
      src: '/assets/images/smart-bookstore.webp',
      alt: 'The shop page: books with prices and stock, filters on the left and a cart on the right.',
    },
    snippet: `// Full-width digits fold to ASCII and traditional Chinese to simplified,
// so the same title always normalises to the same key.
export function normalizeForAgreement(text: string): string {
  return toSimplified(text.normalize("NFKC"))
    .toLowerCase()
    .replace(/[^\\p{L}\\p{N}]+/gu, " ")
    .replace(/\\s+/g, " ")
    .trim();
}`,
    verified: '2026-12-29',
  },
  {
    id: 'bamazon',
    title: 'Bamazon',
    description: 'A shop with a cart, a stockroom and a page that shows the profit.',
    details:
      'Shoppers browse, search and check out; managers restock and add products; supervisors see profit by department. The cart cookie holds only product IDs and quantities, and the server re-reads prices and stock at every step, so a sale cannot oversell. Checkout works without JavaScript. An LLM concierge turns plain-words requests into validated filters, and a judgment model scores restock urgency and gates deal and purchase-order proposals. Every AI feature has a labeled, deterministic fallback.',
    wont: 'trust a price that comes from your browser.',
    years: [2019, 2026],
    technologies: ['Astro', 'Cloudflare Workers', 'D1', 'TypeScript', 'Zod', 'Playwright'],
    tags: ['Web Apps'],
    githubUrl: 'https://github.com/LuckyP86H/bamazon',
    liveUrl: 'https://bamazon.paulxu155.workers.dev/',
    language: 'typescript',
    image: {
      src: '/assets/images/bamazon.webp',
      alt: 'A product grid with prices, stock levels and one item sold out.',
    },
    snippet: `/** Prices a cart from the current catalogue. Quantities above the live stock are kept but flagged. */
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
    verified: '2026-12-29',
  },
  {
    id: 'giftastic',
    title: 'GifTastic',
    description: 'Paste a message, get the right reaction GIF.',
    details:
      'A vision agent searches, looks at one frame of each candidate, and picks one to three clips with reasons and alt text, streamed as it works under strict step and image budgets. Mood suggestions come from a small lexicon, with no AI at all. The GIPHY API key stays on the server, results are cached at the edge, and clips play as MP4, about ten times lighter than GIF. The live demo uses bundled clips with the agent switched off.',
    wont: 'pick a clip it has not looked at.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Vision LLM', 'SSE'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Gif-Tastic-Dynamic',
    liveUrl: 'https://gif-tastic-dynamic.paulxu155.workers.dev/',
    language: 'typescript',
    image: {
      src: '/assets/images/giftastic.webp',
      alt: 'The agent’s three picks for a message, each with a reason. This is the demo mode, with bundled clips.',
    },
    snippet: `export const LIMITS = { steps: 6, searches: 3, images: 12, perLook: 6, picks: 3 } as const;

// The loop: ask the model what to do, run the tool it picked, show it the
// result, repeat. Every tool call is checked, so a confused model gets an
// explanation instead of breaking anything.
export async function runAgent(message: string, deps: AgentDeps): Promise<Pick[]> {
  for (let step = 0; step < LIMITS.steps; step++) {
    const reply = await deps.model.next(SYSTEM, turns, TOOLS);
    // ...validate, run the tool, feed the result back
  }
}`,
    verified: '2026-12-29',
  },
  {
    id: 'weft',
    title: 'Weft',
    description: 'Lets Claude file and search notes in your own Obsidian vault.',
    details:
      'Claude does the thinking and Weft does the deterministic part. It scrubs secrets, emails and phone numbers from every note it writes and every snippet it returns, files new notes in an inbox folder, and searches the vault. It also suggests links by ranking existing notes on the rare words they share, in Chinese as well as English. It makes no network calls, holds no API keys, and never edits or deletes an existing note.',
    wont: 'touch the network, or a note you already wrote.',
    years: [2026, 2026],
    technologies: ['Python', 'MCP', 'uv', 'pytest'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Weft',
    language: 'python',
    excerpt: {
      text: 'Ping [REDACTED:email] or [REDACTED:phone]. [REDACTED:credential]',
      caption: 'One line of a note, after Weft has been through it.',
    },
    snippet: `@mcp.tool(name="weft_scrub")
def weft_scrub(text: str) -> dict[str, Any]:
    """Redact secrets, email addresses and phone numbers from \`\`text\`\`.

    The report never contains the removed text itself.
    """
    result = scrub(text)
    return {
        "scrubbed_text": result.scrubbed_text,
        "redactions": [asdict(r) for r in result.redactions],
    }`,
    verified: '2026-12-29',
  },
  {
    id: 'clickster',
    title: 'Clickster',
    description: 'Click every card once. The board reshuffles after each click.',
    details:
      'Click every card exactly once: each click reshuffles the board, and a repeat click ends the run. Play Classic, Timed or Daily, where everyone gets the same deck. A curator agent builds a deck from any theme by searching Openverse, with a judgment model gating each card. An AI host reacts to streaks and busts, and scores live in Redis sorted sets. Without API keys, everything falls back to a labeled demo mode.',
    wont: 'forgive a second click.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Redis', 'AI agents'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/clicky-game',
    language: 'typescript',
    image: {
      src: '/assets/images/clickster.webp',
      alt: 'Twelve cartoon animal cards, with a score of 5 out of 12.',
    },
    snippet: `export function applyClick(state: RunState, cardId: string, now: number): RunState {
	if (state.status !== 'playing') return state;

	const total = state.order.length;
	const clicks = state.clicks + 1;

	// The core guard: a repeat click busts the run.
	if (state.clicked.includes(cardId)) {
		return { ...state, clicks, status: 'bust' };
	}
	// ...otherwise score it and reshuffle the board.
}`,
    verified: '2026-12-29',
  },
  {
    id: 'crystal-collector',
    title: 'Crystal Collector',
    short: 'Crystal',
    description: 'Add up four hidden numbers to hit a target exactly.',
    details:
      'Hit the target exactly with four crystals whose values stay hidden until clicked. One pure rules engine runs in both the browser and a Cloudflare Worker, which replays every submitted run, so the leaderboard only accepts wins the rules allow. Daily boards are seeded by date and checked with a coin-change solver, which also shows the shortest route on the result screen.',
    wont: 'deal a board you cannot win. In 2019 it did, about once in 18.',
    years: [2019, 2026],
    technologies: ['React', 'TypeScript', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Crystal-Collector',
    liveUrl: 'https://crystal-collector.paulxu155.workers.dev/',
    language: 'typescript',
    image: {
      src: '/assets/images/crystal-collector.webp',
      alt: 'A board with a target of 33, a score of 18 and four crystals, two of them still hidden.',
    },
    snippet: `/** mulberry32: small, fast, and bit-for-bit identical on every JavaScript engine. */
export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    // ...mix and scale to [0, 1)
  };
}`,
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
    language: 'typescript',
    image: {
      src: '/assets/images/letter-guess.webp',
      alt: 'A solo game with three wrong guesses and two lives left.',
    },
    snippet: `// The same letter for everyone on a given UTC day. FNV-1a over the date
// string keeps it deterministic without storing anything.
export function dailyLetter(day: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < day.length; i++) {
    hash ^= day.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return ALPHABET.charAt(hash % ALPHABET.length);
}`,
    verified: '2026-12-29',
  },
  {
    id: 'walkwaitapp',
    title: 'WalkWaitApp',
    short: 'WalkWait',
    description: 'Stand at a Toronto bus stop and it tells you to walk, wait or call a cab.',
    details:
      'A team app from 2019, built with React, Express and MySQL. It compared Google’s walking time with a live prediction for the next bus, padded by a random few percent and a minute or two at rush hour. Under 20 minutes on foot, the faster option won. Over 20 minutes it said wait, or cab if the buses were bunched up or missing. The README sketches an integral over the waiting time; the code never got that far. Paul worked on the database models, stop data, sign-in setup and navigation. Teammates wrote the decision itself.',
    wont: 'pretend the bus is coming. When it might not be, the answer is a cab.',
    years: [2019, 2019],
    team: ['Sharon Chien', 'Quang Chieu Nguyen', 'Holland Gronau'],
    technologies: ['React', 'Node.js', 'Express', 'MySQL', 'Passport.js', 'Google Distance Matrix API'],
    tags: ['Backend & Systems'],
    githubUrl: 'https://github.com/walk-wait/WalkWaitApp',
    language: 'javascript',
    image: {
      src: '/assets/images/walkwaitapp.webp',
      alt: 'Three phone screens from 2019: one says walk, one says wait, one says cab.',
    },
    snippet: `//Conditions array if/else for walk or wait determination
const walkTimeCondition = walkData < 20;
const busTimeCondition = busData.eta >= walkData;
const busBunchCondition = busData.bunch;
const noBusCondition = busData.eta === 999999 || busData.nextBus === 999999
// returns string 'walk', 'wait', 'cab'
const travelMode = getTravelMode(walkTimeCondition, busTimeCondition, busBunchCondition, noBusCondition)`,
    verified: '2026-12-29',
  },
  {
    id: 'trivia-game',
    title: 'Stack Quiz',
    description: 'Twenty seconds a question on backend and data tools. What you miss comes back.',
    details:
      'Five questions, twenty seconds each, from a bank of 46 on Python, queues, Redis, SQL, statistics and LLMs. The rules are a pure TypeScript engine with no Vue in it, so running out of time is an ordinary state change that a test can check without a browser. The date picks the daily five, so everyone gets the same ones without a server. Questions you miss come back later, spaced further apart each time you get them right. The leaderboard shares the engine’s scoring rules and turns away scores nobody could reach.',
    wont: 'freeze when the clock hits zero. The 2019 one did.',
    years: [2019, 2026],
    technologies: ['Vue 3', 'TypeScript', 'Pinia', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Trivia-Game',
    liveUrl: 'https://trivia-game.paulxu155.workers.dev/',
    language: 'typescript',
    image: {
      src: '/assets/images/stack-quiz.webp',
      alt: 'A question about the chi-square test with four answers and 16 seconds left.',
    },
    snippet: `/**
 * Time passed. When the clock reaches zero the question counts as unanswered and moves to
 * feedback. (The 2019 version never advanced at this point, so the game froze.)
 */
export function tick(quiz: Quiz, elapsedMs: number): Quiz {
  if (quiz.phase !== "answering" || elapsedMs <= 0) return quiz;
  const remainingMs = Math.max(0, quiz.remainingMs - elapsedMs);
  const next = { ...quiz, remainingMs };
  return remainingMs === 0 ? record(next, null) : next;
}`,
    verified: '2026-12-29',
  },
  {
    id: 'ill-hue-minate',
    title: 'illHUEminate',
    description: 'Pick a colour from a photo and a Philips Hue bulb across the room turns that colour.',
    details:
      'A team project from 2019. Give it a picture and a colour-tagging service sent back its palette as swatches. Clicking one converted it to the CIE xy coordinates Hue bulbs understand and sent it to the bulb over the home network, with a slider for brightness. Submitted pictures were kept in Firebase to fill a carousel. The hosted page no longer works, because the services behind it are switched off.',
    wont: 'take RGB for an answer. Bulbs want a point on a chart from 1931.',
    years: [2019, 2019],
    team: ['Phuoc Phan', 'Sarah Sakhi', 'Holland Gronau'],
    technologies: ['JavaScript', 'jQuery', 'Bootstrap', 'Firebase', 'Philips Hue API'],
    tags: ['Web Apps'],
    githubUrl: 'https://github.com/LuckyP86H/illHUEminate',
    language: 'javascript',
    image: {
      src: '/assets/images/illhueminate.webp',
      alt: 'The 2019 page: a rainbow title, a box for an image address and a brightness slider.',
    },
    snippet: `red = red > 0.04045 ? Math.pow((red + 0.055) / (1.0 + 0.055), 2.4) : red / 12.92;
green = green > 0.04045 ? Math.pow((green + 0.055) / (1.0 + 0.055), 2.4) : green / 12.92;
blue = blue > 0.04045 ? Math.pow((blue + 0.055) / (1.0 + 0.055), 2.4) : blue / 12.92;

var X = red * 0.649926 + green * 0.103455 + blue * 0.197109;
var Y = red * 0.234327 + green * 0.743075 + blue * 0.022598;
var Z = red * 0.0 + green * 0.053077 + blue * 1.035763;`,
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

/** URL hash that opens a project's dialog. */
export const projectHash = (id: string) => `#project-${id}`;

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
