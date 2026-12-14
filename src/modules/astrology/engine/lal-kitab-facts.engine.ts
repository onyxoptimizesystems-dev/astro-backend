/**
 * Lal Kitab chart-level facts: chart kinds, eclipses, shared house groups, empty-house rules,
 * rin pitri, closed fist and the planet of fortune. Pure.
 */
import {
  GrahaCode,
  LK_FIST,
  LK_FORTUNE_FALLBACK,
  LK_MINOR_YEAR_HOUSE,
  LK_PLANET_NAMES,
  LK_PLANETS,
  LK_RIN_PITRI,
  LK_RIN_PITRI_MERCURY,
  LK_STRENGTH,
} from '../constants';
import type { LkFortune, LkNote, LkPlanet, LkRinPitri } from '../interfaces/lal-kitab.interface';
import { isEnemy, LkPlacement, occupants, together } from './lal-kitab-geometry.engine';

const note = (code: string, en: string, hi: string, source: string): LkNote => ({
  code,
  en,
  hi,
  source,
});
const SINFUL: GrahaCode[] = ['Sa', 'Ra', 'Ke'];
const byStrength = (gs: GrahaCode[]) =>
  [...gs].sort((a, b) => LK_STRENGTH.indexOf(a) - LK_STRENGTH.indexOf(b));
const empty = (p: LkPlacement, h: number) => occupants(p, h).length === 0;
const enemyPairIn = (p: LkPlacement, h: number) => {
  const os = occupants(p, h);
  return os.some((a) => os.some((b) => a !== b && isEnemy(a, b)));
};

/** Minor chart: fist houses empty or holding only sinful planets / Mercury alone (AS p13, p69). */
export function isMinor(p: LkPlacement): boolean {
  if ([1, 5, 11].includes(p.Su) || p.Me === 6) return false;
  return LK_FIST.every((h) => {
    const os = occupants(p, h);
    return (
      os.length === 0 || os.every((o) => SINFUL.includes(o)) || (os.length === 1 && os[0] === 'Me')
    );
  });
}

export function chartKinds(p: LkPlacement): LkNote[] {
  const out: LkNote[] = [];
  if (enemyPairIn(p, 10))
    out.push(
      note(
        'andha',
        'Blind chart: enemies sit together in house 10',
        'अंधा टेवा: खाना 10 में शत्रु ग्रह साथ',
        'AS p11, p69',
      ),
    );
  if (p.Su === 4 && p.Sa === 7)
    out.push(
      note(
        'ratandh',
        'Half-blind (ratandh) chart: Sun in 4, Saturn in 7',
        'रतौंधी टेवा: सूर्य 4, शनि 7',
        'AS p11, p69',
      ),
    );
  const nodeDharmi = p.Ra === 4 || p.Ke === 4 || together(p, 'Ra', 'Mo') || together(p, 'Ke', 'Mo');
  const satDharmi = p.Sa === 11 || together(p, 'Sa', 'Ju');
  // AS p11–12 joins the two with "और": Rahu/Ketu and Saturn must both be bound.
  if (nodeDharmi && satDharmi)
    out.push(
      note(
        'dharmi',
        'Dharmi chart: the sinful planets lose their harm',
        'धर्मी टेवा: पापी ग्रह नुकसान नहीं करते',
        'AS p11, p69',
      ),
    );
  if (isMinor(p))
    out.push(
      note(
        'nabalig',
        'Minor chart: fate unsettled until age 12',
        'नाबालिग टेवा: 12 साल तक भाग्य अनिश्चित',
        'AS p13, p69',
      ),
    );
  else if ([1, 5, 11].includes(p.Su) || p.Me === 6)
    out.push(
      note(
        'baalig',
        'Adult chart: Sun in 1, 5 or 11, or Mercury in 6',
        'बालिग टेवा: सूर्य 1/5/11 या बुध 6',
        'AS p13',
      ),
    );
  const papi =
    (['Ju', 'Su', 'Mo', 'Ra'] as GrahaCode[]).some((o) => together(p, 'Ve', o)) ||
    (['Su', 'Mo', 'Ma'] as GrahaCode[]).some((o) => together(p, 'Sa', o)) ||
    (['Su', 'Mo', 'Ma', 'Ju'] as GrahaCode[]).some((o) => together(p, 'Ra', o)) ||
    (['Su', 'Mo', 'Ma'] as GrahaCode[]).some((o) => together(p, 'Ke', o));
  if (papi)
    out.push(
      note(
        'papi',
        'Papi chart: a sinful planet sits with a planet it harms',
        'पापी टेवा: पापी ग्रह शत्रु के साथ',
        'AS p69–70',
      ),
    );
  if (together(p, 'Ju', 'Ve'))
    out.push(
      note(
        'pichhla-janm',
        'Previous-birth chart: Jupiter with Venus',
        'पिछले जन्म का टेवा: बृहस्पति+शुक्र',
        'AS p70',
      ),
    );
  return out;
}

