/**
 * Skills, organised by what they are used for. There are no self-scored levels: each area
 * points at examples, either a job or projects a visitor can open. An example shows the area;
 * it does not claim that every tool listed was used there.
 *
 * `projects` holds ids from projects.ts and `work` holds employer names from
 * experience.ts. One that does not exist fails the build (see SkillsPanel), so a renamed
 * or removed project or job cannot leave a dead link here.
 */
export interface SkillArea {
  name: string;
  tools: string[];
  /** Employers from experience.ts with work in this area. */
  work?: string[];
  /** Project ids that show it, strongest first. */
  projects?: string[];
}

export const skillAreas: SkillArea[] = [
  {
    name: 'AI & Agents',
    tools: ['Tool-calling agents', 'MCP', 'RAG', 'Embeddings', 'LLM evaluation gates'],
    work: ['ZoomInfo'],
    projects: ['news-fit-to-scrape', 'giftastic', 'weft'],
  },
  {
    name: 'Backend & Workflows',
    tools: ['Java', 'Spring Boot', 'Python', 'FastAPI', 'ConnectRPC', 'Temporal', 'Celery', 'RabbitMQ'],
    work: ['Clari'],
    projects: ['celery-call-pipeline', 'news-fit-to-scrape'],
  },
  {
    name: 'Data',
    tools: ['SQL', 'PostgreSQL', 'pgvector', 'MongoDB', 'DynamoDB', 'Redis'],
    work: ['Clari'],
    projects: ['smart-bookstore', 'celery-call-pipeline'],
  },
  {
    name: 'Full-stack Web',
    tools: ['TypeScript', 'React', 'Next.js', 'SvelteKit', 'Astro', 'Cloudflare Workers'],
    projects: ['bamazon', 'news-fit-to-scrape', 'giftastic', 'letter-guess', 'crystal-collector'],
  },
  {
    name: 'Build & Infrastructure',
    tools: ['Bazel', 'Gradle', 'Docker', 'Kubernetes', 'GitHub Actions', 'AWS'],
    work: ['Clari'],
    projects: ['celery-call-pipeline'],
  },
];
