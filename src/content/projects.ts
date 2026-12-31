import data from './projects.json';
import { basePath } from './site';

/**
 * The side projects, strongest first. None of them is, or describes, work for an employer.
 *
 * They are kept in projects.json, one entry each, and everything else follows from an entry: its
 * place in the list, its column in the kit bag, its page, and the text version. `npm run
 * projects:add` writes entries (README, "Add a project"), and every build checks them
 * (scripts/lib/projects.mjs).
 */
export interface Project {
  /** Its address: /projects/<id>. */
  id: string;
  /** "owner/name" on GitHub. The link to its live demo is that repository's Website (src/lib/github.ts). */
  repo: string;
  title: string;
  /** For tight places, such as a column head. Left out when the title is short already. */
  short?: string;
  /** One of `projectCategories`. */
  category: string;
  /** One sentence. */
  description: string;
  /** Finishes the sentence "It won't": a limit the project keeps, checked in its repository. */
  wont?: string;
  /** One paragraph on how it works. */
  details?: string;
  /** What comes next. The page says that none of it is built yet, so what is built moves out of here. */
  planned?: { about: string; parts?: Record<string, string[]> };
  technologies: string[];
  /** Everyone else who built it, as the repository credits them. */
  team?: string[];
  /** Only for a repository whose Website on GitHub is empty. */
  liveUrl?: string;
  /** A 16:10 screenshot of the real thing, and what it shows. The caption is for what it does not. */
  image?: { src: string; alt: string; caption?: string };
  /** The day the entry was last read against its repository, for `npm run projects:check`. */
  verified?: string;
}

export const projects = data as Project[];

export const codeOf = ({ repo }: Project) => `https://github.com/${repo}`;

/** Each project has a page of its own. */
export const projectPath = (id: string) => `${basePath}/projects/${id}`;

/** A project by id. A renamed or removed one fails the build instead of leaving a dead link. */
export function projectById(id: string) {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`no project "${id}" in projects.json`);
  return project;
}

/**
 * What a project is, whatever it is built with. "All" is the filter's, and every project has exactly
 * one of the others.
 *
 *  - AI & Agents:       LLM agents, RAG and MCP are the point of the project.
 *  - Games:             playable games, whatever the stack.
 *  - Backend & Systems: services, queues and labs for learning how they fail.
 *  - Web Apps:          product-style apps where the UI and full stack are the point.
 */
export const projectCategories = ['All', 'AI & Agents', 'Games', 'Backend & Systems', 'Web Apps'];
