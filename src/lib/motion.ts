'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';
import { still } from '@lib/still';

/**
 * Everything that moves here moves to say something, and one kind of motion says the same thing
 * wherever it is used:
 *
 *   glide   the same thing in a new place: a filtered list, the mark on a choice, a cover on its way
 *           to its page (globals.css)
 *   thump   the answer changed, and this is the new one
 *   fade    the same thing in another light: a theme (theme.ts), a language, what is pointed at
 *   flight  a shuttle, in real time, by the physics in flight.ts
 *   tick    time passing: the clock of the quiz, the replay of the crash
 *
 * It is all transforms and opacity, it never holds a click up, and it is left out for visitors who
 * ask for less motion. Things are then simply where they end up.
 */

/** The same curve as --ease-out in tokens.css. */
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** From one box to another, for something that already stands in the second. */
const glide = (from: DOMRect, to: DOMRect): Keyframe[] => [
  {
    transform:
      `translate(${from.x - to.x}px, ${from.y - to.y}px) ` +
      `scale(${from.width / to.width}, ${from.height / to.height})`,
  },
  { transform: 'none' },
];

/**
 * The mark on the chosen one of several slides over from the one chosen before. `chosen` is a
 * selector for it inside `box`, and the mark is its ::before.
 */
export function useMark(box: RefObject<HTMLElement | null>, chosen: string) {
  const last = useRef<Element | null>(null);
  useLayoutEffect(() => {
    const [from, to] = [last.current, box.current?.querySelector(chosen) ?? null];
    last.current = to;
    if (!from || !to || from === to || still()) return;
    to.animate(glide(from.getBoundingClientRect(), to.getBoundingClientRect()), {
      duration: 260,
      easing: EASE,
      pseudoElement: '::before',
    });
  });
}

/**
 * Call what this returns right before a list changes. What was on the screen glides to its new place.
 * The rest fades in, because nobody has seen it anywhere else. It starts partly there, or the screen
 * would be blank for a moment.
 */
export function useGlide(list: RefObject<HTMLElement | null>) {
  const before = useRef<Map<Element, DOMRect>>(null);
  useLayoutEffect(() => {
    const places = before.current;
    before.current = null;
    if (!places || !list.current || still()) return;
    const items = [...list.current.children];
    // One that is still on its way starts again from where it has got to.
    items.forEach((item) => item.getAnimations().forEach((animation) => animation.cancel()));
    const now = items.map((item) => item.getBoundingClientRect());
    items.forEach((item, i) => {
      const from = places.get(item);
      if (!from) item.animate({ opacity: [0.3, 1] }, { duration: 260, easing: 'ease-out' });
      else if (from.x !== now[i].x || from.y !== now[i].y) {
        // Its row may have grown or shrunk with its neighbours. That is no reason to stretch it.
        const same = new DOMRect(from.x, from.y, now[i].width, now[i].height);
        item.animate(glide(same, now[i]), { duration: 380, easing: EASE });
      }
    });
  });
  return () => {
    before.current = new Map(
      [...(list.current?.children ?? [])]
        .map((item) => [item, item.getBoundingClientRect()] as const)
        .filter(([, box]) => box.bottom > 0 && box.top < window.innerHeight)
    );
  };
}

/**
 * Put what this returns on an answer. It lands with a thump whenever `answer` is a new one. A big word
 * needs less of a push to be noticed, and may have less room.
 */
export function useThump<T extends HTMLElement>(answer: unknown, push = 1.14) {
  const element = useRef<T>(null);
  const last = useRef(answer);
  useLayoutEffect(() => {
    if (last.current === answer) return;
    last.current = answer;
    if (still()) return;
    element.current?.animate(
      { transform: [`scale(${push})`, 'none'] },
      { duration: 260, easing: EASE }
    );
  }, [answer, push]);
  return element;
}

/** Put what this returns on the picture that is shown. A new one fades in over the one before. */
export function useFade<T extends HTMLElement>(picture: unknown) {
  const element = useRef<T>(null);
  const last = useRef(picture);
  useLayoutEffect(() => {
    if (last.current === picture) return;
    last.current = picture;
    if (still()) return;
    element.current?.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' });
  }, [picture]);
  return element;
}
