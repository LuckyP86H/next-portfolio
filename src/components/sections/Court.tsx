'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Shuttle from '@components/ui/Shuttle';
import { projects, projectHash } from '@content/projects';

/**
 * Four badminton shots, one per project category, and each flies its own way: reach is how far
 * past the net it goes, drift how far sideways, time how long it is in the air.
 */
const SHOTS = [
  { name: 'Smash', label: 'AI', category: 'AI & Agents', reach: 1, drift: '1rem', time: '320ms' },
  { name: 'Drop', label: 'Games', category: 'Games', reach: 0.6, drift: '3rem', time: '850ms' },
  { name: 'Clear', label: 'Backend', category: 'Backend & Systems', reach: 1.25, drift: '5rem', time: '1000ms' },
  { name: 'Drive', label: 'Web', category: 'Web Apps', reach: 0.8, drift: '9rem', time: '450ms' },
];

// A project no shot serves would be unreachable from the court, so that fails the build.
for (const project of projects) {
  if (!SHOTS.some((shot) => project.tags.includes(shot.category))) {
    throw new Error(`no shot serves "${project.id}"`);
  }
}

/** Pick a shot and a project comes over the net. Nothing moves until you play. */
export default function Court() {
  // The shots played, in order.
  const [rally, setRally] = useState<number[]>([]);
  // Without script the shots could do nothing, so there is a link to the index until mounted.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const last = rally[rally.length - 1];
  const shot = rally.length ? SHOTS[last] : null;
  const pool = shot ? projects.filter((p) => p.tags.includes(shot.category)) : [];
  // Playing the same shot again works through its category.
  const turn = pool.length ? (rally.filter((i) => i === last).length - 1) % pool.length : 0;
  const project = pool[turn];

  const flight = shot
    ? ({
        '--side': rally.length % 2 ? 1 : -1,
        '--reach': shot.reach,
        '--drift': shot.drift,
        '--time': shot.time,
      } as CSSProperties)
    : undefined;

  return (
    // Shots first, then what they delivered: that is the reading and Tab order. Wide screens flip
    // the picture so the project lands on the far side of the net.
    <div data-testid="court" className="court" style={flight}>
      <div className="court-near">
        <span className="relative block h-12 w-12">
          <Shuttle className="h-12 w-12" />
          {shot && (
            <span key={rally.length} className="shuttle-flight">
              <Shuttle className="h-12 w-12" />
            </span>
          )}
        </span>
        {ready ? (
          <div className="strokes" role="group" aria-label="Pick a shot">
            {SHOTS.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setRally((played) => [...played, i])}
                className={`btn stroke ${i === (shot ? last : 0) ? 'btn-primary' : ''}`}
              >
                {s.name}
                <span className="stroke-kind">{s.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <a href="#projects" className="btn btn-primary">
            Browse the projects
          </a>
        )}
      </div>

      <svg className="net" aria-hidden focusable="false">
        <defs>
          <pattern id="mesh" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M8 0H0V8" fill="none" stroke="var(--color-court-ink)" strokeOpacity="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mesh)" />
        <rect width="100%" height="4" fill="var(--color-court-ink)" />
      </svg>

      <div className="court-far" aria-live="polite">
        {shot && project ? (
          <article key={rally.length} className="served">
            <p className="font-mono text-sm text-muted">
              Rally {rally.length} · {shot.category}, {turn + 1} of {pool.length}
            </p>
            <p className="mt-2xs font-display text-title uppercase">{project.title}</p>
            <p className="mt-xs">{project.description}</p>
            <p className="mt-sm flex flex-wrap gap-x-lg">
              <a href={projectHash(project.id)} className="link target">
                Open it
              </a>
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link target">
                Repository
              </a>
            </p>
          </article>
        ) : (
          <p className="court-hint">Pick a shot. Each brings a different kind of project over the net.</p>
        )}
      </div>
    </div>
  );
}
