#!/usr/bin/env node
/**
 * Puts projects on the site from their repositories.
 *
 *   npm run projects:add                       every public repository of mine with the topic "portfolio"
 *   npm run projects:add -- LuckyP86H/my-game  these ones, with or without the topic
 *
 * What an entry says comes from the first of these that has it:
 *
 *   1. portfolio.json at the root of the repository. Any of: title, short, category, description, wont,
 *      details, planned, technologies, team. It is written with the project, so it is right from the start.
 *   2. The entry that is here already. Running this again only brings in what portfolio.json changed.
 *   3. GitHub: the repository's name, description and topics, and the tools in its manifest.
 *
 * A new project goes to the top of the list. The pictures are drawn by `npm run projects:pictures`,
 * which `npm run projects:add` runs next. --summary <file> writes down what happened, for the pull
 * request (.github/workflows/projects.yml).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { faults, file, fileIn, load, save, search } from './lib/projects.mjs';

const OWNER = 'LuckyP86H';
const FROM_REPO = ['title', 'short', 'category', 'description', 'wont', 'details', 'planned', 'technologies', 'team'];

const args = process.argv.slice(2);
const at = args.indexOf('--summary');
const [, summary] = at < 0 ? [] : args.splice(at, 2);

/** Manifest names, and what the site calls them. */
const NAMES = {
  next: 'Next.js', react: 'React', svelte: 'SvelteKit', 'solid-js': 'SolidJS', vue: 'Vue 3', astro: 'Astro',
  typescript: 'TypeScript', hono: 'Hono', zod: 'Zod', wrangler: 'Cloudflare Workers', ai: 'Vercel AI SDK',
  '@anthropic-ai/sdk': 'Claude API', '@modelcontextprotocol/sdk': 'MCP', '@temporalio/client': 'Temporal',
  '@supabase/supabase-js': 'Supabase', express: 'Express', redis: 'Redis', ioredis: 'Redis', pg: 'PostgreSQL',
  kafkajs: 'Kafka', '@playwright/test': 'Playwright',
  anthropic: 'Claude API', mcp: 'MCP', fastmcp: 'MCP', celery: 'Celery', fastapi: 'FastAPI', temporalio: 'Temporal',
  psycopg: 'PostgreSQL', pytest: 'pytest', pika: 'RabbitMQ', 'kafka-python': 'Kafka', pgvector: 'pgvector',
}; // prettier-ignore

/** Words that show up in a name, a description or topics, and the category they point to. */
const HINTS = [
  ['Games', /\b(games?|quiz|puzzle|play)\b/i],
  ['AI & Agents', /\b(ai|agents?|agentic|llms?|rag|mcp|claude|gpt)\b/i],
  ['Backend & Systems', /\b(backend|queue|worker|pipeline|distributed|server|api|cli|infra)\b/i],
];

async function toolsOf(repo, language) {
  const tools = [];
  const manifest = await fileIn(repo, 'package.json');
  if (manifest) {
    try {
      const { dependencies, devDependencies } = JSON.parse(manifest);
      tools.push(...Object.keys({ ...dependencies, ...devDependencies }));
    } catch {
      console.warn(`${repo}: its package.json could not be read, so its tools were not looked up.`);
    }
  }
  const python = `${(await fileIn(repo, 'pyproject.toml')) ?? ''}\n${(await fileIn(repo, 'requirements.txt')) ?? ''}`;
  tools.push(...[...python.matchAll(/^[\s"']*([a-z][a-z0-9_-]*)(?=[\s"'[<>=~!,;]|$)/gim)].map(([, name]) => name.toLowerCase()));
  const known = tools.filter((tool) => Object.hasOwn(NAMES, tool)).map((tool) => NAMES[tool]);
  return [...new Set([...(language && !['HTML', 'CSS'].includes(language) ? [language] : []), ...known])].slice(0, 7);
}

/** "my-new_game" as a title: "My new game". */
const titleOf = (name) => name.replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
const sentence = (words) => words.trim().replace(/^./, (c) => c.toUpperCase()).replace(/[^.!?]$/, '$&.');
const pick = (from, fields) => Object.fromEntries(fields.filter((key) => from[key] !== undefined).map((key) => [key, from[key]]));

const repos = await search(args.length ? args.map((name) => `repo:${name}`).join('+') : `user:${OWNER}+topic:portfolio`);
let failed = false;
for (const name of args) {
  if (!repos.some((repo) => repo.full_name.toLowerCase() === name.toLowerCase())) {
    console.error(`${name} was not found. It has to be public, and a new one can take a few minutes to be searchable.`);
    failed = true;
  }
}

const projects = load();
const notes = [];
for (const repo of repos.filter((r) => !r.private && !r.archived)) {
  const here = projects.findIndex((p) => p.repo.toLowerCase() === repo.full_name.toLowerCase());
  const before = projects[here];
  let own = {};
  try {
    own = pick(JSON.parse((await fileIn(repo.full_name, 'portfolio.json')) ?? '{}'), FROM_REPO);
  } catch (error) {
    notes.push(`- **${repo.full_name}**: its portfolio.json could not be read (${error.message}), so it was left out.`);
    continue;
  }
  const about = [repo.name, repo.description, ...(repo.topics ?? [])].join(' ').replace(/[-_]/g, ' ');
  const guess = before ?? {
    id: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    repo: repo.full_name,
    title: titleOf(repo.name),
    category: HINTS.find(([, words]) => words.test(about))?.[0] ?? 'Web Apps',
    description: sentence(repo.description || `${titleOf(repo.name)}, a side project`),
    technologies: own.technologies ?? (await toolsOf(repo.full_name, repo.language)),
  };
  const entry = { ...guess, ...own };
  if (before && JSON.stringify(pick(before, FROM_REPO)) === JSON.stringify(pick(entry, FROM_REPO))) continue;
  entry.verified = new Date().toISOString().slice(0, 10);

  // Beside the others, so that an id or a repository that is taken shows here and not when all are saved.
  const wrong = faults([...projects.filter((_, i) => i !== here), entry]);
  if (wrong.length) {
    notes.push(`- **${repo.full_name}** was left out:`, ...wrong.map((fault) => `  - ${fault}`));
    failed = true;
    continue;
  }
  if (before) projects[here] = entry;
  else projects.unshift(entry);

  notes.push(`- **${entry.title}** (\`${entry.id}\`) ${before ? 'was updated from its portfolio.json.' : 'is new.'}`);
  if (!before) {
    const guessed = ['title', 'category', 'description', 'technologies'].filter((key) => !own[key]);
    if (guessed.length) notes.push(`  - Taken from GitHub, so worth a read: ${guessed.join(', ')}.`);
    const empty = ['wont', 'details'].filter((key) => !entry[key]);
    if (empty.length) notes.push(`  - Not written, so not on the page: ${empty.join(', ')}.`);
    if (!repo.homepage) notes.push('  - No live demo. Fill in Website on GitHub and the link appears.');
    const kit = JSON.parse(readFileSync(file('src/content/kit.json'), 'utf8')).flatMap(({ tools }) => tools);
    const uncounted = entry.technologies.filter((tool) => !kit.includes(tool));
    if (uncounted.length) notes.push(`  - In no row of the kit bag (kit.json): ${uncounted.join(', ')}.`);
  }
}

const changed = JSON.stringify(projects) !== JSON.stringify(load());
if (changed) save(projects);
const report = notes.length ? notes.join('\n') : 'Nothing to add or update.';
console.log(report);
if (summary) writeFileSync(summary, `${report}\n`);
// One bad entry does not hold up the others.
if (failed && !changed) process.exitCode = 1;
