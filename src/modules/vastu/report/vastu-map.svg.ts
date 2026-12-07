import * as lucide from 'lucide';
import { ScoreBand } from '../interfaces/analysis-result.interface';
import { InteriorItem, PlanModel, Point } from '../interfaces/plan-model.interface';

/**
 * The Vastu map as an SVG string (for the PDF report): the plan drawn north-up
 * (same rotation as the geometry engine and the app's ZoneMap), the 3 × 3 zone
 * grid with its 8 directions, rooms coloured by score band, furniture with its
 * icon turned the way the user placed it, and the main door.
 * With `roomId` it draws just that room, zoomed in, as its own mandala.
 */

export type ItemTone = 'good' | 'bad' | undefined;

export const MAP_COLOURS = {
  ink: '#1E1B3A',
  muted: '#7A7892',
  paper: '#FFFFFF',
  room: '#F4F1EC',
  grid: '#1F8A5B',
  gold: '#C9A227',
  door: '#EA7A2F',
  good: '#1F8A5B',
  bad: '#C8373A',
  band: {
    green: { main: '#1F8A5B', light: '#DFF2E8' },
    amber: { main: '#C98A0B', light: '#FBEFD5' },
    red: { main: '#C8373A', light: '#F9E0E0' },
  } as Record<ScoreBand, { main: string; light: string }>,
};
const C = MAP_COLOURS;

/** Same icon per item type as the app (lucide names). */
const ITEM_ICONS: Record<string, string> = {
  bed: 'BedDouble',
  wardrobe: 'Shirt',
  dressing_mirror: 'Frame',
  study_desk: 'LampDesk',
  sofa: 'Sofa',
  tv_unit: 'Tv',
  dining_table: 'Utensils',
  cooking_stove: 'Flame',
  kitchen_sink: 'Droplet',
  refrigerator: 'Refrigerator',
  water_purifier: 'GlassWater',
  toilet_seat: 'Toilet',
  shower: 'ShowerHead',
  wash_basin: 'Droplets',
  geyser: 'Thermometer',
  washing_machine: 'WashingMachine',
  mandir: 'Flower2',
  cash_locker: 'Lock',
  office_desk: 'Monitor',
  cash_counter: 'Banknote',
  wall_clock: 'Clock',
  ancestor_photo: 'Image',
  showcase: 'Archive',
  weighing_scale: 'Scale',
};

const esc = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type IconNode = [string, Record<string, string | number>, IconNode[]?];

/** A lucide icon as SVG, `size` square, centred on (cx, cy), turned by `deg`. */
export function iconSvg(type: string, cx: number, cy: number, size: number, colour: string, deg = 0): string {
  const node = (lucide as unknown as Record<string, IconNode>)[ITEM_ICONS[type] ?? 'Armchair'];
  if (!node) return '';
  const body = (node[2] ?? [])
    .map(([tag, attrs]) => {
      const a = Object.entries(attrs)
        .map(([k, v]) => `${k}="${esc(String(v))}"`)
        .join(' ');
      return `<${tag} ${a}/>`;
    })
    .join('');
  const s = size / 24;
  return (
    `<g transform="rotate(${deg} ${cx} ${cy}) translate(${cx - size / 2} ${cy - size / 2}) scale(${s})" ` +
    `fill="none" stroke="${colour}" stroke-width="${Math.min(2 / s, 3)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`
  );
}

/** An item's corners, turned clockwise by its facingDeg about its centre (plan units, y up). */
function itemCorners(it: InteriorItem): Point[] {
  const r = it.rect;
  const a = ((it.facingDeg ?? 0) * Math.PI) / 180;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  return [
    [-r.w / 2, -r.h / 2],
    [r.w / 2, -r.h / 2],
    [r.w / 2, r.h / 2],
    [-r.w / 2, r.h / 2],
  ].map(([x, y]) => ({
    x: cx + x * Math.cos(a) + y * Math.sin(a),
    y: cy - x * Math.sin(a) + y * Math.cos(a),
  }));
}

export interface MapOptions {
  bands?: Record<string, ScoreBand>;
  /** `${roomId}/${itemId}` → verdict. */
  itemTones?: Record<string, ItemTone>;
  /** Draw only this room, zoomed in, with its own 3 × 3 grid. */
  roomId?: string;
  size?: number;
}

