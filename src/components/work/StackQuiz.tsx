'use client';

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { ExhibitLinks, ExhibitTitle } from '@components/work/Exhibit';
import { questions } from '@content/quiz';
import {
  answer,
  next,
  SECONDS,
  secondsLeft,
  startQuiz,
  summarize,
  tick,
  type Answer,
  type Question,
  type Quiz,
} from '@lib/quiz';
import css from './StackQuiz.module.css';

const TICK_MS = 100;
const LOW = 5;

/**
 * The 2019 script wrote the seconds before it took one away, so its clock ran out showing 1. After
 * an answer it waited three seconds and moved on. After running out of time it only waited. This is
 * that wait, the first part of it in silence.
 */
const WAIT_MS = 3000;
const SILENCE_MS = 1200;
const STOPPED = 'The 2019 game froze here, with the 1 still showing.';
const FULL_GAME = 'The full game has 40 more. What you miss comes back.';

/** The second click of a double click lands on whatever the first one brought up, unread. */
const isSecond = (event: MouseEvent) => event.detail > 1;

/** Brings the whole exhibit on screen, or its top where the screen is too short for all of it. */
function show(field: HTMLElement) {
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  field.scrollIntoView({ block: field.getBoundingClientRect().top < header ? 'start' : 'nearest' });
}

const plain = (text: string) => text.replaceAll('`', '');

function verdict({ choice, correct, points }: Answer) {
  if (choice === null) return 'No answer, no points.';
  return correct ? `Right, ${points} points.` : 'Not quite, no points.';
}

