/**
 * Lal Kitab makaan (P6): what the birth chart says about the home, plus readings for the
 * answers the person gives about their house (door, plot corners, room measures, beams,
 * house signs). Pure; Lal Kitab rules only — the Vastu module stays separate.
 */
import { GRAHA_ORDER, GrahaCode, LK_PLANET_NAMES, LK_PLANETS } from '../constants';
import type {
  LkChart,
  LkMakaan,
  LkMakaanCourtyard,
  LkMakaanInput,
  LkMakaanMeasure,
  LkMakaanSeat,
  LkNote,
  LkText,
  LkTone,
} from '../interfaces/lal-kitab.interface';
import {
  LK_BEAM_DIRECTION,
  LK_BEAMS,
  LK_CORNERS,
  LK_COURTYARDS,
  LK_COW_MOUTH,
  LK_DOORS,
  LK_HOUSE_SIGN_SOURCE,
  LK_HOUSE_SIGNS,
  LK_MAKAAN_PRACTICES,
  LK_MEASURE,
  LK_MEASURE_EFFECT,
  LK_ROOM_NOTE,
  LK_SATURN_BUILDING,
  LK_SATURN_BUILDING_NOTE,
  LK_SEATS,
  LK_SHAPES,
} from '../knowledge/lal-kitab-makaan.data';
import { LK_PLANET_THINGS } from '../knowledge/lal-kitab-planet-house.data';

const en = (g: GrahaCode) => LK_PLANET_NAMES[g].en;
/** "the Sun", "the Moon", but "Mars". */
const enThe = (g: GrahaCode) => (g === 'Su' || g === 'Mo' ? `the ${en(g)}` : en(g));
const hi = (g: GrahaCode) => LK_PLANET_NAMES[g].hi;
const list = (gs: GrahaCode[], name: (g: GrahaCode) => string, and: string) =>
  gs.length < 2
    ? gs.map(name).join('')
    : `${gs.slice(0, -1).map(name).join(', ')} ${and} ${name(gs[gs.length - 1])}`;

/** ((length + width) × 3 − 1) ÷ 8 → remainder (AS p422; the book's worked example 15 × 7 → 1). */
export function lkMeasure(length: number, width: number): LkMakaanMeasure {
  const value = (length + width) * LK_MEASURE.multiplier - LK_MEASURE.minus;
  const remainder = ((value % LK_MEASURE.divisor) + LK_MEASURE.divisor) % LK_MEASURE.divisor;
  return {
    length,
    width,
    value,
    remainder,
    good: (LK_MEASURE.good as readonly number[]).includes(remainder),
    effect: LK_MEASURE_EFFECT[remainder === 0 ? 8 : remainder],
  };
}

/** Beams: total ÷ 4 → 1 royal, 2 unfavourable, 3 raj yoga (AS p423). */
export function lkBeams(count: number) {
  const remainder = count % 4;
  return { count, remainder, text: LK_BEAMS[remainder], direction: LK_BEAM_DIRECTION };
}

export function lkPlot(corners?: number, shape: LkMakaanInput['shape'] = 'regular') {
  if (corners === undefined && shape === 'regular') return null;
  const lines: LkText[] = [];
  let good: boolean | null = null;
  if (corners !== undefined) {
    const c = LK_CORNERS[corners];
    if (c) {
      good = c.good;
      lines.push(c.text);
    } else
      lines.push({
        en: `The book gives no reading for ${corners} corners; four right-angled corners are best.`,
        hi: `${corners} कोनों का फल किताब में नहीं; चार समकोण कोने सबसे उत्तम।`,
      });
  }
  if (shape !== 'regular') {
    good = false;
    lines.push(LK_SHAPES[shape]);
  }
  return { corners: corners ?? null, shape, good, lines };
}

/** A planet's house and tone; a bad Mars counts as troubled wherever it sits. */
function stand(chart: LkChart, code: GrahaCode): { code: GrahaCode; house: number; tone: LkTone } {
  const p = chart.planets.find((x) => x.code === code)!;
  return {
    code,
    house: p.house,
    tone: code === 'Ma' && chart.mars.kind === 'bad' ? 'bad' : p.tone,
  };
}

/** Hostile either way round: the book's iron safe (Saturn) spoils the Moon's corner (AS p424). */
const hostileTo = (g: GrahaCode) =>
  GRAHA_ORDER.filter((x) => LK_PLANETS[g].enemies.includes(x) || LK_PLANETS[x].enemies.includes(g));

