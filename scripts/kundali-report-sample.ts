/**
 * Writes a sample Janam Kundali PDF without the API or DB.
 * Usage: npx ts-node --files -r tsconfig-paths/register scripts/kundali-report-sample.ts /tmp/kundali.pdf
 */
import { writeFileSync } from 'fs';
import { buildKundali } from '../src/modules/astrology/engine/kundali.builder';
import { buildKundaliReportPdf } from '../src/modules/astrology/report/kundali-report.pdf';

async function main() {
  const out = process.argv[2] ?? 'kundali-sample.pdf';
  const kundali = buildKundali({
    profileId: 'sample',
    name: 'Sample — Pathānkot 1981',
    utcMs: Date.UTC(1981, 11, 23, 4, 10),
    latitude: 32.2643,
    longitude: 75.6421,
    timeZone: 'Asia/Kolkata',
  });
  const pdf = await buildKundaliReportPdf(kundali, {
    birthDateTime: '1981-12-23T09:40:00',
    place: 'Pathānkot, Punjab',
    timezone: 'Asia/Kolkata',
    generatedAt: new Date(),
  });
  writeFileSync(out, pdf);
  console.log(`Wrote ${out} (${(pdf.length / 1024).toFixed(0)} KB)`);
}

void main();
