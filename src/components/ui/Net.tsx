import type { CSSProperties } from 'react';
import { alsoPacked } from '@content/skills';
import css from './Net.module.css';

/** Room for some words in the mesh, in whole squares. A letter of the mono takes a third of one. */
const squares = (words: string) => ({ '--squares': Math.ceil((words.length + 1) / 2.9) }) as CSSProperties;

/**
 * The net between the two halves of the page. The side projects stay on their side of it. The kit bag
 * is carried across, and here are the tools in it that no side project has needed.
 */
export default function Net() {
  return (
    <div className={css.net} data-testid="net">
      <div className={css.tape}>
        <p className="wrap">Side projects stay on this side of the net. Only the kit bag crosses it.</p>
      </div>
      <div className={css.mesh}>
        <div className="wrap">
          <div className={css.crossing}>
            <p style={squares('Also in the bag')}>Also in the bag</p>
            <ul>
              {alsoPacked.map((tool) => (
                <li key={tool} style={squares(tool)}>
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