export function renderVastuMapSvg(model: PlanModel, opts: MapOptions = {}): string {
  const size = opts.size ?? 500;
  const pad = size * 0.09;
  const fs = size / 500; // font scale
  const t = (model.northAngleDeg * Math.PI) / 180;
  const rot = (p: Point): Point => ({
    x: p.x * Math.cos(t) - p.y * Math.sin(t),
    y: p.x * Math.sin(t) + p.y * Math.cos(t),
  });

  const focus = opts.roomId ? model.rooms.find((r) => r.id === opts.roomId) : undefined;
  const frame = (focus ? focus.polygon : model.plot.boundary).map(rot);
  const xs = frame.map((p) => p.x);
  const ys = frame.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxY = Math.max(...ys);
  const w = Math.max(...xs) - minX;
  const h = maxY - Math.min(...ys);
  const avail = size - pad * 2;
  const k = avail / Math.max(w, h, 1e-9);
  const ox = pad + (avail - w * k) / 2;
  const oy = pad + (avail - h * k) / 2;
  const P = (p: Point) => {
    const r = rot(p);
    return { x: ox + (r.x - minX) * k, y: oy + (maxY - r.y) * k };
  };
  const pts = (poly: Point[]) =>
    poly
      .map(P)
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  const mid = (poly: Point[]) => {
    const q = poly.map(P);
    return { x: q.reduce((a, b) => a + b.x, 0) / q.length, y: q.reduce((a, b) => a + b.y, 0) / q.length };
  };

  const bw = w * k;
  const bh = h * k;
  const cw = bw / 3;
  const ch = bh / 3;
  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<rect x="0" y="0" width="${size}" height="${size}" fill="${C.paper}"/>`,
    `<polygon points="${pts(focus ? focus.polygon : model.plot.boundary)}" fill="${C.paper}" stroke="${C.ink}" stroke-width="${2.5 * fs}"/>`,
    `<rect x="${ox + cw}" y="${oy + ch}" width="${cw}" height="${ch}" fill="${C.gold}" fill-opacity="0.14"/>`,
  ];

  if (!focus) {
    for (const room of model.rooms) {
      const band = opts.bands?.[room.id];
      const c = band ? C.band[band] : null;
      const m = mid(room.polygon);
      out.push(
        `<polygon points="${pts(room.polygon)}" fill="${c ? c.light : C.room}" stroke="${c ? c.main : C.muted}" stroke-width="${1.2 * fs}"/>`,
        `<text x="${m.x}" y="${m.y - 4 * fs}" font-size="${10 * fs}" font-weight="bold" fill="${c ? c.main : C.ink}" text-anchor="middle">${esc(room.label ?? room.type)}</text>`,
      );
    }
  }

  for (const room of focus ? [focus] : model.rooms) {
    for (const it of room.interior?.items ?? []) {
      const tone = opts.itemTones?.[`${room.id}/${it.id}`];
      const stroke = tone === 'good' ? C.good : tone === 'bad' ? C.bad : C.muted;
      const corners = itemCorners(it);
      const m = mid(corners);
      const iw = it.rect.w * k;
      const ih = it.rect.h * k;
      const iconSize = Math.max(Math.min(iw, ih) * (focus ? 0.55 : 0.8), 7 * fs);
      const turn = (it.facingDeg ?? 0) - model.northAngleDeg;
      out.push(
        `<polygon points="${pts(corners)}" fill="${C.paper}" stroke="${stroke}" stroke-width="${(focus ? 2 : 1) * fs}"/>`,
        iconSvg(it.type, m.x, m.y, iconSize, stroke, turn),
      );
      if (focus) {
        out.push(
          `<text x="${m.x}" y="${m.y + Math.max(iw, ih) / 2 + 12 * fs}" font-size="${9 * fs}" font-weight="bold" fill="${C.ink}" text-anchor="middle">${esc(it.label ?? it.type)}</text>`,
        );
      }
    }
  }

  out.push(
    `<g stroke="${C.grid}" stroke-opacity="0.6" stroke-dasharray="${5 * fs} ${4 * fs}" stroke-width="${fs}">`,
    `<line x1="${ox + cw}" y1="${oy}" x2="${ox + cw}" y2="${oy + bh}"/>`,
    `<line x1="${ox + 2 * cw}" y1="${oy}" x2="${ox + 2 * cw}" y2="${oy + bh}"/>`,
    `<line x1="${ox}" y1="${oy + ch}" x2="${ox + bw}" y2="${oy + ch}"/>`,
    `<line x1="${ox}" y1="${oy + 2 * ch}" x2="${ox + bw}" y2="${oy + 2 * ch}"/>`,
    `</g>`,
  );
  const labels = [
    ['NW', 'N', 'NE'],
    ['W', focus ? 'Centre' : 'Brahmasthan', 'E'],
    ['SW', 'S', 'SE'],
  ];
  labels.forEach((row, ri) =>
    row.forEach((label, ci) =>
      out.push(
        `<text x="${ox + ci * cw + 5 * fs}" y="${oy + ri * ch + 12 * fs}" font-size="${8.5 * fs}" font-weight="bold" fill="${C.grid}">${label}</text>`,
      ),
    ),
  );

  if (!focus && model.entrance) {
    const p = P(model.entrance.point);
    out.push(
      `<circle cx="${p.x}" cy="${p.y}" r="${8 * fs}" fill="${C.door}"/>`,
      `<path d="M${p.x - 3.5 * fs} ${p.y} h${7 * fs} M${p.x} ${p.y - 3.5 * fs} v${7 * fs}" stroke="#FFFFFF" stroke-width="${1.8 * fs}"/>`,
    );
  }

  const nx = size - 22 * fs;
  out.push(
    `<path d="M${nx} ${8 * fs} l${7 * fs} ${15 * fs} h${-14 * fs} z" fill="${C.ink}"/>`,
    `<text x="${nx}" y="${36 * fs}" font-size="${11 * fs}" font-weight="bold" fill="${C.ink}" text-anchor="middle">N</text>`,
    `<text x="${ox + bw / 2}" y="${oy - 8 * fs}" font-size="${10 * fs}" font-weight="bold" fill="${C.grid}" text-anchor="middle">NORTH</text>`,
    `<text x="${ox + bw / 2}" y="${oy + bh + 16 * fs}" font-size="${10 * fs}" font-weight="bold" fill="${C.grid}" text-anchor="middle">SOUTH</text>`,
    `<text x="${ox - 8 * fs}" y="${oy + bh / 2}" font-size="${10 * fs}" font-weight="bold" fill="${C.grid}" text-anchor="middle" transform="rotate(-90 ${ox - 8 * fs} ${oy + bh / 2})">WEST</text>`,
    `<text x="${ox + bw + 14 * fs}" y="${oy + bh / 2}" font-size="${10 * fs}" font-weight="bold" fill="${C.grid}" text-anchor="middle" transform="rotate(90 ${ox + bw + 14 * fs} ${oy + bh / 2})">EAST</text>`,
    '</svg>',
  );
  return out.join('');
}
