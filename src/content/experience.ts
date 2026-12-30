/**
 * Jobs, most recent first. This is the public record and nothing more: no teams, products or
 * internals. Side projects live in projects.ts and are never mentioned here.
 */
export interface Job {
  org: string;
  role: string;
  period: string;
  points: string[];
}

export const experience: Job[] = [
  {
    org: 'ZoomInfo',
    role: 'Software Engineer',
    period: '2026 to now',
    // Current work is left undescribed on purpose.
    points: ['Conversational AI. The details stay at work.'],
  },
  {
    org: 'Clari',
    role: 'Software Engineer',
    period: '2022 to 2026',
    points: [
      'Built a self-service template for starting new backend services.',
      'Built feature flags as a shared service, with tooling that shows where each flag is used.',
      'Set up distributed Bazel builds and a custom Java toolchain for a large codebase.',
      'Built a remote cache for those builds.',
    ],
  },
];

export const conferences = 'Went to BazelCon 2025 and MongoDB.local Toronto 2024.';
