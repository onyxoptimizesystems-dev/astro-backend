/**
 * Week check (PKV p.118-120, after Prashna Madhaviyam): a planet in the 3rd, 6th, 8th or 12th
 * from the aroodha marks its weekday last week — a malefic a harder day, a benefic a gain. The
 * same houses counted from the lagna mark the coming week. Shown only when the user chose the
 * aroodha; worded gently, as a check the user can compare with their own week.
 * Pure — no Nest, DB or HTTP.
 */
import { GRAHA_ORDER, GrahaCode } from '../../astrology/constants';
import { DAY_MS, zoneDate } from '../../astrology/engine/time.utils';
import {
  Bilingual,
  GRAHA_WEEKDAY,
  GRAHA_WEEKDAY_INDEX,
  WEEK_CHECK_HOUSES,
  WEEK_CHECK_MAX_ROWS,
  WEEK_GAIN,
  WEEK_TROUBLE,
} from '../constants';
import { Aroodha, CategoryInsight, InsightItem, PrashnaChart } from '../interfaces/prashna.interface';
import { houseFromAroodha } from './aroodha.engine';
import { formatDay, item, src } from './insights/insight.utils';
import { isBenefic } from './prashna-chart.engine';

const HARDER: Bilingual = { en: 'A harder day', hi: 'कठिन दिन' };
const BETTER: Bilingual = { en: 'A good day', hi: 'अच्छा दिन' };

/** The date of that weekday last week (1–7 days back) or in the coming week (1–7 days ahead). */
function dayOf(c: PrashnaChart, weekday: number, past: boolean): string {
  const today = zoneDate(c.utcMs, c.timeZone);
  const todayWeekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const offset = past ? -(((todayWeekday - weekday + 7) % 7) || 7) : ((weekday - todayWeekday + 7) % 7) || 7;
  return new Date(Date.parse(`${today}T00:00:00Z`) + offset * DAY_MS).toISOString().slice(0, 10);
}

function rows(c: PrashnaChart, houseOf: (x: GrahaCode) => number, past: boolean): InsightItem[] {
  const found = GRAHA_ORDER.flatMap((x) => {
    if (!WEEK_CHECK_HOUSES.includes(houseOf(x))) return [];
    const good = isBenefic(c, x);
    const what = (good ? WEEK_GAIN : WEEK_TROUBLE)[x];
    const rank = WEEK_CHECK_HOUSES.indexOf(houseOf(x));
    return what ? [{ x, good, what, rank, date: dayOf(c, GRAHA_WEEKDAY_INDEX[x], past) }] : [];
  });
  // The 8th house first; Saturn and Rahu share Saturday, Mars and Ketu Tuesday: one row per day.
  found.sort((a, b) => a.rank - b.rank);
  const byDay = found.filter((f, i) => found.findIndex((g) => g.date === f.date) === i);
  return byDay
    .slice(0, WEEK_CHECK_MAX_ROWS)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ x, good, what, date }) => {
      const day = GRAHA_WEEKDAY[x];
      const when = formatDay(date);
      return item(
        `WEEK-${past ? 'PAST' : 'NEXT'}-${x}`,
        past
          ? { en: `Last ${day.en} (${when})`, hi: `पिछला ${day.hi} (${when})` }
          : { en: `Coming ${day.en} (${when})`, hi: `आने वाला ${day.hi} (${when})` },
        good ? BETTER : HARDER,
        past
          ? { en: `May have brought ${what.en}.`, hi: `उस दिन का संकेत: ${what.hi}।` }
          : { en: `May bring ${what.en}.`, hi: `इस दिन का संकेत: ${what.hi}।` },
        src('PKV', past ? 119 : 120),
      );
    });
}

/** Last week's rows: the 3rd/6th/8th/12th from the chosen sign (lagna-independent). */
export const pastWeekRows = (c: PrashnaChart, aroodha: Aroodha) =>
  rows(c, (x) => houseFromAroodha(aroodha, c.grahas[x].sign), true);

/** The coming week's rows: the same houses from the lagna. */
export const nextWeekRows = (c: PrashnaChart) => rows(c, (x) => c.grahas[x].house, false);

/** The panel's title and note (the rows go in between). */
export const WEEK_PANEL: Omit<CategoryInsight, 'items'> = {
  title: 'Your week',
  titleHi: 'आपका सप्ताह',
  note: 'Last week is read from the sign you chose, the coming week from the lagna. If last week matches, the reading suits you. Treat it as a gentle check, not a forecast.',
  noteHi: 'पिछला सप्ताह आपकी चुनी राशि से और आने वाला सप्ताह लग्न से पढ़ा गया है। पिछला सप्ताह मेल खाए तो यह कुंडली आप पर ठीक बैठती है। इसे हल्की जाँच मानें, भविष्यवाणी नहीं।',
};

/** The panel around a set of rows; null when there are none. */
export const weekPanel = (items: InsightItem[]): CategoryInsight | null => (items.length ? { ...WEEK_PANEL, items } : null);

export function weekCheck(c: PrashnaChart, aroodha: Aroodha): CategoryInsight | null {
  if (aroodha.source !== 'chosen') return null;
  return weekPanel([...pastWeekRows(c, aroodha), ...nextWeekRows(c)]);
}
