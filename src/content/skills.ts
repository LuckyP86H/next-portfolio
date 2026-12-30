import { projects } from '@content/projects';

/** Names from the `technologies` in projects.ts, gathered into what they are for. */
const KINDS: { name: string; tools: string[] }[] = [
  { name: 'Web frameworks', tools: ['React', 'Next.js', 'SvelteKit', 'SolidJS', 'Vue 3', 'Astro'] },
  { name: 'TypeScript', tools: ['TypeScript'] },
  { name: 'Cloudflare Workers', tools: ['Cloudflare Workers', 'Durable Objects', 'Workers AI'] },
  { name: 'SQL databases', tools: ['D1', 'PostgreSQL', 'pgvector', 'SQLite', 'MySQL'] },
  { name: 'Models and agents', tools: ['AI agents', 'MCP', 'LLM', 'Vision LLM', 'Vercel AI SDK', 'Workers AI'] },
  { name: 'Python', tools: ['Python', 'FastAPI', 'pytest'] },
  { name: 'Queues and workflows', tools: ['Temporal', 'Celery', 'RabbitMQ'] },
  { name: 'Redis', tools: ['Redis'] },
];

/**
 * Which projects use each kind of tool, most used first. It is counted from the projects, so nobody
 * has to give themselves a score, and it changes when they do.
 */
export const kitBag = KINDS.map(({ name, tools }) => ({
  name,
  // A kind that is one tool does not need to be named twice.
  tools: tools.filter((tool) => tool !== name && projects.some((p) => p.technologies.includes(tool))),
  used: projects.map((p) => p.technologies.some((tool) => tools.includes(tool))),
})).sort((a, b) => b.used.filter(Boolean).length - a.used.filter(Boolean).length);

/** Tools that none of the projects here happen to use. */
export const alsoPacked = ['Java', 'Spring Boot', 'MongoDB', 'DynamoDB', 'Bazel', 'Gradle', 'Kubernetes', 'AWS'];
