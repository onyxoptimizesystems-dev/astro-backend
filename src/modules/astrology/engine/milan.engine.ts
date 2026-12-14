/**
 * Kundli Milan: Ashtakoota guna matching plus Nadi, Bhakoot and Manglik checks. Pure — takes
 * each person's Moon longitude and Manglik result; all scoring comes from milan.constant.ts.
 */
import {
  BAD_TARAS,
  BHAKOOT_DOSHA_PAIRS,
  GANA_HI,
  GANA_POINTS,
  GRAHA_NAMES_HI,
  GRAHAS,
  GrahaCode,
  KootaKey,
  KOOTAS,
  MAITRI_POINTS,
  MILAN_BANDS,
  MILAN_MAX,
  MILAN_NOTES,
  MILAN_NOTES_HI,
  MilanRole,
  NADI_HI,
  NAKSHATRA_SPAN,
  NAKSHATRA_TRAITS,
  NAKSHATRAS,
  PADA_SPAN,
  SIGN_LORDS,
  SIGN_TRAITS,
  SIGNS,
  SIGNS_HI,
  TARA_HI,
  TARA_NAMES,
  VARNA_HI,
  VARNA_RANK,
  VASHYA_HI,
  VASHYA_POINTS,
  YONI_HI,
  YONI_ORDER,
  YONI_POINTS,
} from '../constants';
import type { Koota, Milan, MilanDosha, MilanPerson } from '../interfaces/milan.interface';
import { houseFrom, signOf } from './chart.utils';

export interface MilanSide {
  profileId: string;
  name: string;
  /** Sidereal Moon longitude at birth. */
  moonLongitude: number;
  manglik: boolean;
  manglikNote: string;
}

interface Traits extends MilanPerson {
  sign: number;
  nak: number;
  lord: GrahaCode;
}

function traits(role: MilanRole, s: MilanSide): Traits {
  const sign = signOf(s.moonLongitude);
  const nak = Math.floor(s.moonLongitude / NAKSHATRA_SPAN);
  const t = NAKSHATRA_TRAITS[nak];
  const degInSign = s.moonLongitude - (sign - 1) * 30;
  const lord = SIGN_LORDS[sign - 1];
  return {
    role,
    profileId: s.profileId,
    name: s.name,
    moonSign: SIGNS[sign - 1],
    nakshatra: NAKSHATRAS[nak],
    nakshatraPada: Math.floor((s.moonLongitude % NAKSHATRA_SPAN) / PADA_SPAN) + 1,
    varna: SIGN_TRAITS[sign - 1].varna,
    vashya: SIGN_TRAITS[sign - 1].vashya[degInSign < 15 ? 0 : 1],
    yoni: t.yoni,
    gana: t.gana,
    nadi: t.nadi,
    moonSignLord: GRAHAS[lord].name,
    manglik: s.manglik,
    manglikNote: s.manglikNote,
    sign,
    nak,
    lord,
  };
}

/** Natural relation of graha `a` towards `b`. */
function relation(a: GrahaCode, b: GrahaCode): 'friend' | 'neutral' | 'enemy' {
  if (GRAHAS[a].friends.includes(b)) return 'friend';
  if (GRAHAS[a].enemies.includes(b)) return 'enemy';
  return 'neutral';
}

/** Tara number 1..9 counting from nakshatra `from` to `to` (both 0-based). */
export function taraOf(from: number, to: number): number {
  return (((to - from + 27) % 27) % 9) + 1;
}

const yoniIndex = (label: string) => YONI_ORDER.indexOf(label.split(' ')[0]);

type Scorer = (
  b: Traits,
  g: Traits,
) => Omit<Koota, 'key' | 'name' | 'nameHi' | 'meaning' | 'meaningHi' | 'max'>;

/** Both people's value for a koota in English, with the Hindi names looked up. */
const pair = (boy: string, girl: string, hi: Record<string, string>) => ({
  boy,
  girl,
  boyHi: hi[boy] ?? boy,
  girlHi: hi[girl] ?? girl,
});

const lordPair = (b: Traits, g: Traits) => ({
  boy: b.moonSignLord,
  girl: g.moonSignLord,
  boyHi: GRAHA_NAMES_HI[b.lord],
  girlHi: GRAHA_NAMES_HI[g.lord],
});

/** How the two yonis get along, by points 0..4. */
const YONI_WORDS = [
  { en: 'sworn enemies', hi: 'परम शत्रु' },
  { en: 'unfriendly', hi: 'शत्रु' },
  { en: 'neutral', hi: 'सम' },
  { en: 'friendly', hi: 'मित्र' },
  { en: 'the same', hi: 'समान' },
];
const RELATION_HI = { friend: 'मित्र', neutral: 'सम', enemy: 'शत्रु' };

