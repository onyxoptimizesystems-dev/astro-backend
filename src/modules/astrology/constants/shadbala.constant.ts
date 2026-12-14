import type { Relation } from '../interfaces/birth-details.interface';
import { GrahaCode } from './jyotish.constant';

/**
 * Shad Bala (six-fold strength) tables, after BPHS ch. 27 as tabulated by B. V. Raman
 * ("Graha and Bhava Balas"). All values are virupas (60 virupas = 1 rupa).
 */
export type ShadbalaGraha = Exclude<GrahaCode, 'Ra' | 'Ke'>;
export const SHADBALA_GRAHAS: ShadbalaGraha[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

/** Deep exaltation points, sidereal degrees (debilitation is 180° away). */
export const EXALTATION_POINT: Record<ShadbalaGraha, number> = {
  Su: 10,
  Mo: 33,
  Ma: 298,
  Me: 165,
  Ju: 95,
  Ve: 357,
  Sa: 200,
};

/** Moolatrikona sign and degree range within it. */
export const MOOLATRIKONA: Record<ShadbalaGraha, { sign: number; from: number; to: number }> = {
  Su: { sign: 5, from: 0, to: 20 },
  Mo: { sign: 2, from: 3, to: 30 },
  Ma: { sign: 1, from: 0, to: 12 },
  Me: { sign: 6, from: 15, to: 20 },
  Ju: { sign: 9, from: 0, to: 10 },
  Ve: { sign: 7, from: 0, to: 15 },
  Sa: { sign: 11, from: 0, to: 20 },
};

/** Saptavargaja bala: the seven vargas read, and the points per dignity in each. */
export const SAPTAVARGA_CODES = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'];
export const SAPTAVARGA_POINTS: Record<'moolatrikona' | 'own' | Relation, number> = {
  moolatrikona: 45,
  own: 30,
  'great-friend': 22.5,
  friend: 15,
  neutral: 7.5,
  enemy: 3.75,
  'great-enemy': 1.875,
};

/** Ojayugma: these grahas gain in even signs, the rest in odd signs (D1 and D9 each). */
export const EVEN_SIGN_GRAHAS: ShadbalaGraha[] = ['Mo', 'Ve'];
export const OJAYUGMA_POINTS = 15;

/** Kendradi: by house from the lagna (Sripati bhava). */
export const KENDRADI_POINTS = { kendra: 60, panapara: 30, apoklima: 15 };

/** Drekkana bala: which decanate (0, 1, 2) of its sign strengthens the graha. */
export const DREKKANA_FAVOURED: Record<ShadbalaGraha, number> = {
  Su: 0,
  Ma: 0,
  Ju: 0,
  Me: 1,
  Sa: 1,
  Mo: 2,
  Ve: 2,
};
export const DREKKANA_POINTS = 15;

/** Dig bala: the angle where each graha is strongest. */
export const DIG_STRONG_AT: Record<ShadbalaGraha, 'asc' | 'ic' | 'desc' | 'mc'> = {
  Su: 'mc',
  Ma: 'mc',
  Ju: 'asc',
  Me: 'asc',
  Mo: 'ic',
  Ve: 'ic',
  Sa: 'desc',
};

/** Nathonnatha: strong by day, by night, or always (60). */
export const DAY_STRONG: ShadbalaGraha[] = ['Su', 'Ju', 'Ve'];
export const NIGHT_STRONG: ShadbalaGraha[] = ['Mo', 'Ma', 'Sa'];

/** Natural benefics for paksha and drik bala (the Moon and Mercury taken as benefic). */
export const NATURAL_BENEFICS: ShadbalaGraha[] = ['Mo', 'Me', 'Ju', 'Ve'];

/** Tribhaga: lords of the three parts of the day and of the night; Jupiter always gets 60. */
export const TRIBHAGA_LORDS = { day: ['Me', 'Su', 'Sa'], night: ['Mo', 'Ve', 'Ma'] } as const;

/** Weekday lords, index 0 = Sunday, and the Chaldean hora order. */
export const WEEKDAY_LORDS: ShadbalaGraha[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
export const HORA_ORDER: ShadbalaGraha[] = ['Sa', 'Ju', 'Ma', 'Su', 'Ve', 'Me', 'Mo'];

/** Kali yuga epoch (midnight, JD), a Friday; years and months of 360 and 30 days from it. */
export const KALI_EPOCH_JD = 588465.5;
export const KALA_LORD_POINTS = { abda: 15, masa: 30, vara: 45, hora: 60 };

/** Mean daily motion (degrees) for cheshta bala's motion classes. */
export const MEAN_MOTION: Record<'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa', number> = {
  Ma: 0.524,
  Me: 0.9856,
  Ju: 0.0831,
  Ve: 0.9856,
  Sa: 0.0335,
};
/** [speed ÷ mean speed below which, points]; retrograde is 60 (vakra). */
export const CHESHTA_CLASSES: [number, number][] = [
  [0.1, 15], // vikala (nearly stationary)
  [0.5, 15], // mandatara
  [0.9, 30], // manda
  [1.1, 7.5], // sama
  [1.5, 45], // chara
  [Infinity, 30], // atichara
];
export const RETROGRADE_CHESHTA = 60;

/** Naisargika (natural) strength. */
export const NAISARGIKA: Record<ShadbalaGraha, number> = {
  Su: 60,
  Mo: 51.43,
  Ve: 42.86,
  Ju: 34.29,
  Me: 25.71,
  Ma: 17.14,
  Sa: 8.57,
};

/** Special aspects with full (60) strength: [from, to) arcs counted from the aspecting graha. */
export const SPECIAL_ASPECTS: Partial<Record<ShadbalaGraha, [number, number][]>> = {
  Ma: [
    [90, 120],
    [210, 240],
  ],
  Ju: [
    [120, 150],
    [240, 270],
  ],
  Sa: [
    [60, 90],
    [270, 300],
  ],
};

/** Minimum total (rupas) for a graha to count as strong. */
export const REQUIRED_RUPAS: Record<ShadbalaGraha, number> = {
  Su: 6.5,
  Mo: 6,
  Ma: 5,
  Me: 7,
  Ju: 6.5,
  Ve: 5.5,
  Sa: 5,
};

export const SHADBALA_NOTES = [
  'Values in rupas (60 virupas = 1 rupa); a graha at or above its required rupas is strong.',
  'Approximations: cheshta bala for Mars–Saturn uses the motion class from daily speed; Abda and Masa lords count 360- and 30-day periods from the Kali epoch; Yuddha bala (planetary war) is not applied; the Moon and Mercury are always treated as benefics.',
];

export const SHADBALA_NOTES_HI = [
  'मान रूपों में हैं (60 विरूप = 1 रूप); जिस ग्रह का बल आवश्यक रूपों के बराबर या अधिक हो, वह बली है।',
  'सरलीकरण: मंगल से शनि तक का चेष्टा बल दैनिक गति के वर्ग से लिया गया है; अब्द और मास के स्वामी कलि संवत् से 360 और 30 दिन की अवधि से गिने गए हैं; युद्ध बल नहीं जोड़ा गया; चन्द्र और बुध सदा शुभ माने गए हैं।',
];
