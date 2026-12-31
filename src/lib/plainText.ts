import { aboutMeParagraphs, habits } from '@content/about-me';
import { events, experience } from '@content/experience';
import { projectById, projects } from '@content/projects';
import { shots } from '@content/shots';
import { home, site } from '@content/site';
import { alsoPacked, kitBag } from '@content/skills';
import { COURT, strobe, type Flight } from '@lib/flight';
import { demoOf } from '@lib/github';

/** Columns, and columns to the metre. A character is twice as tall as it is wide. */
const WIDTH = 72;
const METRE = WIDTH / 14.4;

/** Breaks a paragraph into lines, each after the same indent. */
function wrap(text: string, indent = '') {
  const lines = [''];
  for (const word of text.split(' ')) {
    const line = lines[lines.length - 1];
    if (line && indent.length + line.length + 1 + word.length > WIDTH) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines.map((line) => indent + line).join('\n');
}

/** The court from the side, to scale, with some shots photographed in strobe. */
function court(flights: { flight: Flight; mark: string }[]) {
  const rows = Math.ceil((6.3 * METRE) / 2);
  const grid = Array.from({ length: rows }, () => Array<string>(WIDTH).fill(' '));
  const put = (x: number, y: number, mark: string) => {
    const row = rows - 1 - Math.floor((y * METRE) / 2);
    const column = Math.floor(WIDTH / 2 + x * METRE);
    if (grid[row]?.[column]) grid[row][column] = mark;
  };
  for (const { flight, mark } of flights) for (const { x, y } of strobe(flight)) put(x, y, mark);
  for (let y = 0; y <= COURT.net; y += 0.1) put(0, y, y > COURT.net - COURT.netDepth ? '#' : '|');
  return [...grid.map((row) => row.join('').trimEnd()), '='.repeat(WIDTH)].join('\n');
}

const flightOf = (id: string) => shots.find((shot) => shot.id === id)!.flight;
const section = (title: string, ...body: string[]) => [title.toUpperCase(), ...body].join('\n\n');
const list = (rows: [string, string][]) => {
  const width = Math.max(...rows.map(([name]) => name.length));
  return rows.map(([name, value]) => `  ${name.padEnd(width)}  ${value}`).join('\n');
};

/** The whole site for a terminal: curl <address>/paul.txt */
export function plainText() {
  const parts = [
    `${site.name}, ${site.role.toLowerCase()}`,
    court([
      { flight: flightOf('clear'), mark: '.' },
      { flight: flightOf('smash'), mark: '*' },
    ]),
    list(shots.map(({ id, role }) => [id, role])),
    section('About', ...aboutMeParagraphs.map((p) => wrap(p))),
    section(
      'Habits',
      ...habits.map(({ habit, seen }) =>
        [wrap(habit, '  '), wrap(`See ${seen.map((id) => projectById(id).title).join(', ')}.`, '    ')].join('\n')
      )
    ),
    section(
      'Side projects',
      'None of them comes from a job.',
      ...projects.map((p) =>
        [
          `  ${p.title}`,
          wrap(p.description, '    '),
          ...(p.wont ? [wrap(`It won’t ${p.wont}`, '    ')] : []),
          ...(p.planned ? [wrap(`Planned, not built yet: ${p.planned.about}`, '    ')] : []),
          ...(demoOf(p) ? [`    Live demo  ${demoOf(p)}`] : []),
          `    Details    ${home}/projects/${p.id}`,
        ].join('\n')
      )
    ),
    section(
      'Kit bag',
      list(kitBag.map(({ name, used }) => [name, used.map((uses) => (uses ? '#' : '.')).join('')])),
      wrap(`One column for each project above, in order. Also in the bag: ${alsoPacked.join(', ')}.`)
    ),
    section(
      'On the clock',
      ...experience.map(({ org, role, period, about }) =>
        [`  ${org}, ${role}, ${period}`, wrap(about, '    ')].join('\n')
      ),
      `  From the stands\n    ${events.map(({ name }) => name).join('\n    ')}`
    ),
    section(
      'Your serve',
      list([
        ['LinkedIn', site.linkedin],
        ['GitHub', site.github],
        ['Email', `${home}/#contact`],
      ])
    ),
  ];
  // Typewriter quotes, because some hosts do not say that the file is UTF-8 and browsers guess wrong.
  return `${parts.join('\n\n\n')}\n`.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}
