import art from './artwork.json';

/** The dot grid behind the drawing. One unit is the gap between two dots; x is 0 mid-page. */
const TOP = 4;
const FADE = 15;
const FADE_FROM = art.height - 3;

export const grid = {
  /** Half the columns. Enough for a 3,800 px wide window. */
  reach: 160,
  top: TOP,
  rows: TOP + FADE_FROM + FADE,
  /** Rows above this one sit on solid colour. Below it the colour itself breaks into dots. */
  fadeFrom: FADE_FROM,
  /** The fewest columns a narrow screen shows: the drawing and a small margin. */
  across: art.width + 5,
  left: -Math.floor(art.width / 2),
};

/** The colour that dissolves into the page: dots that touch at first and shrink to nothing. */
export function coverRadius(row: number): number {
  return row < FADE_FROM ? 0 : 0.76 * (1 - (row - FADE_FROM) / FADE);
}

/** The second shade, which swells from pinpricks at the top. */
export function fieldRadius(row: number): number {
  const grown = 0.05 + 0.3 * ((row + TOP) / (TOP + FADE_FROM)) ** 1.3;
  return row < FADE_FROM ? grown : Math.min(grown, coverRadius(row) * 0.55);
}

/** Reads the dots back out of a layer's path. */
export function dotsOf(d: string): [x: number, y: number][] {
  const dots: [number, number][] = [];
  let x = 0;
  let y = 0;
  for (const [, move, a, b] of d.matchAll(/([Mm])(-?\d+) (-?\d+)h0/g)) {
    x = move === 'M' ? Number(a) : x + Number(a);
    if (move === 'M') y = Number(b);
    dots.push([x, y]);
  }
  return dots;
}

/** One pale dot all round the dark outline, like a cut-out sticker, so any drawing stands out. */
function rimOf(ink: string, ...others: string[]): string {
  const drawn = new Set([ink, ...others].flatMap(dotsOf).map(String));
  const rim = new Set<string>();
  for (const [x, y] of dotsOf(ink))
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const at = String([x + dx, y + dy]);
        if (!drawn.has(at)) rim.add(at);
      }
  return [...rim].map((at) => `M${at.replace(',', ' ')}h0`).join('');
}

export const drawing = [
  { role: 'paper', d: art.paper + rimOf(art.ink, art.paper, art.accent), radius: 0.46 },
  { role: 'ink', d: art.ink, radius: 0.46 },
  { role: 'pop', d: art.accent, radius: 0.46 },
] as const;
