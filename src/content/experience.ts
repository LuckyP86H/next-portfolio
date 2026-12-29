/**
 * Jobs (most recent first) and conferences for the "Experience" panel. Keep each entry to a
 * few short points; the panel is a log, not a résumé.
 */

export interface Job {
  role: string;
  org: string;
  period: string;
  current?: boolean;
  points: string[];
}

export const experience: Job[] = [
  {
    role: 'Software Engineer',
    org: 'ZoomInfo',
    period: '2026 – Present',
    current: true,
    points: [
      'Building AI Platform capabilities for next-generation conversation intelligence, including agentic task scheduling and scalable data ingestion and streaming.',
    ],
  },
  {
    role: 'Software Engineer',
    org: 'Clari',
    period: '2022 – 2026',
    points: [
      // Service Foundations
      'Built a reusable, self-service template for creating new backend services end-to-end.',
      'Delivered feature flags as a platform service with server-side SDK integration, event-driven webhooks, and code-reference tooling to track flag usage.',
      // Developer Experience
      'Set up Bazel distributed builds and a custom Java toolchain for a large core monolith.',
      "Built a Bazel remote cache as part of the team's build-velocity work.",
    ],
  },
];

export const conferences: { name: string; year: string; note: string }[] = [
  {
    name: 'BazelCon',
    year: '2025',
    note: 'Expanded my understanding of large-scale build systems and practices across the Bazel ecosystem.',
  },
  {
    name: 'MongoDB.local Toronto',
    year: '2024',
    note: 'Explored Atlas Vector Search and multi-cloud architecture patterns with MongoDB Atlas.',
  },
];
