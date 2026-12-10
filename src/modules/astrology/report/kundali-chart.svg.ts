import type { ChartView, PlanetPosition } from '../interfaces/kundali.interface';

/**
 * North-Indian chart as SVG markup, for the PDF report (same layout as the app's KundaliChart):
 * the outer square, its diagonals and the inner diamond make 12 houses; house 1 is the top diamond.
 */

/** Centre of each house's graha stack, as fractions of the side (house 1 first). */
const HOUSE_CENTRES: [number, number][] = [
  [0.5, 0.27],
  [0.25, 0.1],
  [0.1, 0.25],
  [0.25, 0.5],
  [0.1, 0.75],
  [0.25, 0.9],
  [0.5, 0.75],
  [0.75, 0.9],
  [0.9, 0.75],
  [0.75, 0.5],
  [0.9, 0.25],
  [0.75, 0.1],
];

/** Where each house's sign number goes, next to the inner corner. */
const SIGN_POSITIONS: [number, number][] = [
  [0.5, 0.44],
  [0.25, 0.19],
  [0.19, 0.25],
  [0.44, 0.5],
  [0.19, 0.75],
  [0.25, 0.81],
  [0.5, 0.56],
  [0.75, 0.81],
  [0.81, 0.75],
  [0.56, 0.5],
  [0.81, 0.25],
  [0.75, 0.19],
];

const INK = '#2B2540';
const LINE = '#B9A98C';
const MUTED = '#8A8498';
const ACCENT = '#B4532A';
const FONT = { graha: 15, crowded: 12, sign: 12, crowdedFrom: 4 };

/**
 * Chart marks in plain ASCII: the PDF's built-in Helvetica has no arrows or boxes, so the app's
 * ↑ ↓ □ become + - # here (the report prints this legend).
 */
export const PDF_MARKS: { symbol: string; label: string; has: (p: PlanetPosition) => boolean }[] = [
  { symbol: '*', label: 'Retrograde', has: (p) => p.retrograde },
  { symbol: '^', label: 'Combust', has: (p) => p.combust },
  { symbol: '+', label: 'Exalted', has: (p) => p.dignity === 'exalted' },
  { symbol: '-', label: 'Debilitated', has: (p) => p.dignity === 'debilitated' },
  { symbol: '#', label: 'Vargottama', has: (p) => p.vargottama },
];

export function markSuffix(p: PlanetPosition): string {
  return PDF_MARKS.filter((m) => m.has(p))
    .map((m) => m.symbol)
    .join('');
}

export function renderKundaliChartSvg(
  view: ChartView,
  opts: {
    size?: number;
    marks?: PlanetPosition[];
    title?: string;
    /** Graha labels by code ('As' for the lagna), e.g. Hindi abbreviations; default: the code / La. */
    abbr?: Partial<Record<string, string>>;
    /**
     * When set, graha labels are not drawn in the SVG but handed back (SVG units, baseline,
     * centre) for the caller to draw: svg-to-pdfkit does not shape Devanagari matras.
     */
    onLabel?: (l: { x: number; y: number; text: string; size: number; color: string }) => void;
  } = {},
): string {
  const size = opts.size ?? 300;
  const s = (f: number) => (f * size).toFixed(1);
  const byCode = new Map((opts.marks ?? []).map((p) => [p.code, p]));
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    `<rect x="1" y="1" width="${size - 2}" height="${size - 2}" fill="#FFFDF8" stroke="${LINE}" stroke-width="1.6"/>`,
    `<path d="M0 0L${size} ${size}M${size} 0L0 ${size}" stroke="${LINE}" stroke-width="1.2"/>`,
    `<path d="M${s(0.5)} 0L${size} ${s(0.5)}L${s(0.5)} ${size}L0 ${s(0.5)}Z" fill="none" stroke="${LINE}" stroke-width="1.2"/>`,
  ];

  for (let h = 1; h <= 12; h++) {
    const [sx, sy] = SIGN_POSITIONS[h - 1];
    parts.push(
      `<text x="${s(sx)}" y="${s(sy)}" font-size="${FONT.sign}" font-family="Helvetica" fill="${MUTED}" text-anchor="middle" dominant-baseline="middle">${view.houseSigns[h - 1]}</text>`,
    );

    const labels = view.placements
      .filter((p) => p.house === h)
      .map((p) => {
        const mark = byCode.get(p.code);
        const suffix = mark ? markSuffix(mark) : p.retrograde ? '*' : '';
        return {
          text: `${opts.abbr?.[p.code] ?? p.code}${suffix}`,
          degree: mark?.degree.split('°')[0],
          lagna: false,
        };
      });
    if (h === 1 && byCode.has('As'))
      labels.unshift({
        text: opts.abbr?.As ?? 'La',
        degree: byCode.get('As')!.degree.split('°')[0],
        lagna: true,
      });
    if (!labels.length) continue;

    const crowded = labels.length >= FONT.crowdedFrom;
    const fs = crowded ? FONT.crowded : FONT.graha;
    const line = fs + (labels[0].degree !== undefined ? 8 : 2);
    const [cx, cy] = HOUSE_CENTRES[h - 1];
    const top = cy * size - ((labels.length - 1) * line) / 2;
    labels.forEach((l, i) => {
      const y = top + i * line;
      if (l.degree !== undefined) {
        parts.push(
          `<text x="${s(cx)}" y="${(y - fs / 2 - 1).toFixed(1)}" font-size="8" font-family="Helvetica" fill="${MUTED}" text-anchor="middle">${l.degree}</text>`,
        );
      }
      const color = l.lagna ? ACCENT : INK;
      if (opts.onLabel)
        opts.onLabel({ x: cx * size, y: y + fs / 3, text: l.text, size: fs, color });
      else
        parts.push(
          `<text x="${s(cx)}" y="${(y + fs / 3).toFixed(1)}" font-size="${fs}" font-weight="bold" font-family="Helvetica-Bold" fill="${color}" text-anchor="middle">${l.text}</text>`,
        );
    });
  }
  parts.push('</svg>');
  return parts.join('');
}
