import PDFDocument from 'pdfkit';
import SVGtoPDF from 'svg-to-pdfkit';
import { GRAHAS, type PredictionTone } from '../constants';
import type { Kundali } from '../interfaces/kundali.interface';
import { PDF_MARKS, renderKundaliChartSvg } from './kundali-chart.svg';

/**
 * The downloadable Janam Kundali (A4 PDF). Pure: takes the computed kundali and birth details.
 *   1. Cover — birth details, key facts, Lagna and Navamsa charts
 *   2. Planets · 3. Vimshottari dasha · 4. Doshas and Shad Bala
 *   5. Life-area readings (rule-based) · disclaimer
 */

export interface KundaliReportMeta {
  /** Local birth date-time as entered, "YYYY-MM-DDTHH:mm:ss". */
  birthDateTime: string;
  place: string;
  timezone: string;
  generatedAt: Date;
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
const TONE_LABEL: Record<PredictionTone, string> = {
  favourable: 'Favourable',
  mixed: 'Mixed',
  challenging: 'Needs care',
};
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/**
 * Helvetica (WinAnsi) has no prime marks or most accented Latin: 12°04′31″ prints as 12°04'31"
 * and Pathānkot as Pathankot. (Devanagari would need an embedded font.)
 */
const ascii = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/′/g, "'")
    .replace(/″/g, '"')
    .replace(/−/g, '-');
