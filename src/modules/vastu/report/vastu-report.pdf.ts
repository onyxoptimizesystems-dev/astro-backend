import PDFDocument from 'pdfkit';
import SVGtoPDF from 'svg-to-pdfkit';
import { Finding, ScoreBand, VastuAnalysisResult } from '../interfaces/analysis-result.interface';
import { PlanModel } from '../interfaces/plan-model.interface';
import { iconSvg, ItemTone, MAP_COLOURS as C, renderVastuMapSvg } from './vastu-map.svg';

/**
 * The downloadable Vastu report (A4 PDF):
 *   1. Cover — property, score ring, grade, counts, and the Vastu map
 *   2. Room & area scores
 *   3. Defects with remedies · 4. Strengths
 *   5. One page per furnished room — its own 8-direction map with item icons, and each item's checks
 *   6. Disclaimer
 */

export interface ReportMeta {
  propertyName: string;
  address?: string | null;
  floorLabel: string;
  planType: string;
  analysedAt: Date;
}

const BRAND = '#1F8A5B';
const BRAND_DARK = '#14603F';
const TEXT = C.ink;
const MUTED = '#6B6884';
const LINE = '#E7E2D9';
const BAND_LABEL: Record<ScoreBand, string> = { green: 'Good', amber: 'Fair', red: 'Needs work' };
const ZONE: Record<string, string> = {
  N: 'north',
  NE: 'north-east',
  E: 'east',
  SE: 'south-east',
  S: 'south',
  SW: 'south-west',
  W: 'west',
  NW: 'north-west',
  C: 'centre',
};
const FACING_WORD: Record<string, string> = {
  bed: 'Head points',
  cash_locker: 'Door opens',
};
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1).replace(/_/g, ' ');

const M = 44; // page margin
const W = 595.28; // A4
const H = 841.89;
const CW = W - M * 2;

export function itemTones(result: VastuAnalysisResult): Record<string, ItemTone> {
  const tones: Record<string, ItemTone> = {};
  for (const f of result.strengths) tones[f.subjectId] = 'good';
  for (const f of result.defects) tones[f.subjectId] = 'bad';
  return tones;
}

