'use client';

import { useState, type PointerEvent } from 'react';
import { projects } from '@content/projects';
import { alsoPacked, kitBag } from '@content/skills';
import css from './SkillsPanel.module.css';

/** A tool, a project, or one project's use of one tool: whatever the pointer is on. */
type Look = { tool?: number; project?: number };

/**
 * The tools, scored like a match: one column a project, one block where it uses the tool. Pointing at
 * a tool leaves the light on its projects, and pointing at a project leaves it on its tools.
 */
export default function SkillsPanel() {
  const [look, setLook] = useState<Look | null>(null);

  // A finger on the table is there to scroll the page.
  const at = (what: Look) => ({
    onPointerEnter: (event: PointerEvent) => event.pointerType !== 'touch' && setLook(what),
  });
  const dimProject = (i: number) =>
    look && !(look.project === undefined ? kitBag[look.tool!].used[i] : look.project === i);
  const dimTool = (i: number) =>
    look && !(look.tool === undefined ? kitBag[i].used[look.project!] : look.tool === i);
  const dimBlock = (tool: number, project: number) =>
    look && look.tool !== tool && look.project !== project;

  return (
    <section id="skills" data-testid="section-skills" className="section" aria-labelledby="skills-title">
      <div className={`wrap ${css.bag}`}>
        <div className="grid gap-x-lg gap-y-md lg:grid-cols-12">
          <h2 id="skills-title" className="lg:col-span-4">
            Kit bag
          </h2>
          <div className="max-w-[68ch] space-y-xs lg:col-span-8 lg:self-end">
            <p>A block for every side project that uses it.</p>
            <p className="text-muted">
              Also in the bag, though none of these projects use them today: {alsoPacked.join(', ')}.
            </p>
          </div>
        </div>
        <table className={css.sheet} onPointerLeave={() => setLook(null)}>
          <caption className="sr-only">Which side projects use each kind of tool</caption>
          <thead>
            <tr>
              <td />
              {projects.map((project, i) => (
                <th
                  key={project.id}
                  scope="col"
                  data-dim={dimProject(i) || undefined}
                  {...at({ project: i })}
                >
                  <span>{project.short ?? project.title}</span>
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">Total</span>
              </th>
            </tr>
          </thead>
          {kitBag.map(({ name, tools, used }, tool) => (
            <tbody key={name}>
              <tr>
                <th scope="row" data-dim={dimTool(tool) || undefined} {...at({ tool })}>
                  {name}
                </th>
                {used.map((uses, i) => (
                  <td
                    key={projects[i].id}
                    data-used={uses || undefined}
                    data-dim={dimBlock(tool, i) || undefined}
                    {...at({ tool, project: i })}
                  >
                    <span className="sr-only">{uses ? 'yes' : 'no'}</span>
                  </td>
                ))}
                <td className={css.total} data-dim={dimTool(tool) || undefined}>
                  {used.filter(Boolean).length}
                </td>
              </tr>
              {tools.length > 0 && (
                <tr>
                  <td colSpan={projects.length + 2} className={css.tools} data-dim={dimTool(tool) || undefined}>
                    {tools.join(', ')}
                  </td>
                </tr>
              )}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
