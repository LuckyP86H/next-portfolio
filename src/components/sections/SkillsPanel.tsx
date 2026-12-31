'use client';

import { useState, type PointerEvent } from 'react';
import { projectPath, projects } from '@content/projects';
import { kitBag } from '@content/skills';
import css from './SkillsPanel.module.css';

/** A tool, a project, or one project's use of one tool: whatever the pointer is on. */
type Look = { tool?: number; project?: number };

/**
 * The tools as a net: one row a kind of tool, one column a project, and a filled square where the two
 * meet. Pressing a tool keeps the light on its projects and names them, and pointing does it for as
 * long as the pointer is there. Rows and columns come from the content, however many there are.
 */
export default function SkillsPanel() {
  const [picked, setPicked] = useState<number | null>(null);
  const [over, setOver] = useState<Look | null>(null);
  const look = over ?? (picked === null ? null : { tool: picked });

  // A finger on the table is there to scroll the page.
  const at = (what: Look) => ({
    onPointerEnter: (event: PointerEvent) => event.pointerType !== 'touch' && setOver(what),
  });
  const dimProject = (i: number) =>
    look && !(look.project === undefined ? kitBag[look.tool!].used[i] : look.project === i);
  const dimTool = (i: number) =>
    look && !(look.tool === undefined ? kitBag[i].used[look.project!] : look.tool === i);
  const dimBlock = (tool: number, project: number) =>
    look && look.tool !== tool && look.project !== project;

  return (
    <section id="skills" data-testid="section-skills" className="section !pb-xl" aria-labelledby="skills-title">
      <div className={`wrap ${css.bag}`}>
        <div className="grid gap-x-lg gap-y-md lg:grid-cols-12">
          <h2 id="skills-title" className="lg:col-span-4">
            Kit bag
          </h2>
          <p className="max-w-[46ch] text-lead lg:col-span-8 lg:self-end">
            A square is filled for every side project that uses the tool.
            <span className="needs-js"> Press a tool to see which ones.</span>
          </p>
        </div>
        <table className={css.sheet} data-many={projects.length > 13 || undefined} onPointerLeave={() => setOver(null)}>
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
                  <button
                    type="button"
                    aria-pressed={picked === tool}
                    onClick={() => setPicked(picked === tool ? null : tool)}
                  >
                    {name}
                  </button>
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
              {(tools.length > 0 || picked === tool) && (
                <tr>
                  <td colSpan={projects.length + 2} className={css.tools} data-dim={dimTool(tool) || undefined}>
                    {tools.join(', ')}
                    {picked === tool && (
                      <ul>
                        {projects
                          .filter((_, i) => used[i])
                          .map(({ id, title }) => (
                            <li key={id}>
                              <a href={projectPath(id)} className="link target">
                                {title}
                              </a>
                            </li>
                          ))}
                      </ul>
                    )}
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