const SCORERS: Record<KootaKey, Scorer> = {
  varna: (b, g) => {
    const ok = VARNA_RANK[b.varna] >= VARNA_RANK[g.varna];
    return {
      points: ok ? 1 : 0,
      ...pair(b.varna, g.varna, VARNA_HI),
      note: ok
        ? "The boy's varna is equal to or above the girl's."
        : "The girl's varna is above the boy's.",
      noteHi: ok ? 'वर का वर्ण कन्या के बराबर या ऊपर है।' : 'कन्या का वर्ण वर से ऊपर है।',
    };
  },
  vashya: (b, g) => {
    const same = b.vashya === g.vashya;
    return {
      points: VASHYA_POINTS[b.vashya][g.vashya],
      ...pair(b.vashya, g.vashya, VASHYA_HI),
      note: same ? 'Same vashya group.' : `${b.vashya} with ${g.vashya}.`,
      noteHi: same
        ? 'दोनों का वश्य एक ही है।'
        : `${VASHYA_HI[b.vashya]} के साथ ${VASHYA_HI[g.vashya]}।`,
    };
  },
  tara: (b, g) => {
    const toBoy = taraOf(g.nak, b.nak);
    const toGirl = taraOf(b.nak, g.nak);
    const good = [toBoy, toGirl].filter((t) => !BAD_TARAS.includes(t)).length;
    return {
      points: good * 1.5,
      ...pair(TARA_NAMES[toBoy - 1], TARA_NAMES[toGirl - 1], TARA_HI),
      note:
        good === 2
          ? 'Both taras are favourable.'
          : good === 1
            ? 'One tara is favourable, the other is not.'
            : 'Both taras fall on unfavourable counts.',
      noteHi:
        good === 2
          ? 'दोनों ताराएँ अनुकूल हैं।'
          : good === 1
            ? 'एक तारा अनुकूल है, दूसरी नहीं।'
            : 'दोनों ताराएँ प्रतिकूल गिनती पर हैं।',
    };
  },
  yoni: (b, g) => {
    const points = YONI_POINTS[yoniIndex(b.yoni)][yoniIndex(g.yoni)];
    const word = YONI_WORDS[points];
    return {
      points,
      ...pair(b.yoni, g.yoni, YONI_HI),
      note: `The yonis are ${word.en}.`,
      noteHi: `योनियाँ ${word.hi} हैं।`,
    };
  },
  grahaMaitri: (b, g) => {
    if (b.lord === g.lord) {
      return {
        points: 5,
        ...lordPair(b, g),
        note: 'Both Moon signs have the same lord.',
        noteHi: 'दोनों चन्द्र राशियों का स्वामी एक ही है।',
      };
    }
    const views = [relation(b.lord, g.lord), relation(g.lord, b.lord)].sort();
    const mutual = views[0] === views[1];
    const [first, second] = views.map((v) => RELATION_HI[v]);
    return {
      points: MAITRI_POINTS[views.join('+')],
      ...lordPair(b, g),
      note: `${b.moonSignLord} and ${g.moonSignLord} are ${mutual ? `mutual ${views[0]}s` : `${views[0]} and ${views[1]} to each other`}.`,
      noteHi: `${GRAHA_NAMES_HI[b.lord]} और ${GRAHA_NAMES_HI[g.lord]} ${mutual ? `आपस में ${first}` : `एक-दूसरे के लिए ${first} और ${second}`} हैं।`,
    };
  },
  gana: (b, g) => {
    const same = b.gana === g.gana;
    return {
      points: GANA_POINTS[b.gana][g.gana],
      ...pair(b.gana, g.gana, GANA_HI),
      note: same ? 'Same gana.' : `${b.gana} boy with ${g.gana} girl.`,
      noteHi: same
        ? 'दोनों का गण एक ही है।'
        : `वर ${GANA_HI[b.gana]} गण, कन्या ${GANA_HI[g.gana]} गण।`,
    };
  },
  bhakoot: (b, g) => {
    const places = `${houseFrom(g.sign, b.sign)}/${houseFrom(b.sign, g.sign)}`;
    const dosha = BHAKOOT_DOSHA_PAIRS.includes(places);
    return {
      points: dosha ? 0 : 7,
      boy: b.moonSign,
      girl: g.moonSign,
      boyHi: SIGNS_HI[b.sign - 1],
      girlHi: SIGNS_HI[g.sign - 1],
      note: dosha
        ? `The Moon signs are ${places} from each other — Bhakoot dosha.`
        : `The Moon signs are ${places} from each other.`,
      noteHi: dosha
        ? `चन्द्र राशियाँ एक-दूसरे से ${places} हैं — भकूट दोष।`
        : `चन्द्र राशियाँ एक-दूसरे से ${places} हैं।`,
    };
  },
  nadi: (b, g) => {
    const same = b.nadi === g.nadi;
    return {
      points: same ? 0 : 8,
      ...pair(b.nadi, g.nadi, NADI_HI),
      note: same ? 'Same nadi — Nadi dosha.' : 'Different nadis.',
      noteHi: same ? 'एक ही नाड़ी — नाड़ी दोष।' : 'नाड़ियाँ अलग हैं।',
    };
  },
};

