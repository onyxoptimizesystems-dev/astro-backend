/**
 * Turns a computed kundali into a compact plain-text brief for the AI chat. Pure, so the exact
 * context Claude sees can be printed and checked in a script.
 */
import { GRAHAS } from '../constants';
import type { Kundali } from '../interfaces/kundali.interface';

export interface ChatContextMeta {
  /** Local birth date-time as entered. */
  birthDateTime: string;
  place: string;
  /** Today's date in the profile's time zone, YYYY-MM-DD. */
  today: string;
}

export function chartBrief(k: Kundali, meta: ChatContextMeta): string {
  const lines: string[] = [
    `Name: ${k.name}. Born ${meta.birthDateTime.replace('T', ' ')} at ${meta.place}. Today is ${meta.today}.`,
    `Lagna ${k.lagnaSign}, Moon sign ${k.moonSign}, birth nakshatra ${k.nakshatra}. Lahiri ayanamsa ${k.ayanamsa.toFixed(4)}°.`,
    '',
    'Planets (sign, degree, house from lagna, nakshatra-pada, dignity, flags):',
  ];
  for (const p of k.planets) {
    const flags = [
      p.retrograde && 'retrograde',
      p.combust && 'combust',
      p.vargottama && 'vargottama',
    ].filter(Boolean);
    lines.push(
      `- ${p.name}: ${p.sign} ${p.degree}, house ${p.house}, ${p.nakshatra}-${p.nakshatraPada}` +
        (p.code === 'As' ? '' : `, ${p.dignity}`) +
        (flags.length ? `, ${flags.join(', ')}` : ''),
    );
  }

  lines.push('', 'Vimshottari mahadashas:');
  for (const d of k.dashas) {
    const running = d.current ? d.antardashas.find((a) => a.current) : undefined;
    lines.push(
      `- ${d.planet} ${d.start} to ${d.end}` +
        (running
          ? ` (RUNNING; antardasha ${running.planet} ${running.start} to ${running.end})`
          : ''),
    );
  }

  lines.push('', 'Doshas:');
  for (const d of k.doshas)
    lines.push(`- ${d.name}: ${d.present ? 'present' : 'absent'}. ${d.note}`);

  lines.push('', 'Shad Bala (rupas / required, rank):');
  for (const r of k.shadbala.rows) {
    lines.push(
      `- ${GRAHAS[r.graha].name}: ${r.rupas.toFixed(2)} / ${r.requiredRupas.toFixed(2)}, rank ${r.rank}`,
    );
  }

  lines.push('', `Sarvashtakavarga by sign from Mesha: ${k.ashtakavarga.sarva.join(', ')}.`);

  lines.push('', "The app's rule-based readings (tone, then the facts behind it):");
  for (const p of k.predictions) {
    lines.push(
      `- ${p.title}: ${p.tone}${p.activeNow ? ', active in the running dasha' : ''}. ` +
        p.factors.map((f) => f.text).join(' '),
    );
  }
  return lines.join('\n');
}
