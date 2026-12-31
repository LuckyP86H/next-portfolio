/**
 * A stand-in cover for a project that has none, in the manner of the others: neon line art on navy,
 * 1200 by 400. The project's category picks the subject, and its id the particulars, so it always
 * draws the same one.
 */
const NAVY = '#0d0c1e';
const [LINE, DEEP, HOT] = ['#4df0e0', '#0f3b46', '#eafffb'];

/** Numbers from 0 to 1 that only depend on the id. */
function dice(id) {
  let seed = [...id].reduce((sum, c) => Math.imul(sum ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const box = (x, y, w, h, r = 12, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${extra}/>`;
const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LINE}" stroke="none"/>`;
const lit = `fill="${LINE}" stroke="${HOT}"`;

const SUBJECTS = {
  /** A hub, and what it calls. */
  'AI & Agents': (roll) => {
    const tools = Array.from({ length: 8 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      return { x: 600 + side * (230 + roll() * 210), y: 70 + row * 86 + roll() * 22, on: roll() > 0.55 };
    });
    return (
      tools
        .map(({ x, y, on }) => {
          const bend = (600 + x) / 2;
          return (
            `<path d="M600 200C${bend} 200 ${bend} ${y} ${x} ${y}" opacity="${on ? 1 : 0.45}"/>` +
            dot(bend, (200 + y) / 2, 4) +
            box(x - 24, y - 18, 48, 36, 9, on ? lit : `fill="${DEEP}"`)
          );
        })
        .join('') +
      box(536, 136, 128, 128, 26, `fill="${DEEP}" stroke-width="4"`) +
      `<path d="M576 200l24-34 24 34-24 34z" ${lit}/>`
    );
  },
  /** A row of tiles, one of them turned. */
  Games: (roll) => {
    const turned = 1 + Math.floor(roll() * 4);
    return Array.from({ length: 6 }, (_, i) => {
      const x = 126 + i * 164;
      const on = i === turned;
      const shape = [
        `<circle cx="${x + 64}" cy="200" r="26"/>`,
        `<path d="M${x + 64} 172l28 50h-56z"/>`,
        box(x + 40, 176, 48, 48, 4),
      ][Math.floor(roll() * 3)];
      return (
        `<g ${on ? 'stroke-width="4"' : 'opacity="0.55"'}>` +
        box(x, 136, 128, 128, 22, on ? lit : `fill="${DEEP}"`) +
        `<g ${on ? `stroke="${NAVY}"` : ''}>${shape}</g></g>`
      );
    }).join('');
  },
  /** A line of boxes on their way past the machines that work on them. */
  'Backend & Systems': (roll) => {
    const down = Math.floor(roll() * 5);
    const boxes = Array.from({ length: 10 }, (_, i) => {
      const size = 26 + Math.round(roll() * 18);
      return box(70 + i * 112, 186 - size, size, size, 5, lit);
    });
    const machines = Array.from({ length: 5 }, (_, i) => {
      const x = 150 + i * 212;
      return (
        `<g ${i === down ? 'opacity="0.4" stroke-dasharray="6 6"' : ''}><path d="M${x + 36} 212v32"/>` +
        box(x, 244, 72, 60, 10, `fill="${DEEP}"`) +
        `<path d="M${x + 16} 274h12l8-16 8 28 6-12h8"/></g>`
      );
    });
    return `<path d="M0 194H1200M0 212H1200"/>${boxes.join('')}${machines.join('')}`;
  },
  /** A page in its window. */
  'Web Apps': (roll) => {
    const rows = Array.from({ length: 4 }, (_, i) => box(640, 150 + i * 38, 100 + roll() * 110, 14, 7, lit));
    return (
      box(330, 60, 540, 280, 18, `fill="${DEEP}" fill-opacity="0.5" stroke-width="4"`) +
      '<path d="M330 104H870"/>' +
      [356, 378, 400].map((x) => dot(x, 82, 6)).join('') +
      box(364, 136, 240, 170, 10, `fill="${DEEP}"`) +
      `<path d="M364 280l70-${50 + roll() * 40} 54 44 40-30 76 60"/>` +
      `<circle cx="${430 + roll() * 110}" cy="176" r="16" ${lit}/>` +
      rows.join('')
    );
  },
};

exports.cover = ({ id, category }) => {
  const art = SUBJECTS[category](dice(id));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
<defs>
  <filter id="glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="13"/></filter>
  <radialGradient id="air"><stop offset="0" stop-color="${LINE}" stop-opacity="0.16"/><stop offset="1" stop-color="${LINE}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1200" height="400" fill="${NAVY}"/>
<ellipse cx="600" cy="200" rx="480" ry="190" fill="url(#air)"/>
<g fill="none" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <g filter="url(#glow)" opacity="0.75">${art}</g>
  <g>${art}</g>
</g>
</svg>`;
};