const FLAGS: Record<string, string> = {
  Retrograde: 'Retro',
  Combust: 'Combust',
  Vargottama: 'Varg.',
};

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
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: M, bottom: M + 10, left: M, right: M },
    bufferPages: true,
    info: {
      Title: `Janam Kundali — ${k.name}`,
      Author: 'VastuJyoti',
      Subject: 'Vedic birth chart',
    },
  });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) =>
    doc.on('end', () => resolve(Buffer.concat(chunks))),
  );

  const ensure = (h: number) => {
    if (doc.y + h > H - M - 20) doc.addPage();
  };
  /** `keep` = space the heading's content needs, so short sections do not split. */
  const heading = (title: string, sub?: string, keep = 60) => {
    ensure(keep);
    doc.font('Helvetica-Bold').fontSize(16).fillColor(TEXT).text(title, M, doc.y);
    if (sub) doc.font('Helvetica').fontSize(9.5).fillColor(MUTED).text(sub, { width: CW });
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
        doc
          .font(bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(bold ? 8.5 : 9)
          .fillColor(bold ? MUTED : TEXT)
          .text(c, x, y + 5, { width: cols[i] - 6, lineBreak: false, ellipsis: true });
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

  // ── 1. Cover ──
  doc.rect(0, 0, W, 140).fill(BRAND);
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('JANAM KUNDALI', M, 40, { characterSpacing: 2 });
  doc.fontSize(26).text(ascii(k.name), M, 58, { width: CW });
  const [date, time] = meta.birthDateTime.split('T');
  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#E9DEF6')
    .text(
      [date, time?.slice(0, 5), ascii(meta.place), meta.timezone].filter(Boolean).join('  ·  '),
      M,
      doc.y + 4,
      {
        width: CW,
      },
    );

  const facts: [string, string][] = [
    ['Lagna', k.lagnaSign],
    ['Moon sign', k.moonSign],
    ['Nakshatra', k.nakshatra],
    ['Tithi', k.panchang.tithi],
    ['Yoga', k.panchang.yoga],
    ['Ayanamsa (Lahiri)', `${k.ayanamsa.toFixed(4)}°`],
  ];
  facts.forEach(([label, value], i) => {
    const x = M + (i % 3) * (CW / 3);
    const y = 162 + Math.floor(i / 3) * 40;
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor(MUTED)
      .text(label.toUpperCase(), x, y, { characterSpacing: 0.8 });
    doc
      .font('Helvetica-Bold')
      .fontSize(13)
      .fillColor(TEXT)
      .text(value, x, y + 12, { width: CW / 3 - 8 });
  });

  const size = (CW - 20) / 2;
  const chartY = 262;
  const grahas = k.planets;
  doc.font('Helvetica-Bold').fontSize(11).fillColor(TEXT).text('Lagna chart (D1)', M, chartY);
  doc.text('Navamsa (D9)', M + size + 20, chartY);
  chartAt(
    renderKundaliChartSvg(k.charts.lagna, { size: 300, marks: grahas }),
    M,
    chartY + 18,
    size,
  );
  chartAt(renderKundaliChartSvg(k.charts.navamsa, { size: 300 }), M + size + 20, chartY + 18, size);
  const legendY = chartY + 26 + size;
  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      `${PDF_MARKS.map((m) => `${m.symbol} ${m.label}`).join('    ')}    La = Lagna. Small numbers are degrees in the sign; corner numbers are signs (1 = Mesha).`,
      M,
      legendY,
      { width: CW },
    );

  // ── 2. Planets ──
  doc.addPage();
  heading('Planetary positions', 'Sidereal (Lahiri) longitudes at birth');
  table({
    headers: ['Graha', 'Sign', 'Degree', 'House', 'Nakshatra', 'Pada', 'Dignity', 'Flags'],
    cols: [72, 70, 66, 42, 92, 34, 64, 67],
    rows: k.planets.map((p) => [
      p.name,
      p.sign,
      ascii(p.degree),
      p.code === 'As' ? '1' : String(p.house),
      p.nakshatra,
      String(p.nakshatraPada),
      p.code === 'As' ? '' : cap(p.dignity),
      PDF_MARKS.filter((m) => m.has(p) && FLAGS[m.label])
        .map((m) => FLAGS[m.label])
        .join(', '),
    ]),
  });

  // ── 3. Dasha ──
  heading('Vimshottari dasha', 'Mahadashas from birth; the running period is shaded', 60 + 10 * 18);
  table({
    headers: ['Mahadasha', 'From', 'To', 'Running antardasha'],
    cols: [110, 100, 100, 197],
    rows: k.dashas.map((d) => {
      const a = d.antardashas.find((x) => x.current);
      return [d.planet, d.start, d.end, a ? `${a.planet} (${a.start} to ${a.end})` : ''];
    }),
    highlight: (i) => k.dashas[i].current,
  });

  // ── 4. Doshas and strength ──
  heading('Doshas');
  for (const d of k.doshas) {
    ensure(36);
    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor(d.present ? TONE_COLOUR.challenging : TONE_COLOUR.favourable)
      .text(`${d.name}: ${d.present ? 'present' : 'not present'}`, M, doc.y);
    doc.font('Helvetica').fontSize(9.5).fillColor(TEXT).text(d.note, { width: CW });
    doc.moveDown(0.4);
  }
  doc.moveDown(0.4);
  heading('Shad Bala', 'Six-fold strength in rupas against the classical minimum', 60 + 8 * 18);
  table({
    headers: ['Graha', 'Rupas', 'Required', 'Ratio', 'Rank', 'Strength'],
    cols: [90, 80, 80, 80, 60, 117],
    rows: k.shadbala.rows.map((r) => [
      GRAHAS[r.graha].name,
      r.rupas.toFixed(2),
      r.requiredRupas.toFixed(2),
      r.ratio.toFixed(2),
      String(r.rank),
      r.ratio >= 1 ? 'Strong' : 'Weak',
    ]),
  });

  // ── 5. Readings ──
  doc.moveDown(0.4);
  heading('Life-area readings', k.predictionNotes[0], 200);
  for (const p of k.predictions) {
    ensure(110);
    const y = doc.y;
    doc.font('Helvetica-Bold').fontSize(12.5).fillColor(TEXT).text(p.title, M, y);
    const tag = `${TONE_LABEL[p.tone]}${p.activeNow ? '  ·  Active now' : ''}`;
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .fillColor(TONE_COLOUR[p.tone])
      .text(tag, M, y + 2, {
        width: CW,
        align: 'right',
      });
    doc.y = y + 18;
    doc.font('Helvetica').fontSize(10).fillColor(TEXT).text(p.text, M, doc.y, { width: CW });
    doc.moveDown(0.3);
    for (const f of p.factors) {
      ensure(14);
      doc
        .font('Helvetica')
        .fontSize(8.8)
        .fillColor(f.points > 0 ? TONE_COLOUR.favourable : TONE_COLOUR.challenging)
        .text(f.points > 0 ? '+' : '-', M + 6, doc.y, { continued: true, width: CW - 6 })
        .fillColor(MUTED)
        .text(`  ${f.text}`);
    }
    doc.moveDown(0.9);
  }
  ensure(60);
  doc.moveDown(0.5);
  doc
    .font('Helvetica-Oblique')
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(k.predictionNotes.slice(1).join(' '), M, doc.y, { width: CW });

  // Footer on every page.
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    // Writing below the bottom margin would otherwise start a new page.
    doc.page.margins.bottom = 0;
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(MUTED)
      .text(
        `${ascii(k.name)}  ·  Generated ${meta.generatedAt.toISOString().slice(0, 10)}  ·  Page ${i + 1} of ${range.count}`,
        M,
        H - M + 6,
        { width: CW, align: 'center', lineBreak: false },
      );
  }
  doc.end();
  return done;
}
