/**
 * KP natal promise: for each life matter, read the sub lord of its main cusp (CSL). The CSL gives
 * results first through its star lord, then by itself; its own sub lord shows whether it can
 * deliver (KP1 p.121–123, 290; KP4–KP5). Pure — no Nest, DB or HTTP. KP only.
 */
import { GRAHA_NAMES_HI, GRAHAS, GrahaCode } from '../constants';
import type {
  KpChart,
  KpHouseGroup,
  KpPlanetSignificator,
  KpPromise,
  KpPromises,
  KpPromiseStatus,
  KpText,
} from '../interfaces/kp.interface';

/** Distinct houses in ascending order, for display. */
const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const inter = (a: number[], b: number[]) => a.filter((h) => b.includes(h));
const list = (hs: number[]) => (hs.length ? hs.join(', ') : '—');
const name = (g: GrahaCode) => GRAHAS[g].name;
const nameHi = (g: GrahaCode) => GRAHA_NAMES_HI[g];

const SUMMARY: Record<KpPromiseStatus, KpText> = {
  promised: {
    text: 'The birth chart promises this. The dasa periods show when.',
    textHi: 'जन्म कुंडली इसका वादा करती है। समय दशा से तय होगा।',
  },
  mixed: {
    text: 'Promised, but with delays or obstacles on the way.',
    textHi: 'योग है, पर देरी या बाधाओं के साथ।',
  },
  'not-promised': {
    text: 'Not clearly promised in the birth chart; effort and timing matter more here.',
    textHi: 'जन्म कुंडली में यह स्पष्ट रूप से नहीं दिखता; यहाँ प्रयास और समय अधिक महत्वपूर्ण हैं।',
  },
};

export const KP_PROMISE_NOTES: KpText[] = [
  {
    text: 'KP judges each matter from the sub lord of its cusp: through its star lord first, then by itself.',
    textHi: 'केपी में हर विषय उसके भाव-संधि के उप-स्वामी से देखा जाता है: पहले उसके नक्षत्र-स्वामी से, फिर स्वयं से।',
  },
  {
    text: 'Sub lords change every few minutes of birth time, so an accurate birth time matters (KP1 p.280–282).',
    textHi: 'जन्म समय के कुछ मिनटों में उप-स्वामी बदल जाता है, इसलिए सही जन्म समय आवश्यक है (KP1 पृ. 280–282)।',
  },
];

/** The status from what the star level and the CSL itself signify. */
function verdict(
  starFav: number[],
  starNeg: number[],
  ownFav: number[],
  subFav: number[],
): KpPromiseStatus {
  if (starFav.length && !starNeg.length) return 'promised';
  if (starFav.length) return subFav.length ? 'mixed' : 'not-promised';
  if (ownFav.length && !starNeg.length) return 'mixed';
  return 'not-promised';
}

export function kpPromise(chart: KpChart, group: KpHouseGroup): KpPromise {
  const sig = new Map<GrahaCode, KpPlanetSignificator>(
    chart.planetSignificators.map((p) => [p.graha, p]),
  );
  const lordsOf = new Map(chart.planets.map((p) => [p.code, p.lords]));
  const csl = chart.cusps[group.cusp - 1].lords.sub;
  const { star, sub } = lordsOf.get(csl)!;
  const s = sig.get(csl)!;
  const starHouses = uniq([...s.a, ...s.c]);
  const ownHouses = uniq([...s.b, ...s.d]);
  const subS = sig.get(sub)!;
  const subLordHouses = uniq([...subS.a, ...subS.b, ...subS.c, ...subS.d]);
  const all = uniq([...starHouses, ...ownHouses]);

  const starFav = inter(starHouses, group.favourable);
  const starNeg = inter(starHouses, group.negating);
  const ownFav = inter(ownHouses, group.favourable);
  const subFav = inter(subLordHouses, group.favourable);
  const status = verdict(starFav, starNeg, ownFav, subFav);

  const reasons: KpText[] = [
    {
      text: `Cusp ${group.cusp} sub lord is ${name(csl)}, in the star of ${name(star)}.`,
      textHi: `भाव ${group.cusp} का उप-स्वामी ${nameHi(csl)} है, ${nameHi(star)} के नक्षत्र में।`,
    },
    {
      text: `Through ${name(star)} it signifies houses ${list(starHouses)}; by itself ${list(ownHouses)}.`,
      textHi: `${nameHi(star)} के द्वारा यह भाव ${list(starHouses)} दर्शाता है; स्वयं भाव ${list(ownHouses)}।`,
    },
    {
      text: `Needed: ${list(group.favourable)} — found ${list(inter(all, group.favourable))}. Against: ${list(group.negating)} — found ${list(inter(all, group.negating))}.`,
      textHi: `आवश्यक: ${list(group.favourable)} — मिले ${list(inter(all, group.favourable))}। विरोधी: ${list(group.negating)} — मिले ${list(inter(all, group.negating))}।`,
    },
    {
      text: `Its own sub lord ${name(sub)} signifies ${list(subLordHouses)}.`,
      textHi: `इसका उप-स्वामी ${nameHi(sub)} भाव ${list(subLordHouses)} दर्शाता है।`,
    },
  ];
  if (group.karaka) {
    const linked = [csl, star, sub].includes(group.karaka);
    reasons.push({
      text: `${name(group.karaka)} ${linked ? 'is' : 'is not'} linked to the cusp sub lord.`,
      textHi: `${nameHi(group.karaka)} उप-स्वामी से ${linked ? 'जुड़ा है' : 'नहीं जुड़ा है'}।`,
    });
  }

  const hints =
    status === 'not-promised'
      ? []
      : group.hints
          .filter((h) => all.includes(h.house))
          .map(({ text, textHi }) => ({ text, textHi }));

  return {
    matter: group.matter,
    title: group.title,
    titleHi: group.titleHi,
    cusp: group.cusp,
    cuspSubLord: csl,
    starLord: star,
    subLord: sub,
    starHouses,
    ownHouses,
    subLordHouses,
    favourable: group.favourable,
    negating: group.negating,
    status,
    summary: SUMMARY[status].text,
    summaryHi: SUMMARY[status].textHi,
    reasons,
    hints,
    source: group.source,
  };
}

export function kpPromises(chart: KpChart, groups: KpHouseGroup[]): KpPromises {
  return {
    profileId: chart.profileId,
    name: chart.name,
    promises: groups.map((g) => kpPromise(chart, g)),
    notes: KP_PROMISE_NOTES,
  };
}