/** The home as a 3 × 3 plan with this chart's planets in their parts (AS p65, p424). */
export function lkSeats(chart: LkChart): LkMakaanSeat[] {
  const all = chart.planets.map((p) => stand(chart, p.code));
  return LK_SEATS.map(({ allows, ...s }) => {
    const planets = all.filter((p) => s.houses.includes(p.house));
    // A troubled planet sitting here keeps its own things out (p65), so nothing is allowed back.
    const barred = planets.some((p) => p.tone === 'bad' && allows?.of.includes(p.code));
    return {
      ...s,
      allows: allows && !barred ? allows.text : null,
      hostile: hostileTo(s.ruler),
      planets,
    };
  });
}

/** AS p65: keep a troubled planet's things out of the part where it sits in the chart. */
function seatLines(seats: LkMakaanSeat[]): LkNote[] {
  return seats.flatMap((s) =>
    s.planets
      .filter((p) => p.tone === 'bad')
      .map((p) => ({
        code: `mk-seat-${p.code}`,
        en: `${s.place.en}: keep ${en(p.code)}’s things out (${LK_PLANET_THINGS[p.code].things.en}); it is troubled in house ${p.house}.`,
        hi: `${s.place.hi}: ${hi(p.code)} की चीज़ें न रखें (${LK_PLANET_THINGS[p.code].things.hi}); खाना ${p.house} में वह मंदा है।`,
        source: 'AS p65',
      })),
  );
}

const TONE_TEXT: Record<LkTone, LkText> = {
  good: { en: 'well placed', hi: 'अच्छा' },
  mixed: { en: 'mixed', hi: 'मिला-जुला' },
  bad: { en: 'troubled', hi: 'मंदा' },
};

/** Courtyard of each occupied house; the judge planet has the final say on it (AS p64–65). */
export function lkCourtyards(chart: LkChart): LkMakaanCourtyard[] {
  const at = (h: number) => chart.planets.filter((p) => p.house === h).map((p) => p.code);
  return Object.entries(LK_COURTYARDS)
    .map(([h, c]) => ({ house: Number(h), planets: at(Number(h)), ...c }))
    .filter((c) => c.planets.length)
    .map(({ house, planets, courtyard, judges }) => {
      const inYard = at(courtyard);
      const js = judges.map((g) => stand(chart, g));
      const say = (lang: 'en' | 'hi') =>
        js
          .map((j) =>
            lang === 'en'
              ? `${enThe(j.code)} (house ${j.house}, ${TONE_TEXT[j.tone].en})`
              : `${hi(j.code)} (खाना ${j.house}, ${TONE_TEXT[j.tone].hi})`,
          )
          .join(lang === 'en' ? ' and ' : ' और ');
      return {
        house,
        planets,
        courtyard,
        courtyardPlanets: inYard,
        judges: js,
        text: {
          en: `House ${house} (${list(planets, enThe, 'and')}): its courtyard is house ${courtyard}, ${inYard.length ? `with ${list(inYard, enThe, 'and')}` : 'which is empty'}. The final say is with ${say('en')}.`,
          hi: `खाना ${house} (${list(planets, hi, 'और')}): इसका आँगन खाना ${courtyard} है, ${inYard.length ? `जहाँ ${list(inYard, hi, 'और')} ${inYard.length > 1 ? 'हैं' : 'है'}` : 'जो खाली है'}। आख़िरी फ़ैसला ${say('hi')} का।`,
        },
      };
    });
}

function signReading(chart: LkChart, codes: string[]): LkMakaan['signs'] {
  const ticked = LK_HOUSE_SIGNS.filter((s) => codes.includes(s.code));
  const planets = [...new Set(ticked.map((s) => s.planet))];
  return planets.map((g) => {
    const p = stand(chart, g);
    const { tone } = p;
    const text: LkText =
      tone === 'bad'
        ? {
            en: `${en(g)} is troubled in your chart (house ${p.house}): keep ${en(g)}'s things out of the matching part of the house and do its remedy. (AS p65)`,
            hi: `आपकी कुंडली में ${hi(g)} मंदा है (खाना ${p.house}): घर के उसी हिस्से में ${hi(g)} की चीज़ें न रखें और उसका उपाय करें। (AS p65)`,
          }
        : tone === 'good'
          ? {
              en: `${en(g)} is well placed in your chart (house ${p.house}): these features support it.`,
              hi: `आपकी कुंडली में ${hi(g)} अच्छा है (खाना ${p.house}): ये बातें उसे सहारा देती हैं।`,
            }
          : {
              en: `${en(g)} is mixed in your chart (house ${p.house}): keep its things in good order and use its remedy if trouble shows.`,
              hi: `आपकी कुंडली में ${hi(g)} मिला-जुला है (खाना ${p.house}): उसकी चीज़ें ठीक रखें, परेशानी दिखे तो उपाय करें।`,
            };
    return {
      planet: g,
      house: p.house,
      tone,
      signs: ticked.filter((s) => s.planet === g).map((s) => s.text),
      text,
    };
  });
}

