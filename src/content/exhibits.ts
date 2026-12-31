/**
 * The side projects with something to try on the front page, in the order of the list. The verb is
 * what a visitor does with it: "Crash it" on its entry in the list, "crash one" over the exhibits.
 */
export const exhibits = [
  { id: 'news-fit-to-scrape', verb: 'read' },
  { id: 'learning-celery', verb: 'crash' },
  { id: 'smart-bookstore', verb: 'fool' },
  { id: 'walkwaitapp', verb: 'ask' },
  { id: 'trivia-game', verb: 'play' },
  { id: 'ill-hue-minate', verb: 'paint' },
] as const;

/** Where a project's exhibit stands on the front page. */
export const exhibitAnchor = (id: string) => `try-${id}`;