/** Backticks in the content mark code. A word of it, with any comma after it, stays in one piece. */
function Prose({ children }: { children: string }) {
  return children.split(/`([^`]+)`(\S*)/).map((part, i, all) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    return part.split(' ').map((word, j, words) => (
      <Fragment key={`${i}.${j}`}>
        {j > 0 && ' '}
        <span className={css.word}>
          <code>{word}</code>
          {j === words.length - 1 && all[i + 1]}
        </span>
      </Fragment>
    ));
  });
}

function Mark({ right }: { right: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden focusable="false" className={css.mark}>
      <path d={right ? 'M1.5 9 6 13.5 14.5 2.5' : 'M2.5 2.5l11 11M13.5 2.5l-11 11'} />
    </svg>
  );
}

/** What stands in a row: an answer behind its number, or behind a tick or a cross. */
function Line({ mark, text }: { mark: number | 'right' | 'wrong'; text: string }) {
  if (typeof mark === 'number') {
    return (
      <>
        <b aria-hidden>{mark}</b>
        <span>
          <Prose>{text}</Prose>
        </span>
      </>
    );
  }
  return (
    <>
      <Mark right={mark === 'right'} />
      <span>
        <span className="sr-only">{mark === 'right' ? 'Right answer: ' : 'Your answer: '}</span>
        <Prose>{text}</Prose>
      </span>
    </>
  );
}

function Choices({ choices, dead, onPick }: {
  choices: string[];
  dead?: boolean;
  onPick?: (choice: number) => void;
}) {
  return (
    <ol aria-label="Answers" className={css.rows}>
      {choices.map((choice, i) => (
        <li key={choice}>
          <button
            type="button"
            onClick={(event) => !isSecond(event) && onPick?.(i)}
            aria-keyshortcuts={String(i + 1)}
            aria-disabled={dead || undefined}
            className={css.row}
          >
            <Line mark={i + 1} text={choice} />
          </button>
        </li>
      ))}
    </ol>
  );
}

function Outcome({ question, result, yours }: { question: Question; result: string; yours?: string }) {
  return (
    <>
      <ul className={css.rows}>
        <li className={`${css.row} ${css.right}`}>
          <Line mark="right" text={question.correct} />
        </li>
        {yours && (
          <li className={css.row}>
            <Line mark="wrong" text={yours} />
          </li>
        )}
      </ul>
      <p>
        <b>{result}</b> <Prose>{question.explanation}</Prose>
      </p>
    </>
  );
}

function Card({ prompt, focus, children }: {
  prompt: string;
  focus?: RefObject<HTMLParagraphElement | null>;
  children: ReactNode;
}) {
  return (
    <div className={css.card}>
      <p ref={focus} tabIndex={focus && -1} className={css.lead}>
        <Prose>{prompt}</Prose>
      </p>
      {children}
    </div>
  );
}

/** Every question, asked and answered, laid out unseen: the exhibit starts as tall as it will get. */
const ROOM = questions.map((question) => (
  <Fragment key={question.id}>
    <Card prompt={question.prompt}>
      <Choices choices={[question.correct, ...question.wrong]} />
    </Card>
    <Card prompt={question.prompt}>
      <Outcome
        question={question}
        result="Not quite, no points."
        yours={question.wrong.reduce((a, b) => (b.length > a.length ? b : a))}
      />
    </Card>
  </Fragment>
));

export default function StackQuiz() {
  const [quiz, setQuiz] = useState<Quiz>();
  // Since the clock ran out: nothing has moved, it has said why, it has carried on.
  const [since, setSince] = useState<'still' | 'said' | 'on'>('still');
  const [watched, setWatched] = useState(true);

  const field = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLParagraphElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const pending = useRef<{ target: RefObject<HTMLElement | null>; still: boolean } | null>(null);

  const round = quiz?.rounds[quiz.index];
  const given = quiz?.phase === 'feedback' ? quiz.answers[quiz.index] : undefined;
  const timedOut = given?.choice === null;
  const frozen = timedOut && since !== 'on';
  const told = given && !frozen;
  const done = quiz?.phase === 'done';
  const waiting = !quiz || done;
  const running = quiz?.phase === 'answering' && watched;
  const left = waiting ? SECONDS : frozen ? 1 : secondsLeft(quiz);
  const low = left <= LOW && !told;

  useEffect(() => {
    let inView = true;
    const update = () => setWatched(inView && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      update();
    });
    observer.observe(field.current!);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const elapsed = now - last;
      last = now;
      setQuiz((current) => current && tick(current, elapsed));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  useLayoutEffect(() => {
    if (!timedOut) return;
    const carryOn = () => {
      // Nobody pressed anything, so the focus moves only if it is in here, and the page stays put.
      if (field.current!.contains(document.activeElement)) pending.current = { target: action, still: true };
      setSince('on');
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return carryOn();
    const said = setTimeout(() => setSince('said'), SILENCE_MS);
    const on = setTimeout(carryOn, WAIT_MS);
    return () => {
      clearTimeout(said);
      clearTimeout(on);
    };
  }, [timedOut]);

  // The focus waits here until the thing it goes to is on the page.
  useLayoutEffect(() => {
    const move = pending.current;
    if (!move?.target.current) return;
    move.target.current.focus({ preventScroll: move.still });
    pending.current = null;
  });

  const go = (to: Quiz, target: RefObject<HTMLElement | null>, still = true) => {
    setQuiz(to);
    setSince('still');
    pending.current = { target, still };
  };
  const ask = (to: Quiz) => {
    go(to, prompt);
    show(field.current!);
  };
  const start = () => ask(startQuiz(questions, Math.random));
  const advance = () => {
    if (!quiz) return;
    const after = next(quiz);
    if (after.phase === 'done') go(after, action);
    else ask(after);
  };
  const pick = (choice: number) => {
    if (!quiz) return;
    const answered = answer(quiz, choice);
    if (answered !== quiz) go(answered, action, false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    pick(Number(event.key) - 1);
  };

  const sum = summarize(quiz?.answers ?? []);
  const number = (quiz?.index ?? 0) + 1;
  // Let a second one run out, and the old game has not moved since the first.
  const stopped = sum.unanswered > 1 ? `The 2019 game is still on question ${sum.firstUnanswered}.` : STOPPED;

  let aside = 'Pick an answer or press its number.';
  if (done) aside = FULL_GAME;
  else if (timedOut && since !== 'still') aside = stopped;
  else if (quiz) aside = `Question ${number} of ${questions.length}. ${sum.points} points.`;

  let label = 'Start the clock';
  if (done) label = 'Play again';
  else if (quiz) label = number < questions.length ? 'Next question' : 'See the total';

  let news = low ? 'Five seconds left.' : '';
  if (done) {
    news = `${sum.points} points. ${sum.right} right, ${sum.wrong} wrong, ${sum.unanswered} out of time.`;
  } else if (told && round) {
    const { correct, explanation } = round.question;
    news = [
      timedOut && aside,
      verdict(given),
      !given.correct && `The answer: ${plain(correct)}.`,
      plain(explanation),
    ]
      .filter(Boolean)
      .join(' ');
  }

  return (
    <article className={css.exhibit}>
      <ExhibitTitle id="trivia-game" small />
      <p className="mt-xs">
        In 2019 this game froze whenever time ran out. The 2026 rebuild carries on.
        <span className="needs-js"> Sit out the twenty seconds and see.</span>
      </p>
      <div
        ref={field}
        role="group"
        aria-label="Play Stack Quiz"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={`on-court ${css.field}`}
      >
        <div className={css.play}>
          <div
            className={`${css.clock} ${waiting ? css.waiting : told ? css.stopped : ''} ${low ? css.low : ''}`}
            style={{ '--left': left } as CSSProperties}
          >
            {Array.from({ length: SECONDS }, (_, i) => (
              <i key={i} className={i < left ? '' : css.out} style={{ '--i': i } as CSSProperties} />
            ))}
            <p role="timer" className={css.seconds}>
              <span className="sr-only">Seconds left: </span>
              <b key={left}>{left}</b>
            </p>
          </div>
          <div className={css.cards}>
            <div aria-hidden className={`needs-js ${css.room}`}>
              {ROOM}
            </div>
            <div className="needs-js">
              {!quiz && (
                <div className={css.card}>
                  <p className={css.lead}>Six questions, twenty seconds each.</p>
                  <ul className={css.prices}>
                    <li>
                      <b>100</b> for a right answer
                    </li>
                    <li>
                      <b>+50</b> at most, for speed
                    </li>
                    <li>
                      <b>+10</b> for each right answer in a row before it
                    </li>
                    <li>
                      <b>0</b> for letting the clock run out (recommended)
                    </li>
                  </ul>
                </div>
              )}
              {!waiting && round && (
                <Card prompt={round.question.prompt} focus={prompt}>
                  {told ? (
                    <Outcome
                      question={round.question}
                      result={verdict(given)}
                      yours={given.choice === null || given.correct ? undefined : round.choices[given.choice]}
                    />
                  ) : (
                    <Choices choices={round.choices} dead={frozen} onPick={pick} />
                  )}
                </Card>
              )}
              {quiz && done && (
                <div className={css.card}>
                  <p className={css.total}>{sum.points} points</p>
                  <ol className={css.sheet}>
                    {quiz.answers.map((each, i) => (
                      <li key={quiz.rounds[i].question.id} className={each.correct ? css.right : ''}>
                        <span className="sr-only">{verdict(each)}</span>
                        <span aria-hidden>
                          {each.correct ? each.points : each.choice !== null && <Mark right={false} />}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p>
                    {sum.unanswered
                      ? `In 2019 you would still be on question ${sum.firstUnanswered}.`
                      : 'The clock never reached zero. Next time, let it.'}
                  </p>
                </div>
              )}
            </div>
            <div className="no-js">
              <Card prompt={questions[0].prompt}>
                <ol className={css.rows}>
                  <li className={`${css.row} ${css.right}`}>
                    <Line mark="right" text={questions[0].correct} />
                  </li>
                  {questions[0].wrong.map((choice, i) => (
                    <li key={choice} className={css.row}>
                      <Line mark={i + 2} text={choice} />
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          </div>
        </div>
        <div className={css.floor}>
          <p className="no-js">
            <Prose>{questions[0].explanation}</Prose>
          </p>
          <div className={`needs-js ${css.say}`}>
            {[STOPPED, FULL_GAME].map((text) => (
              <p key={text} aria-hidden className={css.unseen}>
                {text}
              </p>
            ))}
            <p>{aside}</p>
          </div>
          <div className={`needs-js ${css.action}`}>
            {(waiting || told) && (
              <button
                ref={action}
                type="button"
                onClick={(event) => !isSecond(event) && (waiting ? start : advance)()}
                className="btn btn-primary"
              >
                {label}
              </button>
            )}
          </div>
        </div>
        <p role="status" className="sr-only">
          {news}
        </p>
      </div>
      <ExhibitLinks id="trivia-game" />
    </article>
  );
}