function chartLines(chart: LkChart): LkNote[] {
  const at = (h: number) => chart.planets.filter((p) => p.house === h).map((p) => p.code);
  const out: LkNote[] = [];
  const own = at(1);
  const anc = at(9);
  if (own.length)
    out.push({
      code: 'mk-own',
      en: `The house you build yourself carries the nature of ${list(own, en, 'and')} (house 1).`,
      hi: `खुद बनाया मकान ${list(own, hi, 'और')} (खाना 1) के स्वभाव का होगा।`,
      source: 'AS p64',
    });
  if (anc.length)
    out.push({
      code: 'mk-ancestral',
      en: `The ancestral house carries the nature of ${list(anc, en, 'and')} (house 9).`,
      hi: `पुश्तैनी मकान ${list(anc, hi, 'और')} (खाना 9) के स्वभाव का होगा।`,
      source: 'AS p64',
    });
  return out;
}

export function lalKitabMakaan(chart: LkChart, input: LkMakaanInput = {}): LkMakaan {
  const saturn = chart.planets.find((p) => p.code === 'Sa')!;
  const rooms = chart.houses
    .filter((h) => h.planets.length)
    .map((h) => ({
      house: h.house,
      side: (h.house <= 9 ? 'right' : 'left') as 'right' | 'left',
      planets: h.planets.map((code) => ({
        code,
        tone: chart.planets.find((p) => p.code === code)!.tone,
      })),
    }));
  const seats = lkSeats(chart);
  const door = input.door ? { dir: input.door, ...LK_DOORS[input.door] } : null;
  const notes: LkNote[] = [
    {
      code: 'mk-vastu',
      en: 'These are Lal Kitab house rules; the Vastu module reads the house plan by its own rules.',
      hi: 'ये लाल किताब के मकान नियम हैं; वास्तु मॉड्यूल नक्शे को अपने नियमों से पढ़ता है।',
      source: 'AS p419–424',
    },
    {
      code: 'mk-measure',
      en: `Measure each room inside the walls in your own hand-length (elbow to fingertip). ${LK_COW_MOUTH.en}`,
      hi: `हर कमरे को दीवारों के अंदर से अपने हाथ (कोहनी से उँगली के सिरे तक) से नापें। ${LK_COW_MOUTH.hi}`,
      source: LK_MEASURE.source,
    },
    {
      code: 'mk-seats',
      en: 'Every direction of a home is the fixed seat of one planet. Things of a planet hostile to it spoil that corner; the book’s example is an iron safe in the Moon’s north-east.',
      hi: 'मकान की हर दिशा किसी एक ग्रह की पक्की जगह है। उसके शत्रु ग्रह की चीज़ें वहाँ रखने से उसका फल मंदा होता है; किताब का उदाहरण: चंद्र के उत्तर-पूर्व में लोहे की तिजोरी।',
      source: 'AS p65, p424',
    },
  ];
  return {
    profileId: chart.profileId,
    name: chart.name,
    saturn: {
      house: saturn.house,
      text: LK_SATURN_BUILDING[saturn.house],
      note: LK_SATURN_BUILDING_NOTE,
      source: 'AS p420–421',
    },
    rooms,
    roomNote: LK_ROOM_NOTE,
    seats,
    seatLines: seatLines(seats),
    courtyards: lkCourtyards(chart),
    chartLines: chartLines(chart),
    checklistSource: LK_HOUSE_SIGN_SOURCE,
    checklist: LK_HOUSE_SIGNS.map(({ code, planet, text }) => ({ code, planet, text })),
    signs: signReading(chart, input.signs ?? []),
    door,
    plot: lkPlot(input.corners, input.shape),
    measures: (input.rooms ?? []).map((r) => lkMeasure(r.length, r.width)),
    beams: input.beams ? lkBeams(input.beams) : null,
    practices: LK_MAKAAN_PRACTICES,
    notes,
  };
}
