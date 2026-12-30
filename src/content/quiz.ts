import type { Question } from '@lib/quiz';

/**
 * Six questions out of the 46 in the game's bank (src/data/bank.ts in LuckyP86H/Trivia-Game). The
 * words are the bank's own. Backticks mark code, and are added here where the bank has none.
 */
export const questions: Question[] = [
  {
    id: 'python-3',
    prompt: 'What is the classic bug in `def add(x, items=[]): items.append(x)`?',
    correct: 'The default list is created once and shared by every call',
    wrong: [
      '`items` is copied on every call',
      '`append` is not allowed on defaults',
      'The default is re-evaluated on every call',
    ],
    explanation:
      'Default values are evaluated once, when the function is defined. Use `None` and create the list inside.',
  },
  {
    id: 'queues-5',
    prompt:
      'With replication factor 3, `acks=all` and `min.insync.replicas=2`, when are producer writes rejected?',
    correct: 'When fewer than 2 replicas are in sync',
    wrong: [
      'When any replica is down',
      'When the leader is down for more than a second',
      'Never, writes are queued',
    ],
    explanation:
      'The broker refuses the write rather than risk losing it, trading availability for durability.',
  },
  {
    id: 'redis-2',
    prompt: 'Why is the `KEYS *` command discouraged in production?',
    correct: 'It is O(N) and blocks the single-threaded server; use `SCAN`',
    wrong: [
      'It deletes expired keys',
      'It returns values, which leaks data',
      'It only works on replicas',
    ],
    explanation: '`SCAN` iterates in small steps without freezing other clients.',
  },
  {
    id: 'sql-4',
    prompt: 'Which filter most likely cannot use a plain B-tree index on `created_at`?',
    correct: "`WHERE DATE(created_at) = '2026-10-25'`",
    wrong: [
      "`WHERE created_at >= '2026-10-25'`",
      "`WHERE created_at < '2026-10-26'`",
      '`ORDER BY created_at`',
    ],
    explanation:
      'Wrapping the column in a function hides it from the index. Use a range instead.',
  },
  {
    id: 'stats-ml-4',
    prompt: 'How should missing values be imputed to avoid data leakage?',
    correct: 'Compute the fill values from the training set only',
    wrong: [
      'From the whole dataset before splitting',
      'From the test set',
      'With a random value each time',
    ],
    explanation:
      'Anything learned from the test set, even a mean, leaks information into evaluation.',
  },
  {
    id: 'ai-2',
    prompt: 'What is the Model Context Protocol (MCP) for?',
    correct: 'A standard way for AI applications to connect to tools and data sources',
    wrong: [
      'A compression format for model weights',
      'A GPU scheduling API',
      'A prompt template language',
    ],
    explanation:
      'An MCP server exposes tools and resources once, and any MCP-capable client or agent can use them.',
  },
];
