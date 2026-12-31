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
 * What changes most is not written here: the link to the live demo and the day of the last push come
 * from the repository on GitHub (src/lib/github.ts).
 *
 * Each project makes a promise (`wont`), and has a cover, which is artwork:
 * public/assets/images/covers/<id>.webp. An optional `image` is a screenshot of the real thing, never
 * artwork.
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
  /** Only for a repository whose Website field on GitHub is empty. Otherwise that field is used. */
  liveUrl?: string;
  /** basePath-relative path of a 16:10 screenshot, and what it shows. The caption is for what it does not. */
  image?: { src: string; alt: string; caption?: string };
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
      'On weekday mornings a Temporal workflow collects AI news from seven feeds and Hacker News, groups it into stories, and has a model write each one in both languages. Every summary is checked against its source. If the worker dies partway through, the run picks up where it stopped and still publishes once. The weekly podcast is paused: after three rounds of listening, its two AI hosts still did not sound like one conversation.',
    wont: 'print a story that fails its source check twice.',
    years: [2019, 2026],
    technologies: ['TypeScript', 'Temporal', 'Next.js', 'Vercel AI SDK', 'SQLite', 'Cloudflare Workers'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/News-That-Is-Fit-to-Scrape',
    verified: '2026-12-31',
  },
  {
    id: 'learning-celery',
    title: 'Learning Celery by breaking it',
    short: 'Celery',
    description: 'A side project: kill Celery’s worker processes mid-task and see what survives.',
    details:
      'A pretend job is split into chunks that workers process side by side before a last task merges them. A script kills a worker mid-chunk, once with hardened settings and once with Celery’s defaults. The work itself is only timers and random numbers, because the plumbing is the point. It all runs on one computer with Docker Compose.',
    wont: 'redo a chunk that is already done, however often the queue asks.',
    years: [2026, 2026],
    technologies: ['Python', 'Celery', 'RabbitMQ', 'Redis', 'PostgreSQL', 'FastAPI', 'Docker Compose'],
    tags: ['Backend & Systems'],
    githubUrl: 'https://github.com/LuckyP86H/learn-what-rhyme-with-salary',
    verified: '2026-12-29',
  },
  {
    id: 'smart-bookstore',
    title: 'Smart Bookstore',
    short: 'Bookstore',
    description: 'Works out when two listings are the same book, in English or Chinese.',
    details:
      'Merchants list books; customers browse, buy and review them. A matching engine links listings of the same work, Chinese and English editions included, and treats a printed ISBN as a claim to be checked. One Cloudflare Worker serves both the React site and its API.',
    wont: 'take an ISBN’s word for it.',
    years: [2026, 2026],
    technologies: ['TypeScript', 'ConnectRPC', 'pgvector', 'React', 'Cloudflare Workers', 'Supabase', 'Workers AI'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/smart-bookstore',
    image: {
      src: '/assets/images/smart-bookstore.webp',
      alt: 'The shop: genres as book spines on a shelf, and under it books with their prices and stock.',
    },
    verified: '2026-12-31',
  },
  {
    id: 'bamazon',
    title: 'Bamazon',
    description: 'A shop with a cart, a stockroom and a page that shows the profit.',
    details:
      'Shoppers browse and check out, managers restock, and supervisors see profit by department. The cart holds only product IDs and quantities, and the server reads prices and stock again at every step, so a sale cannot oversell. Models turn plain requests into filters and rate how urgent a restock is. Each of them has plain code to fall back on.',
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
    verified: '2026-12-29',
  },
  {
    id: 'giftastic',
    title: 'GifTastic',
    description: 'Paste a message, get the right reaction GIF.',
    details:
      'A vision agent searches, looks at one frame of each promising clip, and picks one to three with reasons and alt text. So far it has only run with a scripted stand-in for the model. The live demo uses bundled clips with the agent switched off.',
    wont: 'let the model pick a clip it has not looked at. If it runs out of steps, plain code picks instead.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Vision LLM', 'SSE'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Gif-Tastic-Dynamic',
    image: {
      src: '/assets/images/giftastic.webp',
      alt: 'Three picks for a message, each with a reason. Scripted picks and test patterns stand in for the agent’s.',
      caption: 'Demo mode: scripted picks and test patterns, not the agent.',
    },
    verified: '2026-12-31',
  },
  {
    id: 'weft',
    title: 'Weft',
    description: 'Lets Claude file and search notes in your own Obsidian vault.',
    details:
      'Claude does the thinking and Weft does the rest. It files new notes in an inbox folder, searches the vault, and suggests links between notes that share rare words, in Chinese as well as English. It takes secrets, emails and phone numbers out of everything it writes or returns.',
    wont: 'overwrite a note. It does not touch the network either.',
    years: [2026, 2026],
    technologies: ['Python', 'MCP', 'uv', 'pytest'],
    tags: ['AI & Agents'],
    githubUrl: 'https://github.com/LuckyP86H/Weft',
    verified: '2026-12-29',
  },
  {
    id: 'clickster',
    title: 'Clickster',
    description: 'Click every card once. The board reshuffles after each click.',
    details:
      'Each click reshuffles the board, and a repeat click ends the run. Play Classic, Timed or Daily, where everyone gets the same deck. An agent can build a deck from any theme by searching Openverse, and an AI host reacts to streaks. Without API keys, everything falls back to a labelled demo mode.',
    wont: 'forgive a second click.',
    years: [2019, 2026],
    technologies: ['SvelteKit', 'TypeScript', 'Cloudflare Workers', 'Redis', 'AI agents'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/clicky-game',
    image: {
      src: '/assets/images/clickster.webp',
      alt: 'Twelve cartoon animal cards, with a score of 5 out of 12.',
    },
    verified: '2026-12-29',
  },
  {
    id: 'crystal-collector',
    title: 'Crystal Collector',
    short: 'Crystal',
    description: 'Add up four hidden numbers to hit a target exactly.',
    details:
      'Hit the target exactly with four crystals whose values stay hidden until clicked. The same rules run in the browser and in a Cloudflare Worker, which replays every submitted run, so the leaderboard only accepts wins the rules allow. A solver checks every daily board, and shows the shortest route at the end.',
    wont: 'deal a board you cannot win. In 2019 it sometimes did.',
    years: [2019, 2026],
    technologies: ['React', 'TypeScript', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Crystal-Collector',
    image: {
      src: '/assets/images/crystal-collector.webp',
      alt: 'A board with a target of 33, a score of 18 and four crystals, two of them still hidden.',
    },
    verified: '2026-12-29',
  },
  {
    id: 'letter-guess',
    title: 'Letter Guess',
    short: 'Letter',
    description: 'Guess one letter in five tries, alone or racing friends.',
    details:
      'The computer picks a letter and you get five tries. Play alone, play the same daily letter as everyone else, or open a room for friends, where the server picks each letter. The browser and the server share one set of game rules.',
    wont: 'let your friends peek at the letter.',
    years: [2019, 2026],
    technologies: ['SolidJS', 'TypeScript', 'Cloudflare Workers', 'Durable Objects', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Letter-Guess-Game',
    image: {
      src: '/assets/images/letter-guess.webp',
      alt: 'A solo game with three wrong guesses and two lives left.',
    },
    verified: '2026-12-31',
  },
  {
    id: 'walkwaitapp',
    title: 'WalkWaitApp',
    short: 'WalkWait',
    description: 'Stand at a Toronto bus stop and it tells you to walk, wait or call a cab.',
    details:
      'A team app from 2019. It compared Google’s walking time with a live prediction for the next bus, plus some random padding. Under 20 minutes on foot, the faster option won. At 20 or more it said wait, or cab if the buses were bunched up or none was due at your stop. I worked on the import of routes and stops, the favourites and the navigation bar. Teammates wrote the decision itself.',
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
    verified: '2026-12-29',
  },
  {
    id: 'trivia-game',
    title: 'Stack Quiz',
    short: 'Quiz',
    description: 'Twenty seconds a question on backend and data tools. What you miss comes back.',
    details:
      'The full game asks five questions a day, the same five for everyone, and ten at a time for practice. Each has a twenty-second clock. Its bank holds 46 on nine topics, from Python and queues to statistics and LLMs. Questions you miss come back later, spaced further apart each time you get them right.',
    wont: 'freeze when time runs out. The 2019 one did.',
    years: [2019, 2026],
    technologies: ['Vue 3', 'TypeScript', 'Pinia', 'Hono', 'Cloudflare Workers', 'D1'],
    tags: ['Games'],
    githubUrl: 'https://github.com/LuckyP86H/Trivia-Game',
    image: {
      src: '/assets/images/stack-quiz.webp',
      alt: 'A question about the chi-square test with four answers and 16 seconds left.',
    },
    verified: '2026-12-31',
  },
  {
    id: 'ill-hue-minate',
    title: 'illHUEminate',
    short: 'illHUE',
    description: 'Pick a colour from a photo and a Philips Hue bulb across the room turns that colour.',
    details:
      'A team project from 2019. A colour-tagging service turned a picture into swatches. Clicking one converted it to the coordinates Hue bulbs understand and sent it to the bulb over the home network, with a slider for brightness. The page still opens, but only a Hue bulb on your own network will answer it. I set up the project and its first page. Teammates wrote the colour code.',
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
