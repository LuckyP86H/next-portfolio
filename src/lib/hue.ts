/**
 * How illHUEminate turned a picked colour into a message for a Philips Hue bulb. The matrix, the
 * triangle and the way to its nearest point are the ones in assets/js/phue.js, from 2019.
 */
export type Point = { x: number; y: number };

/** Colours taken from two photos in the project's repository. Only the colours are used here. */
export const PHOTOS = [
  {
    name: 'Sunset behind palms',
    colours: ['#ee4419', '#a0245d', '#af2036', '#fe7408', '#ff9f01', '#661021'],
  },
  {
    name: 'Mountain lake',
    colours: ['#899397', '#dadfea', '#4a4224', '#343d45', '#776432', '#24507e'],
  },
];

/**
 * Light of a single wavelength on the CIE 1931 chart: nanometres, x, y. For the 2-degree
 * observer, from the Python package colour-science 0.4.7, rounded. Straight lines between these
 * points stay within 0.0008 of its table for every nanometre.
 */
export const LOCUS: [nm: number, x: number, y: number][] = [
  [380, 0.1741, 0.005],
  [418, 0.1717, 0.0049],
  [432, 0.1681, 0.0075],
  [460, 0.144, 0.0297],
  [467, 0.1314, 0.0459],
  [472, 0.1187, 0.0678],
  [476, 0.1063, 0.0945],
  [480, 0.0913, 0.1327],
  [483, 0.0781, 0.1704],
  [486, 0.064, 0.2175],
  [491, 0.0408, 0.317],
  [494, 0.0275, 0.3879],
  [496, 0.0197, 0.4378],
  [500, 0.0082, 0.5384],
  [503, 0.004, 0.6104],
  [505, 0.0039, 0.6548],
  [508, 0.008, 0.7153],
  [510, 0.0139, 0.7502],
  [512, 0.0222, 0.7796],
  [513, 0.0273, 0.7921],
  [515, 0.0389, 0.812],
  [517, 0.0522, 0.8252],
  [518, 0.0593, 0.8294],
  [520, 0.0743, 0.8338],
  [521, 0.0821, 0.8341],
  [523, 0.0979, 0.8316],
  [525, 0.1142, 0.8262],
  [528, 0.1387, 0.8148],
  [534, 0.1854, 0.7867],
  [540, 0.2296, 0.7543],
  [549, 0.2945, 0.6988],
  [560, 0.3731, 0.6245],
  [580, 0.5125, 0.4866],
  [600, 0.627, 0.3725],
  [700, 0.7347, 0.2653],
];

/** What a bulb of model LCT001 can show: the red, green and blue corners the 2019 file gives it. */
export const LCT001: Point[] = [
  { x: 0.675, y: 0.322 },
  { x: 0.4091, y: 0.518 },
  { x: 0.167, y: 0.04 },
];

/** Red, green and blue as amounts of light, 0 to 1. */
const light = (hex: string) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92;
  });

/** Where the 2019 code puts a colour on the chart. Black has no place there: it gets 0, 0. */
export function place(hex: string): Point {
  const [r, g, b] = light(hex);
  const X = r * 0.649926 + g * 0.103455 + b * 0.197109;
  const Y = r * 0.234327 + g * 0.743075 + b * 0.022598;
  const Z = g * 0.053077 + b * 1.035763;
  const sum = X + Y + Z || 1;
  return { x: X / sum, y: Y / sum };
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The nearest point an LCT001 can show. The 2019 file moves a colour there only when it is told the
 * bulb's model. The click on a swatch did not tell it, so the colour went out as it was picked.
 */
export function reach(p: Point): Point {
  const edges = LCT001.map((a, i) => {
    const b = LCT001[(i + 1) % 3];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const along = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
    const t = Math.min(1, Math.max(0, along));
    return {
      inside: dx * (p.y - a.y) - dy * (p.x - a.x) >= 0,
      nearest: { x: a.x + dx * t, y: a.y + dy * t },
    };
  });
  if (edges.every((edge) => edge.inside)) return p;
  return edges
    .map((edge) => edge.nearest)
    .reduce((best, next) => (distance(p, next) < distance(p, best) ? next : best));
}

/** The body a click on a swatch sent to the bulb, with x and y rounded to four places. */
export const message = ({ x, y }: Point) =>
  `{"on": true, "sat": 254,\n "xy": [${x.toFixed(4)}, ${y.toFixed(4)}],\n "colormode": "xy"}`;

/** Black or white, whichever reads better on a colour. Softer inks drop under 4.5:1 on mid-tones. */
export function inkOn(hex: string) {
  const [r, g, b] = light(hex);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) ** 2 > 1.05 * 0.05 ? '#000' : '#fff';
}