function doshas(b: Traits, g: Traits, kootas: Koota[]): MilanDosha[] {
  const score = (k: KootaKey) => kootas.find((x) => x.key === k)!.points;

  const nadiPresent = score('nadi') === 0;
  const nadiCancel =
    b.nak === g.nak && b.nakshatraPada !== g.nakshatraPada
      ? { en: 'same nakshatra in different padas', hi: 'एक ही नक्षत्र, अलग पद' }
      : b.sign === g.sign && b.nak !== g.nak
        ? { en: 'same Moon sign with different nakshatras', hi: 'एक ही चन्द्र राशि, अलग नक्षत्र' }
        : b.nak === g.nak && b.sign !== g.sign
          ? { en: 'same nakshatra in different Moon signs', hi: 'एक ही नक्षत्र, अलग चन्द्र राशि' }
          : null;

  const bhakootPresent = score('bhakoot') === 0;
  const lordsFriendly =
    b.lord === g.lord ||
    (relation(b.lord, g.lord) === 'friend' && relation(g.lord, b.lord) === 'friend');

  const manglikMatch = b.manglik === g.manglik;
  return [
    {
      name: 'Nadi dosha',
      nameHi: 'नाड़ी दोष',
      present: nadiPresent,
      cancelled: nadiPresent && !!nadiCancel,
      note: !nadiPresent
        ? 'Different nadis — no Nadi dosha.'
        : nadiCancel
          ? `Both are ${b.nadi} nadi, but it is traditionally cancelled: ${nadiCancel.en}.`
          : `Both are ${b.nadi} nadi. Traditionally the most serious koota to fail.`,
      noteHi: !nadiPresent
        ? 'नाड़ियाँ अलग हैं — नाड़ी दोष नहीं।'
        : nadiCancel
          ? `दोनों की ${NADI_HI[b.nadi]} नाड़ी है, पर परम्परा में इसका परिहार है: ${nadiCancel.hi}।`
          : `दोनों की ${NADI_HI[b.nadi]} नाड़ी है। परम्परा में यही कूट सबसे गम्भीर माना जाता है।`,
    },
    {
      name: 'Bhakoot dosha',
      nameHi: 'भकूट दोष',
      present: bhakootPresent,
      cancelled: bhakootPresent && lordsFriendly,
      note: !bhakootPresent
        ? 'The Moon signs sit well from each other — no Bhakoot dosha.'
        : lordsFriendly
          ? `Present, but the Moon-sign lords (${b.moonSignLord}, ${g.moonSignLord}) are ${b.lord === g.lord ? 'the same' : 'mutual friends'}, which traditionally cancels it.`
          : 'The Moon signs fall 2/12, 5/9 or 6/8 from each other.',
      noteHi: !bhakootPresent
        ? 'चन्द्र राशियाँ एक-दूसरे से ठीक स्थान पर हैं — भकूट दोष नहीं।'
        : lordsFriendly
          ? `दोष है, पर चन्द्र राशियों के स्वामी (${GRAHA_NAMES_HI[b.lord]}, ${GRAHA_NAMES_HI[g.lord]}) ${b.lord === g.lord ? 'एक ही हैं' : 'परस्पर मित्र हैं'}, जिससे परम्परा में इसका परिहार माना जाता है।`
          : 'चन्द्र राशियाँ एक-दूसरे से 2/12, 5/9 या 6/8 पर हैं।',
    },
    {
      name: 'Manglik match',
      nameHi: 'मांगलिक मिलान',
      present: !manglikMatch,
      cancelled: false,
      note: manglikMatch
        ? b.manglik
          ? 'Both are Manglik, which traditionally balances out.'
          : 'Neither is Manglik.'
        : `${b.manglik ? b.name : g.name} is Manglik and the other is not; traditionally both should match.`,
      noteHi: manglikMatch
        ? b.manglik
          ? 'दोनों मांगलिक हैं, जिससे परम्परा में सन्तुलन माना जाता है।'
          : 'दोनों में से कोई मांगलिक नहीं है।'
        : `${b.manglik ? b.name : g.name} मांगलिक है और दूसरा पक्ष नहीं; परम्परा में दोनों का मेल देखा जाता है।`,
    },
  ];
}

export function kundliMilan(boySide: MilanSide, girlSide: MilanSide): Milan {
  const b = traits('boy', boySide);
  const g = traits('girl', girlSide);
  const kootas: Koota[] = KOOTAS.map((k) => ({
    ...k,
    ...SCORERS[k.key](b, g),
  }));
  const total = kootas.reduce((sum, k) => sum + k.points, 0);
  const { from: _from, ...verdict } = MILAN_BANDS.find((x) => total >= x.from)!;
  const person = ({ sign, nak, lord, ...p }: Traits): MilanPerson => p;
  return {
    boy: person(b),
    girl: person(g),
    kootas,
    total,
    max: MILAN_MAX,
    verdict,
    doshas: doshas(b, g, kootas),
    notes: MILAN_NOTES,
    notesHi: MILAN_NOTES_HI,
  };
}