export function eclipses(p: LkPlacement): LkNote[] {
  const out: LkNote[] = [];
  if (together(p, 'Su', 'Ra'))
    out.push(
      note(
        'grahan-su-ra',
        'Solar eclipse yoga: Sun with Rahu',
        'सूर्य ग्रहण योग: सूर्य+राहु',
        'AS p8, p287',
      ),
    );
  if (together(p, 'Mo', 'Ke'))
    out.push(
      note(
        'grahan-mo-ke',
        'Lunar eclipse yoga: Moon with Ketu',
        'चंद्र ग्रहण योग: चंद्र+केतु',
        'AS p8, p298',
      ),
    );
  if (p.Ra === 1)
    out.push(
      note(
        'grahan-ra-1',
        "Rahu in 1 eclipses the Sun's house",
        'राहु खाना 1 में — सूर्य के घर में ग्रहण',
        'AS p54',
      ),
    );
  if (together(p, 'Su', 'Sa'))
    out.push(note('khali-budh', 'Sun with Saturn: "empty Mercury"', 'सूर्य+शनि: खाली बुध', 'AS p11'));
  return out;
}

/** Shared house groups read together (AS p51–54) and the temple rule (LKE p49). */
export function houseGroups(p: LkPlacement): LkNote[] {
  const out: LkNote[] = [];
  if (empty(p, 11))
    out.push(
      note(
        'king-no-feet',
        'House 11 empty: the king (house 1) has no feet',
        'खाना 11 खाली: राजा बिना पैर',
        'AS p51',
      ),
    );
  if (empty(p, 8))
    out.push(
      note(
        'king-no-minister',
        'House 8 empty: the king has no minister',
        'खाना 8 खाली: राजा बिना वज़ीर',
        'AS p51',
      ),
    );
  const hostile812 = occupants(p, 8).some((a) => occupants(p, 12).some((b) => isEnemy(a, b)));
  if (hostile812 && empty(p, 2))
    out.push(
      note(
        'temple',
        'Hostile planets in 8 and 12 with house 2 empty: bow at temples from outside',
        'खाना 8-12 में शत्रु, 2 खाली: मंदिर के बाहर से प्रणाम',
        'AS p51; LKE p49',
      ),
    );
  if (SINFUL.some((s) => p[s] === 5) && SINFUL.some((s) => p[s] === 9) && !empty(p, 8))
    out.push(
      note(
        'lightning-11',
        "Sinful planets in 5 and 9 with 8 occupied: house 11's planet strikes suddenly",
        'पापी ग्रह 5 और 9 में: खाना 11 का ग्रह अचानक असर',
        'AS p53',
      ),
    );
  if (together(p, 'Su', 'Mo') && p.Su === 9)
    out.push(
      note(
        'children-shield',
        'Sun and Moon in 9 shield children from sinful planets in 5',
        'खाना 9 में सूर्य+चंद्र: 5 के पापी ग्रह संतान को नुकसान नहीं',
        'AS p53',
      ),
    );
  if (empty(p, 4) || SINFUL.some((s) => p[s] === 4))
    out.push(
      note(
        'thirst-4',
        'House 4 empty or sinful: the field (10) lacks water',
        'खाना 4 खाली/पापी: खेत (10) को पानी नहीं',
        'AS p54',
      ),
    );
  return out;
}

export function emptyHouseRules(p: LkPlacement): LkNote[] {
  const out: LkNote[] = [];
  if (empty(p, 8))
    out.push(
      note(
        'empty-8',
        'House 8 empty: house 2 gives good results',
        'खाना 8 खाली: खाना 2 शुभ',
        'AS p17',
      ),
    );
  if (empty(p, 2))
    out.push(
      note(
        'empty-2',
        "House 2 empty: house 9's blessing passes by (little inherited wealth)",
        'खाना 2 खाली: खाना 9 का फल बिना बरसे निकल जाता है',
        'AS p17, p53',
      ),
    );
  if (empty(p, 10))
    out.push(
      note(
        'empty-10',
        "House 10 empty: house 4's planets give little good",
        'खाना 10 खाली: खाना 4 के ग्रह कम फल',
        'AS p22',
      ),
    );
  if (empty(p, 6))
    out.push(
      note(
        'empty-6',
        'House 6 empty: planets in 2 and 12 decide it',
        'खाना 6 खाली: खाना 2 और 12 के ग्रह फैसला करें',
        'AS p20',
      ),
    );
  if (empty(p, 11))
    out.push(
      note(
        'empty-11',
        "House 11 empty: Jupiter's house 9 decides",
        'खाना 11 खाली: खाना 9 (बृहस्पति) फैसला करे',
        'AS p23',
      ),
    );
  if (empty(p, 9))
    out.push(
      note(
        'empty-9',
        'House 9 empty: read it through Jupiter',
        'खाना 9 खाली: बृहस्पति से देखें',
        'AS p26',
      ),
    );
  return out;
}

