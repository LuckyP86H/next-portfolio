import kinds from '@content/kit.json';
import { projects } from '@content/projects';

/**
 * Which projects use each kind of tool, most used first. It is counted from the `technologies` in
 * projects.json, so nobody has to give themselves a score, and a new project fills its own column.
 */
export const kitBag = kinds
  .map(({ name, tools }) => ({
    name,
    // A kind that is one tool does not need to be named twice.
    tools: tools.filter((tool) => tool !== name && projects.some((p) => p.technologies.includes(tool))),
    used: projects.map((p) => p.technologies.some((tool) => tools.includes(tool))),
  }))
  .filter(({ used }) => used.includes(true))
  .sort((a, b) => b.used.filter(Boolean).length - a.used.filter(Boolean).length);

/** The rest of the bag: tools that no side project has needed so far. */
export const alsoPacked = ['Java', 'Spring Boot', 'MongoDB', 'DynamoDB', 'Bazel', 'Gradle', 'Kubernetes', 'AWS'].filter(
  (tool) => !projects.some((p) => p.technologies.includes(tool))
);
