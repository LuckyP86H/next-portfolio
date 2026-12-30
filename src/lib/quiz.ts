/**
 * The rules of Stack Quiz, ported from the game itself (src/engine/quiz.ts and random.ts in
 * LuckyP86H/Trivia-Game). A quiz goes in and the next quiz comes out, so the clock running out is
 * one more state and not something the page has to remember to handle.
 */
export const SECONDS = 20;
const TIME_LIMIT_MS = SECONDS * 1000;
/** One tick never counts for more than this, so a page that was asleep does not lose its time. */
const MAX_TICK_MS = 250;
const BASE_POINTS = 100;
const MAX_SPEED_BONUS = 50;
const MAX_STREAK_BONUS = 50;
const STREAK_STEP = 10;

export type Question = {
  id: string;
  prompt: string;
  correct: string;
  wrong: [string, string, string];
  explanation: string;
};

export type Round = {
  question: Question;
  /** The four answers in the order shown. */
  choices: string[];
};

export type Answer = {
  /** Index into the round's choices, or null when time ran out. */
  choice: number | null;
  correct: boolean;
  points: number;
};

export type Quiz = {
  rounds: Round[];
  index: number;
  phase: 'answering' | 'feedback' | 'done';
  remainingMs: number;
  answers: Answer[];
  streak: number;
};

/** Fisher-Yates on a copy. */
function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function startQuiz(questions: Question[], random: () => number): Quiz {
  return {
    rounds: questions.map((question) => ({
      question,
      choices: shuffle([question.correct, ...question.wrong], random),
    })),
    index: 0,
    phase: 'answering',
    remainingMs: TIME_LIMIT_MS,
    answers: [],
    streak: 0,
  };
}

function pointsFor(remainingMs: number, streakBefore: number): number {
  const speed = Math.floor((MAX_SPEED_BONUS * remainingMs) / TIME_LIMIT_MS);
  return BASE_POINTS + speed + Math.min(streakBefore * STREAK_STEP, MAX_STREAK_BONUS);
}

function record(quiz: Quiz, choice: number | null): Quiz {
  const { question, choices } = quiz.rounds[quiz.index];
  const correct = choice !== null && choices[choice] === question.correct;
  const points = correct ? pointsFor(quiz.remainingMs, quiz.streak) : 0;
  return {
    ...quiz,
    phase: 'feedback',
    answers: [...quiz.answers, { choice, correct, points }],
    streak: correct ? quiz.streak + 1 : 0,
  };
}

/** The player picked an answer. Ignored unless a question is open and has that answer. */
export function answer(quiz: Quiz, choice: number): Quiz {
  if (quiz.phase !== 'answering' || !(choice in quiz.rounds[quiz.index].choices)) return quiz;
  return record(quiz, choice);
}

/** Time passed. At zero the question counts as unanswered and moves to feedback. */
export function tick(quiz: Quiz, elapsedMs: number): Quiz {
  if (quiz.phase !== 'answering' || elapsedMs <= 0) return quiz;
  const remainingMs = Math.max(0, quiz.remainingMs - Math.min(elapsedMs, MAX_TICK_MS));
  const next = { ...quiz, remainingMs };
  return remainingMs === 0 ? record(next, null) : next;
}

/** Leave the feedback: show the next question, or finish. */
export function next(quiz: Quiz): Quiz {
  if (quiz.phase !== 'feedback') return quiz;
  const index = quiz.index + 1;
  return index === quiz.rounds.length
    ? { ...quiz, phase: 'done' }
    : { ...quiz, index, phase: 'answering', remainingMs: TIME_LIMIT_MS };
}

export const secondsLeft = (quiz: Quiz) => Math.ceil(quiz.remainingMs / 1000);

export function summarize(answers: Answer[]) {
  const right = answers.filter((a) => a.correct).length;
  const unanswered = answers.filter((a) => a.choice === null).length;
  return {
    points: answers.reduce((sum, a) => sum + a.points, 0),
    right,
    wrong: answers.length - right - unanswered,
    unanswered,
    /** Counted from one, and zero when every question was answered. */
    firstUnanswered: answers.findIndex((a) => a.choice === null) + 1,
  };
}
