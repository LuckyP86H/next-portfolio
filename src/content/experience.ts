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
    role: 'AI Engineer',
    period: '2026 to now',
    // Current work is left undescribed on purpose.
    points: ['The details stay at work.'],
  },
  {
    org: 'Clari',
    role: 'Software Engineer',
    period: '2022 to 2026',
    points: [
      'Built a reusable, self-service template for creating new backend services end-to-end.',
      'Delivered feature flags as a platform service with server-side SDK integration, a DynamoDB segment cache, event-driven webhooks, and code-reference tooling to track flag usage.',
      'Set up Bazel distributed builds and a custom Java toolchain for a large core monolith.',
      'Built a Bazel remote cache as part of the team’s build-velocity work.',
    ],
  },
];

export const conferences =
  'Went to BazelCon 2025, on large-scale build systems and practices across the Bazel ecosystem, and ' +
  'MongoDB.local Toronto 2024, on Atlas Vector Search and multi-cloud architecture patterns.';