export function buildVastuReportPdf(
  model: PlanModel,
  result: VastuAnalysisResult,
  meta: ReportMeta,
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: M, bottom: M + 10, left: M, right: M },
    bufferPages: true,
    info: {
      Title: `Vastu report — ${meta.propertyName}, ${meta.floorLabel}`,
      Author: 'VastuJyoti',
      Subject: 'Vastu Shastra analysis',
    },
  });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  const tones = itemTones(result);
  const bands = Object.fromEntries(result.subjectScores.map((s) => [s.subjectId, s.band])) as Record<
    string,
    ScoreBand
  >;
  const svg = (markup: string, x: number, y: number, w: number, h: number) =>
    SVGtoPDF(doc, markup, x, y, { width: w, height: h, assumePt: true, preserveAspectRatio: 'xMidYMid meet' });
  const ensure = (h: number) => {
    if (doc.y + h > H - M - 20) doc.addPage();
  };
  const heading = (title: string, sub?: string) => {
    doc.font('Helvetica-Bold').fontSize(18).fillColor(TEXT).text(title, M, doc.y);
    if (sub) doc.font('Helvetica').fontSize(10).fillColor(MUTED).text(sub);
    doc.moveDown(0.6);
  };
  const tick = (x: number, y: number, ok: boolean) =>
    svg(
      ok
        ? `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="${C.good}" stroke-width="2.4"/><path d="m8 12 3 3 5-6" fill="none" stroke="${C.good}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        : `<svg viewBox="0 0 24 24"><path d="M12 3 2.5 20h19z" fill="none" stroke="${C.bad}" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 10v4M12 17v.5" stroke="${C.bad}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
      x,
      y,
      11,
      11,
    );

  // ── 1. Cover ──
  doc.rect(0, 0, W, 150).fill(BRAND);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10).text('VASTU REPORT', M, 40, { characterSpacing: 2 });
  doc.fontSize(26).text(meta.propertyName, M, 58, { width: CW });
  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#DDF1E6')
    .text(
      [meta.floorLabel, cap(meta.planType), meta.address, meta.analysedAt.toDateString().slice(4)]
        .filter(Boolean)
        .join('  ·  '),
      M,
      doc.y + 4,
      { width: CW },
    );

  // Score ring
  const ringX = M + 70;
  const ringY = 250;
  const band = C.band[result.band];
  doc.lineWidth(12).strokeColor('#EFEBE4').circle(ringX, ringY, 52).stroke();
  const frac = Math.max(0.001, Math.min(1, result.overallScore / 100));
  const a0 = -Math.PI / 2;
  const a1 = a0 + frac * 2 * Math.PI;
  doc
    .lineWidth(12)
    .lineCap('round')
    .strokeColor(band.main)
    .path(
      `M ${ringX + 52 * Math.cos(a0)} ${ringY + 52 * Math.sin(a0)} A 52 52 0 ${frac > 0.5 ? 1 : 0} 1 ${ringX + 52 * Math.cos(a1)} ${ringY + 52 * Math.sin(a1)}`,
    )
    .stroke();
  doc.font('Helvetica-Bold').fontSize(34).fillColor(TEXT).text(String(result.overallScore), ringX - 50, ringY - 22, {
    width: 100,
    align: 'center',
  });
  doc.font('Helvetica').fontSize(9).fillColor(MUTED).text('out of 100', ringX - 50, ringY + 14, {
    width: 100,
    align: 'center',
  });

  const sx = M + 160;
  doc.font('Helvetica-Bold').fontSize(20).fillColor(band.main).text(cap(result.grade), sx, 200);
  const facts = [
    `${result.defects.length} defect${result.defects.length === 1 ? '' : 's'}  ·  ${result.strengths.length} strengths`,
    result.geometry.entrance
      ? `Main door in pada ${result.geometry.entrance.padaCode} (${result.geometry.entrance.padaDeity}), ${ZONE[result.geometry.entrance.zone8]}`
      : 'Main door not marked',
    `Plot: ${result.geometry.plot.shape}  ·  ${result.geometry.rooms.length} rooms  ·  ${(result.geometry.interiors ?? []).length} interior items`,
  ];
  doc.font('Helvetica').fontSize(11).fillColor(TEXT);
  facts.forEach((f, i) => doc.text(f, sx, 230 + i * 18, { width: CW - 160 }));

  doc.font('Helvetica-Bold').fontSize(12).fillColor(TEXT).text('Vastu map', M, 330);
  doc.font('Helvetica').fontSize(9).fillColor(MUTED).text('North up · 8 directions and the Brahmasthan · rooms coloured by score', M, 346);
  const mapSize = 370;
  doc.roundedRect(M, 362, CW, mapSize + 16, 10).fill('#FAF7F2');
  svg(renderVastuMapSvg(model, { bands, itemTones: tones, size: 500 }), M + (CW - mapSize) / 2, 370, mapSize, mapSize);
  // Legend
  const ly = 362 + mapSize + 26;
  const legend: [string, string][] = [
    [C.band.green.main, 'Good'],
    [C.band.amber.main, 'Fair'],
    [C.band.red.main, 'Needs work'],
    [C.door, 'Main door'],
  ];
  let lx = M;
  doc.font('Helvetica').fontSize(9);
  for (const [colour, label] of legend) {
    doc.circle(lx + 5, ly + 5, 5).fill(colour);
    doc.fillColor(TEXT).text(label, lx + 14, ly + 1, { lineBreak: false });
    lx += 90;
  }

  // ── 2. Scores ──
  doc.addPage();
  heading('Room & area scores', 'Each room, item and the main door, scored out of 100');
  const rowH = 22;
  for (const s of result.subjectScores) {
    ensure(rowH);
    const y = doc.y;
    const b = C.band[s.band];
    doc.font('Helvetica').fontSize(10.5).fillColor(TEXT).text(s.label, M, y + 6, { width: 260, lineBreak: false });
    doc.fillColor(MUTED).fontSize(9).text(cap(s.scope), M + 270, y + 7, { width: 70 });
    doc.roundedRect(M + 350, y + 8, 130, 7, 3.5).fill('#EFEBE4');
    doc.roundedRect(M + 350, y + 8, Math.max(4, (130 * s.score) / 100), 7, 3.5).fill(b.main);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(b.main).text(String(s.score), M + 490, y + 5, { width: 40, align: 'right' });
    doc.moveTo(M, y + rowH).lineTo(M + CW, y + rowH).lineWidth(0.5).strokeColor(LINE).stroke();
    doc.y = y + rowH;
  }

  // ── 3/4. Findings ──
  const findingList = (title: string, sub: string, list: Finding[], ok: boolean) => {
    doc.addPage();
    heading(title, sub);
    if (!list.length) {
      doc.font('Helvetica').fontSize(11).fillColor(MUTED).text(ok ? 'No strengths recorded.' : 'No defects found.');
      return;
    }
    for (const f of list) {
      const remedies = ok ? [] : f.remedies;
      const textH = doc.font('Helvetica').fontSize(11).heightOfString(f.messageEn, { width: CW - 40 });
      const remH = remedies.reduce(
        (h, r) => h + doc.fontSize(9.5).heightOfString(`${r.titleEn}: ${r.descriptionEn}`, { width: CW - 52 }) + 4,
        0,
      );
      const boxH = 30 + textH + (remedies.length ? remH + 14 : 0);
      ensure(boxH + 10);
      const y = doc.y;
      doc.roundedRect(M, y, CW, boxH, 8).fill(ok ? '#F1F8F4' : '#FDF3F2');
      tick(M + 12, y + 12, ok);
      const sev = f.severity >= 4 ? 'MAJOR' : f.severity >= 3 ? 'MODERATE' : 'MINOR';
      doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text(
        ok ? f.subjectLabel.toUpperCase() : `${f.subjectLabel.toUpperCase()}  ·  ${sev}`,
        M + 30,
        y + 12,
        { width: CW - 40 },
      );
      doc.font('Helvetica').fontSize(11).fillColor(TEXT).text(f.messageEn, M + 30, y + 26, { width: CW - 40 });
      if (remedies.length) {
        let ry = y + 30 + textH + 6;
        doc.font('Helvetica-Bold').fontSize(9).fillColor(BRAND_DARK).text('REMEDIES', M + 30, ry);
        ry += 12;
        for (const r of remedies) {
          doc.font('Helvetica-Bold').fontSize(9.5).fillColor(TEXT).text(`• ${r.titleEn}: `, M + 30, ry, {
            continued: true,
            width: CW - 52,
          });
          doc.font('Helvetica').fillColor(MUTED).text(r.descriptionEn);
          ry = doc.y + 4;
        }
      }
      doc.y = y + boxH + 10;
    }
  };
  findingList('Defects', 'What to fix, with remedies — most important first', result.defects, false);
  findingList('Strengths', 'What already follows Vastu', result.strengths, true);

  // ── 5. Room interiors ──
  const interiors = result.geometry.interiors ?? [];
  for (const room of model.rooms.filter((r) => r.interior?.items.length)) {
    doc.addPage();
    heading(`${room.label ?? cap(room.type)} interior`, "The room's own 8 directions · items as placed, with their icons");
    const ms = 300;
    doc.roundedRect(M, doc.y, CW, ms + 12, 10).fill('#FAF7F2');
    svg(renderVastuMapSvg(model, { roomId: room.id, itemTones: tones, size: 500 }), M + (CW - ms) / 2, doc.y + 6, ms, ms);
    doc.y += ms + 26;

    for (const it of interiors.filter((g) => g.roomId === room.id)) {
      const good = result.strengths.filter((f) => f.subjectId === it.id);
      const bad = result.defects.filter((f) => f.subjectId === it.id);
      const lines = [...bad.map((f) => ({ f, ok: false })), ...good.map((f) => ({ f, ok: true }))];
      const rowHeight = 34 + Math.max(lines.length, 1) * 15;
      ensure(rowHeight);
      const y = doc.y;
      const tone = tones[it.id];
      const colour = tone === 'bad' ? C.bad : tone === 'good' ? C.good : MUTED;
      doc.roundedRect(M, y, 30, 30, 6).fill(tone === 'bad' ? '#FDF3F2' : '#EAF5EF');
      svg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">${iconSvg(it.type, 15, 15, 18, colour)}</svg>`,
        M,
        y,
        30,
        30,
      );
      doc.font('Helvetica-Bold').fontSize(11).fillColor(TEXT).text(it.label, M + 42, y + 2);
      const facing = it.facing ? `  ·  ${FACING_WORD[it.type] ?? 'Faces'} ${ZONE[it.facing]}` : '';
      doc.font('Helvetica').fontSize(9).fillColor(MUTED).text(`In the ${ZONE[it.zone]} of the room${facing}`, M + 42, y + 16);
      let ly2 = y + 32;
      if (!lines.length) {
        doc.fontSize(9.5).fillColor(MUTED).text('No specific rule for this spot.', M + 42, ly2);
      }
      for (const { f, ok } of lines) {
        tick(M + 42, ly2, ok);
        doc.font('Helvetica').fontSize(9.5).fillColor(ok ? C.good : C.bad).text(f.messageEn, M + 58, ly2, { width: CW - 60 });
        ly2 = doc.y + 3;
      }
      doc.moveTo(M, ly2 + 4).lineTo(M + CW, ly2 + 4).lineWidth(0.5).strokeColor(LINE).stroke();
      doc.y = ly2 + 10;
    }
  }

  // ── 6. Disclaimer ──
  ensure(90);
  doc.moveDown(1);
  const dy = doc.y;
  const dh = doc.font('Helvetica').fontSize(9).heightOfString(result.disclaimer, { width: CW - 24 }) + 34;
  doc.roundedRect(M, dy, CW, dh, 8).fill('#EEEAF8');
  doc.font('Helvetica-Bold').fontSize(9).fillColor(TEXT).text('PLEASE NOTE', M + 12, dy + 10);
  doc.font('Helvetica').fontSize(9).fillColor(MUTED).text(result.disclaimer, M + 12, dy + 24, { width: CW - 24 });

  // Footer on every page
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(MUTED)
      .text(`VastuJyoti · ${meta.propertyName} · ${meta.floorLabel}`, M, H - 30, { width: CW / 2, lineBreak: false });
    doc.text(`Page ${i + 1} of ${range.count}`, M + CW / 2, H - 30, { width: CW / 2, align: 'right', lineBreak: false });
    doc.page.margins.bottom = bottom;
  }

  doc.end();
  return done;
}
