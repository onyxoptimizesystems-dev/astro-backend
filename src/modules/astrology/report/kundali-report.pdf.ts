import PDFDocument from 'pdfkit';
import type { DoshaStatus } from '../interfaces/yoga.interface';
import SVGtoPDF from 'svg-to-pdfkit';
import {
  DIGNITY_HI,
  GRAHA_ABBR_HI,
  GRAHA_NAMES_HI,
  GRAHAS,
  NAKSHATRAS_HI,
  PANCHANG_YOGAS_HI,
  SIGNS_HI,
  TITHIS_HI,
  type GrahaCode,
  type PredictionTone,
} from '../constants';
import type { Dosha, Kundali } from '../interfaces/kundali.interface';
import { PDF_MARKS, renderKundaliChartSvg } from './kundali-chart.svg';
import { ascii, DEVA_FONT_NAMES, pdfWriter } from './pdf-text';
import {
  DOSHA_LABELS,
  FLAG_LABELS,
  MARK_LABELS,
  REPORT_LABELS,
  TONE_LABELS,
  type ReportLang,
} from './report-i18n';

/**
 * The downloadable Janam Kundali (A4 PDF). Pure: takes the computed kundali and birth details.
 *   1. Cover — birth details, key facts, Lagna and Navamsa charts
 *   2. Planets · 3. Vimshottari dasha · 4. Doshas and Shad Bala
 *   5. Life-area readings (rule-based) · disclaimer · 6. House readings · 7. Remedies
 * In English (Helvetica) or Hindi (Noto Sans Devanagari for Devanagari runs; see pdf-text.ts).
 */

export interface KundaliReportMeta {
  /** Local birth date-time as entered, "YYYY-MM-DDTHH:mm:ss". */
  birthDateTime: string;
  place: string;
  timezone: string;
  generatedAt: Date;
  /** Report language; default English. */
  lang?: ReportLang;
}

const BRAND = '#6B3FA0';
const TEXT = '#2B2540';
const MUTED = '#6B6884';
const LINE = '#E7E2D9';
const SOFT = '#F6F2FB';
const TONE_COLOUR: Record<PredictionTone, string> = {
  favourable: '#1F8A5B',
  mixed: '#B7791F',
  challenging: '#B4532A',
};
const DOSHA_COLOUR: Record<DoshaStatus, string> = {
  present: TONE_COLOUR.challenging,
  mild: TONE_COLOUR.mixed,
  reduced: TONE_COLOUR.mixed,
  absent: TONE_COLOUR.favourable,
};
/** A running Dhaiya is named instead of "mild". */
const doshaLabelKey = (d: Dosha): keyof typeof DOSHA_LABELS =>
  d.status === 'mild' && d.periods?.find((p) => p.current)?.kind === 'dhaiya' ? 'dhaiya' : d.status;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const M = 44;
const W = 595.28;
const H = 841.89;
const CW = W - M * 2;

/** Simple ruled table; `cols` are widths in points summing to at most CW. */
interface TableOpts {
  headers: string[];
  rows: string[][];
  cols: number[];
  highlight?: (row: number) => boolean;
}