/** Both kinds of rin pitri (AS p33–35); one entry per planet and root house. */
export function rinPitri(p: LkPlacement): LkRinPitri[] {
  const out: LkRinPitri[] = [];
  for (const r of LK_RIN_PITRI) {
    const mercury = p[r.planet] === 9 ? (LK_RIN_PITRI_MERCURY[r.planet] ?? []) : [];
    const outside = !r.outside.includes(p[r.planet]);
    for (const h of new Set([...r.houses, ...mercury])) {
      const by = occupants(p, h).filter(
        (o) =>
          (outside && r.houses.includes(h) && r.by.includes(o)) ||
          (o === 'Me' && mercury.includes(h)),
      );
      if (by.length)
        out.push({ planet: r.planet, house: h, by, en: r.en, hi: r.hi, source: 'AS p33–35' });
    }
  }
  return out;
}

/**
 * Planet of fortune (AS p389–390), in order: exalted planets; planets in their pakka, then own
 * house, unless troubled; good planets in the closed fist; then houses 9, 3, 11, 6, 12, 8.
 * Ties go to the stronger planet (AS p9). AS p43's Jupiter + Saturn rule is about age, not fortune.
 */
export function fortune(
  p: LkPlacement,
  planets: Pick<LkPlanet, 'code' | 'uchch' | 'exaltedBy' | 'tone'>[],
): LkFortune {
  const pick = (
    gs: GrahaCode[],
    step: LkFortune['step'],
    en: string,
    hi: string,
  ): LkFortune | null => {
    const g = byStrength(gs)[0];
    if (!g) return null;
    const nm = LK_PLANET_NAMES[g];
    return { planet: g, house: p[g], step, en: `${nm.en} — ${en}`, hi: `${nm.hi} — ${hi}` };
  };
  const exalted = planets.filter((x) => x.uchch || x.exaltedBy.length).map((x) => x.code);
  const fromExalted = pick(exalted, 'exalted', 'gives exalted results', 'उच्च फल देने वाला');
  if (fromExalted) return fromExalted;
  const sound = planets.filter((x) => x.tone !== 'bad').map((x) => x.code);
  const fromHome =
    pick(
      sound.filter((g) => LK_PLANETS[g].pakka.includes(p[g])),
      'home',
      'sits in its fixed (pakka) house',
      'अपने पक्के घर में',
    ) ??
    pick(
      sound.filter((g) => LK_PLANETS[g].own.includes(p[g])),
      'home',
      'sits in its own house',
      'अपने घर में',
    );
  if (fromHome) return fromHome;
  const fist = LK_FIST.flatMap((h) => occupants(p, h));
  const goodFist = fist.filter((g) => planets.find((x) => x.code === g)?.tone !== 'bad');
  const fromFist = pick(
    goodFist.length ? goodFist : fist,
    'fist',
    'strongest in the closed fist (1, 4, 7, 10)',
    'बंद मुट्ठी (1, 4, 7, 10) में सबसे बली',
  );
  if (fromFist) return fromFist;
  for (const h of LK_FORTUNE_FALLBACK) {
    const r = pick(
      occupants(p, h),
      'fallback',
      `fist empty, taken from house ${h}`,
      `मुट्ठी खाली, खाना ${h} से`,
    );
    if (r) return r;
  }
  return {
    planet: null,
    house: null,
    step: 'none',
    en: 'No planet of fortune found',
    hi: 'किस्मत का ग्रह नहीं मिला',
  };
}

/** Minor chart year rulers (AS p13). */
export const minorYears = (p: LkPlacement) =>
  LK_MINOR_YEAR_HOUSE.map((house, i) => ({ year: i + 1, house, planets: occupants(p, house) }));

/** Sanity check used by tests: every planet's table covers 1–12 exactly once in good ∪ bad. */
export const goodBadCovers = (g: GrahaCode) => {
  const { good, bad } = LK_PLANETS[g];
  return [...good, ...bad].sort((a, b) => a - b).join() === '1,2,3,4,5,6,7,8,9,10,11,12';
};
