/**
 * Jobs, most recent first. This is the public record and nothing more: no teams, products or
 * internals. Side projects live in projects.json and are never mentioned here.
 */
export interface Job {
  org: string;
  role: string;
  period: string;
  about: string;
}

export const experience: Job[] = [
  {
    org: 'ZoomInfo',
    role: 'AI Engineer',
    period: '2026 to now',
    // Current work is named and left undescribed, on purpose.
    about: 'Conversational AI. The details stay at work.',
  },
  {
    org: 'Clari',
    role: 'Software Engineer',
    period: '2022 to 2026',
    about:
      'My users were other engineers. On one team I built the groundwork that new microservices start from. On another I went after the time everyone spends waiting for a build.',
  },
];

/** Events, under the heading "From the stands". A name and a link are all they need. */
export const events = [
  { name: 'BazelCon', href: 'https://events.linuxfoundation.org/archive/2025/bazelcon/' },
  { name: 'MongoDB.local Toronto', href: 'https://www.mongodb.com/events/mongodb-local/toronto' },
];