export function buildKundaliReportPdf(k: Kundali, meta: KundaliReportMeta): Promise<Buffer> {
  const lang: ReportLang = meta.lang ?? 'en';
  const hi = lang === 'hi';
  const L = (key: keyof typeof REPORT_LABELS) => REPORT_LABELS[key][lang];
  /** The Hindi field when the report is Hindi and it is present. */
  const B = (en: string, hiText?: string | null) => (hi && hiText ? hiText : en);
  /** English keeps its WinAnsi clean-up; Hindi runs are cleaned per script in pdf-text.ts. */
  const A = (t: string) => (hi ? t : ascii(t));
  const graha = (code: GrahaCode | 'As', en: string) =>
    hi ? (code === 'As' ? REPORT_LABELS.lagna.hi : GRAHA_NAMES_HI[code]) : en;
  const sign = (n: number, en: string) => (hi ? SIGNS_HI[n - 1] : en);
  const sep = hi ? ' · ' : ', ';

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: M, bottom: M + 10, left: M, right: M },
    bufferPages: true,
    info: {
      Title: `${hi ? REPORT_LABELS.coverTitle.hi : 'Janam Kundali'} — ${k.name}`,
      Author: 'VastuJyoti',
      Subject: L('docSubject'),
    },
  });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) =>
    doc.on('end', () => resolve(Buffer.concat(chunks))),
  );
  const w = pdfWriter(doc, lang);

  const ensure = (h: number) => {
    if (doc.y + h > H - M - 20) doc.addPage();
  };
  /** `keep` = space the heading's content needs, so short sections do not split. */
  const heading = (title: string, sub?: string, keep = 60) => {
    ensure(keep);
    doc.fontSize(16).fillColor(TEXT);
    w.text('B', title, M, doc.y);
    if (sub) {
      doc.fontSize(9.5).fillColor(MUTED);
      w.text('R', sub, { width: CW });
    }
    doc.moveDown(0.5);
  };
  const table = ({ headers, rows, cols, highlight }: TableOpts) => {
    const rowH = 18;
    const drawRow = (cells: string[], bold: boolean, fill?: string) => {
      ensure(rowH);
      const y = doc.y;
      if (fill) doc.rect(M, y, CW, rowH).fill(fill);
      let x = M + 4;
      cells.forEach((c, i) => {
        doc.fontSize(bold ? 8.5 : 9).fillColor(bold ? MUTED : TEXT);
        w.text(bold ? 'B' : 'R', c, x, y + 5, {
          width: cols[i] - 6,
          lineBreak: false,
          ellipsis: true,
        });
        x += cols[i];
      });
      doc
        .moveTo(M, y + rowH)
        .lineTo(M + CW, y + rowH)
        .lineWidth(0.5)
        .strokeColor(LINE)
        .stroke();
      doc.y = y + rowH;
    };
    drawRow(headers, true);
    rows.forEach((r, i) => drawRow(r, false, highlight?.(i) ? SOFT : undefined));
    doc.moveDown(0.8);
  };
  const chartAt = (svg: string, x: number, y: number, size: number) =>
    SVGtoPDF(doc, svg, x, y, { width: size, height: size, assumePt: true });
  /** Hindi charts: Devanagari graha labels drawn (and shaped) by pdfkit over the SVG grid. */
  const chart = (
    view: Kundali['charts']['lagna'],
    x: number,
    y: number,
    size: number,
    marks?: Kundali['planets'],
  ) => {
    if (!hi) {
      chartAt(renderKundaliChartSvg(view, { size: 300, ...(marks ? { marks } : {}) }), x, y, size);
      return;
    }
    const labels: { x: number; y: number; text: string; size: number; color: string }[] = [];
    chartAt(
      renderKundaliChartSvg(view, {
        size: 300,
        marks,
        abbr: GRAHA_ABBR_HI,
        onLabel: (l) => labels.push(l),
      }),
      x,
      y,
      size,
    );
    const k2 = size / 300;
    const keep = { x: doc.x, y: doc.y };
    for (const l of labels) {
      // Devanagari reads larger than the Latin codes at one size, and its matras need room.
      doc
        .font(DEVA_FONT_NAMES.B)
        .fontSize(l.size * k2 * 0.88)
        .fillColor(l.color);
      const tw = doc.widthOfString(l.text);
      doc.text(l.text, x + l.x * k2 - tw / 2, y + l.y * k2, {
        baseline: 'alphabetic',
        lineBreak: false,
      });
    }
    doc.x = keep.x;
    doc.y = keep.y;
  };

  // ── 1. Cover ──
  doc.rect(0, 0, W, 140).fill(BRAND);
  doc.fillColor('#FFFFFF').fontSize(10);
  w.text('B', L('coverTitle'), M, 40, { characterSpacing: hi ? 0 : 2 });
  doc.fontSize(26);
  w.text('B', A(k.name), M, 58, { width: CW });
  const [date, time] = meta.birthDateTime.split('T');
  doc.fontSize(11).fillColor('#E9DEF6');
  w.text(
    'R',
    [date, time?.slice(0, 5), A(meta.place), meta.timezone].filter(Boolean).join('  ·  '),
    M,
    doc.y + 4,
    {
      width: CW,
    },
  );

  const planet = (c: string) => k.planets.find((p) => p.code === c)!;
  const facts: [string, string][] = [
    [L('lagna'), sign(planet('As').signNumber, k.lagnaSign)],
    [L('moonSign'), sign(planet('Mo').signNumber, k.moonSign)],
    [L('nakshatra'), B(k.nakshatra, NAKSHATRAS_HI[k.nakshatra])],
    [
      L('tithi'),
      // "Shukla Ekadashi" → "शुक्ल एकादशी", word by word.
      B(
        k.panchang.tithi,
        k.panchang.tithi
          .split(' ')
          .map((t) => TITHIS_HI[t] ?? t)
          .join(' '),
      ),
    ],
    [L('yoga'), B(k.panchang.yoga, PANCHANG_YOGAS_HI[k.panchang.yoga])],
    [L('ayanamsa'), `${k.ayanamsa.toFixed(4)}°`],
  ];
  facts.forEach(([label, value], i) => {
    const x = M + (i % 3) * (CW / 3);
    const y = 162 + Math.floor(i / 3) * 40;
    doc.fontSize(8.5).fillColor(MUTED);
    w.text('R', hi ? label : label.toUpperCase(), x, y, { characterSpacing: hi ? 0 : 0.8 });
    doc.fontSize(13).fillColor(TEXT);
    w.text('B', value, x, y + 12, { width: CW / 3 - 8 });
  });

  const size = (CW - 20) / 2;
  const chartY = 262;
  const grahas = k.planets;
  doc.fontSize(11).fillColor(TEXT);
  w.text('B', L('lagnaChart'), M, chartY);
  w.text('B', L('navamsaChart'), M + size + 20, chartY);
  chart(k.charts.lagna, M, chartY + 18, size, grahas);
  chart(k.charts.navamsa, M + size + 20, chartY + 18, size);
  const legendY = chartY + 26 + size;
  doc.fontSize(8.5).fillColor(MUTED);
  w.text(
    'R',
    `${PDF_MARKS.map((m) => `${m.symbol} ${MARK_LABELS[m.label][lang]}`).join('    ')}    ${L('chartLegend')}`,
    M,
    legendY,
    { width: CW },
  );

  // ── 2. Planets ──
  doc.addPage();
  heading(L('planetsTitle'), L('planetsSub'));
  table({
    headers: [
      L('colGraha'),
      L('colSign'),
      L('colDegree'),
      L('colHouse'),
      L('nakshatra'),
      L('colPada'),
      L('colDignity'),
      L('colFlags'),
    ],
    cols: [72, 70, 66, 42, 92, 34, 64, 67],
    rows: k.planets.map((p) => [
      graha(p.code as GrahaCode | 'As', p.name),
      sign(p.signNumber, p.sign),
      A(p.degree),
      p.code === 'As' ? '1' : String(p.house),
      B(p.nakshatra, NAKSHATRAS_HI[p.nakshatra]),
      String(p.nakshatraPada),
      p.code === 'As' ? '' : B(cap(p.dignity), DIGNITY_HI[p.dignity]),
      PDF_MARKS.filter((m) => m.has(p) && FLAG_LABELS[m.label])
        .map((m) => FLAG_LABELS[m.label][lang])
        .join(', '),
    ]),
  });

  // ── 3. Dasha ──
  const span = (from: string, to: string) => (hi ? `${from} से ${to} तक` : `${from} to ${to}`);
  heading(L('dashaTitle'), L('dashaSub'), 60 + 10 * 18);
  table({
    headers: [L('colMaha'), L('colFrom'), L('colTo'), L('colRunningAntar')],
    cols: [110, 100, 100, 197],
    rows: k.dashas.map((d) => {
      const a = d.antardashas.find((x) => x.current);
      return [
        graha(d.lord, d.planet),
        d.start,
        d.end,
        a ? `${graha(a.lord, a.planet)} (${span(a.start, a.end)})` : '',
      ];
    }),
    highlight: (i) => k.dashas[i].current,
  });
  if (hi) {
    // The running periods, down to the pratyantar, and the running Yogini.
    const maha = k.dashas.find((d) => d.current);
    const antar = maha?.antardashas.find((a) => a.current);
    const prat = antar?.pratyantars?.find((p) => p.current);
    const yog = k.yogini.find((y) => y.current);
    const yAntar = yog?.antardashas?.find((a) => a.current);
    const chain = [maha, antar, prat].filter(Boolean) as {
      lord: GrahaCode;
      planet: string;
      end: string;
    }[];
    ensure(50);
    doc.fontSize(11).fillColor(TEXT);
    w.text('B', L('runningNow'), M, doc.y);
    doc.fontSize(9.5).fillColor(TEXT);
    if (chain.length)
      w.text(
        'R',
        `${L('vimshottari')}: ${chain.map((c) => graha(c.lord, c.planet)).join(' › ')} (${chain.at(-1)!.end} ${L('until')})`,
        { width: CW },
      );
    if (yog)
      w.text(
        'R',
        `${L('yogini')}: ${[yog, yAntar]
          .filter(Boolean)
          .map((y) => y!.yoginiHi)
          .join(' › ')} (${(yAntar ?? yog).end} ${L('until')})`,
        { width: CW },
      );
    doc.moveDown(0.8);
  }

  // ── 4. Doshas and strength ──
  heading(L('yogasTitle'), L('yogasSub'));
  if (!k.yogas.length) {
    doc.fontSize(9.5).fillColor(TEXT);
    w.text('R', L('noYoga'), M, doc.y);
  }
  for (const y of k.yogas) {
    ensure(48);
    doc
      .fontSize(10.5)
      .fillColor(y.effect === 'shubh' ? TONE_COLOUR.favourable : TONE_COLOUR.challenging);
    w.text('B', `${B(y.name, y.nameHi)}${y.strong ? '' : L('weak')}`, M, doc.y);
    doc.fontSize(9.5).fillColor(TEXT);
    w.text('R', `${B(y.why, y.whyHi)} ${B(y.result, y.resultHi)}`, { width: CW });
    const src = [y.source.book, y.source.chapter].filter(Boolean).join(', ');
    doc.fontSize(8).fillColor(MUTED);
    w.text('R', src, { width: CW });
    doc.moveDown(0.4);
  }
  doc.moveDown(0.4);
  heading(L('doshasTitle'));
  for (const d of k.doshas) {
    ensure(36);
    doc.fontSize(10.5).fillColor(DOSHA_COLOUR[d.status]);
    w.text('B', `${B(d.name, d.nameHi)}: ${DOSHA_LABELS[doshaLabelKey(d)][lang]}`, M, doc.y);
    doc.fontSize(9.5).fillColor(TEXT);
    w.text('R', B(d.note, d.noteHi), { width: CW });
    for (const r of d.reductions) w.text('R', `• ${B(r.text, r.textHi)}`, { width: CW });
    doc.moveDown(0.4);
  }
  doc.moveDown(0.4);
  heading(L('shadbalaTitle'), L('shadbalaSub'), 60 + 8 * 18);
  table({
    headers: [
      L('colGraha'),
      L('colRupas'),
      L('colRequired'),
      L('colRatio'),
      L('colRank'),
      L('colStrength'),
    ],
    cols: [90, 80, 80, 80, 60, 117],
    rows: k.shadbala.rows.map((r) => [
      graha(r.graha, GRAHAS[r.graha].name),
      r.rupas.toFixed(2),
      r.requiredRupas.toFixed(2),
      r.ratio.toFixed(2),
      String(r.rank),
      r.ratio >= 1 ? L('strong') : L('weakWord'),
    ]),
  });

  // ── 5. Readings ──
  const notes = hi ? k.predictionNotesHi : k.predictionNotes;
  doc.moveDown(0.4);
  heading(L('areasTitle'), notes[0], 200);
  for (const p of k.predictions) {
    ensure(110);
    const y = doc.y;
    doc.fontSize(12.5).fillColor(TEXT);
    w.text('B', B(p.title, p.titleHi), M, y);
    const tag = `${TONE_LABELS[p.tone][lang]}${p.activeNow ? `  ·  ${L('activeNow')}` : ''}`;
    doc.fontSize(9).fillColor(TONE_COLOUR[p.tone]);
    w.text('B', tag, M, y + 2, {
      width: CW,
      align: 'right',
    });
    doc.y = y + 18;
    doc.fontSize(10).fillColor(TEXT);
    w.text('R', B(p.text, p.textHi), M, doc.y, { width: CW });
    doc.moveDown(0.3);
    for (const f of p.factors) {
      ensure(14);
      doc.fontSize(8.8).fillColor(f.points > 0 ? TONE_COLOUR.favourable : TONE_COLOUR.challenging);
      w.text('R', f.points > 0 ? '+' : '-', M + 6, doc.y, { continued: true, width: CW - 6 });
      doc.fillColor(MUTED);
      w.text('R', `  ${B(f.text, f.textHi)}`);
    }
    doc.moveDown(0.9);
  }
  ensure(60);
  doc.moveDown(0.5);
  doc.fontSize(8.5).fillColor(MUTED);
  w.text('I', notes.slice(1).join(' '), M, doc.y, { width: CW });

  // ── 6. House readings (bhava phal) ──
  const hr = k.houseReadings;
  doc.addPage();
  heading(L('housesTitle'), B(hr.notes[0].text, hr.notes[0].textHi), 160);
  for (const h of hr.houses) {
    ensure(80);
    doc.fontSize(11).fillColor(TEXT);
    w.text(
      'B',
      `${L('houseWord')} ${h.house} · ${B(h.name, h.nameHi)} — ${B(h.theme, h.themeHi)}`,
      M,
      doc.y,
      {
        width: CW,
      },
    );
    doc.fontSize(8.5).fillColor(MUTED);
    w.text(
      'R',
      hi
        ? `${h.signNameHi} · स्वामी ${h.lordNameHi} भाव ${h.lordHouse} में`
        : `${h.signName} · lord ${h.lordName} in house ${h.lordHouse}`,
      { width: CW },
    );
    doc.fontSize(9.5).fillColor(TEXT);
    w.text('R', B(h.lordText, h.lordTextHi), { width: CW });
    for (const n of h.lordNotes) {
      doc.fontSize(8.8).fillColor(MUTED);
      w.text('R', `• ${B(n.text, n.textHi)}`, { width: CW });
    }
    for (const o of h.occupants) {
      ensure(28);
      doc.fontSize(9.5).fillColor(TEXT);
      w.text('B', `${B(o.name, o.nameHi)}: `, { continued: true, width: CW });
      w.text('R', B(o.text, o.textHi));
      for (const n of o.notes) {
        doc.fontSize(8.8).fillColor(MUTED);
        w.text('R', `• ${B(n.text, n.textHi)}`, { width: CW });
      }
    }
    doc.moveDown(0.6);
  }
  ensure(50);
  const { planets: ps, lords: ls } = hr.sources;
  doc.fontSize(8.5).fillColor(MUTED);
  w.text(
    'I',
    hi
      ? `स्रोत: भावों में ग्रह — ${ps.book}, ${ps.chapter}; भाव स्वामी — ${ls.book}, ${ls.chapter}। ${ps.noteHi ?? ''}। ${hr.notes[1].textHi}`
      : `Sources: grahas in houses — ${ps.book}, ${ps.chapter}; house lords — ${ls.book}, ${ls.chapter}. ${ps.note ?? ''}. ${hr.notes[1].text}`,
    M,
    doc.y,
    { width: CW },
  );

  // ── 7. Remedies (upaya) ──
  const rp = k.remedies;
  doc.addPage();
  heading(L('remediesTitle'), B(rp.disclaimer.text, rp.disclaimer.textHi), 120);
  if (!rp.items.length)
    for (const g of rp.general) {
      doc.fontSize(9.5).fillColor(TEXT);
      w.text('R', `• ${B(g.text, g.textHi)}`, { width: CW });
    }
  for (const r of rp.items) {
    ensure(110);
    doc.fontSize(11).fillColor(TEXT);
    w.text('B', B(r.name, r.nameHi), M, doc.y, { width: CW });
    for (const why of r.reasons) {
      doc.fontSize(8.8).fillColor(MUTED);
      w.text('I', B(why.text, why.textHi), { width: CW });
    }
    const line = (label: string, text: string) => {
      ensure(16);
      doc.fontSize(9.3).fillColor(TEXT);
      w.text('B', `${label}: `, { continued: true, width: CW });
      w.text('R', text);
    };
    // English (Helvetica) prints the transliteration; Hindi prints the Devanagari mantra too.
    line(
      L('mantra'),
      hi
        ? `${r.mantra.deva} (${r.mantra.latin})। ${r.mantra.textHi}`
        : `${ascii(r.mantra.latin)}. ${r.mantra.text}`,
    );
    line(L('daan'), B(r.daan.text, r.daan.textHi));
    line(L('fast'), B(r.fast.text, r.fast.textHi));
    for (const x of [...r.practices, ...r.extras]) line(L('practice'), B(x.text, x.textHi));
    if (r.gemstone)
      line(
        L('gemOptional'),
        hi
          ? `${r.gemstone.nameHi}। ${r.gemstone.textHi} ${r.gemstone.cautionHi}`
          : `${r.gemstone.text} ${r.gemstone.caution}`,
      );
    else if (r.gemstoneNote) line(L('gem'), B(r.gemstoneNote.text, r.gemstoneNote.textHi));
    doc.moveDown(0.6);
  }
  ensure(40);
  const books = Object.values(rp.sources)
    .map((s) => `${s.book}, ${s.chapter}`)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join('; ');
  doc.fontSize(8.5).fillColor(MUTED);
  w.text(
    'I',
    hi
      ? `स्रोत: ${books}। ${rp.sources.mantra.noteHi ?? ''}`
      : 'Sources: ' + books + `. ${(rp.sources.mantra.note ?? '').replace(/\.?$/, '.')}`,
    M,
    doc.y,
    { width: CW },
  );

  // Footer on every page.
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    // Writing below the bottom margin would otherwise start a new page.
    doc.page.margins.bottom = 0;
    doc.fontSize(8).fillColor(MUTED);
    w.text(
      'R',
      `${A(k.name)}  ·  ${L('generated')} ${meta.generatedAt.toISOString().slice(0, 10)}  ·  ${L('page')} ${i + 1} ${L('of')} ${range.count}`,
      M,
      H - M + 6,
      { width: CW, align: 'center', lineBreak: false },
    );
  }
  doc.end();
  return done;
}
