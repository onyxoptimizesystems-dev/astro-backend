import type { Dignity } from '../interfaces/kundali.interface';
import type { GrahaCode } from './jyotish.constant';

/**
 * Rule-based life-area readings. Behaviour is data: each area names the houses it reads, its
 * natural significator (karaka), and the sentence used for each overall tone. The engine only
 * scores the chart facts below and picks the matching sentences.
 *
 * Principles used (standard Parashari practice, written in our own words — not quoted):
 *   - a house does well when its lord is dignified and sits in a kendra or trikona,
 *     and suffers when the lord is debilitated, combust, or in a dusthana (6, 8, 12);
 *   - the area's karaka is read the same way, and by its Shad Bala;
 *   - Sarvashtakavarga bindus in the house sign show how much support it gets;
 *   - natural benefics in the house help, natural malefics test it;
 *   - the area becomes "active" while the running maha or antar dasha lord rules or occupies it.
 */

export type PredictionArea = 'career' | 'marriage' | 'health' | 'finance' | 'education';
export type PredictionTone = 'favourable' | 'mixed' | 'challenging';

export interface PredictionAreaRule {
  area: PredictionArea;
  title: string;
  /** First house is the main one; its sign is used for the Ashtakavarga check. */
  houses: number[];
  karaka: GrahaCode;
  /** What the houses stand for, used in the factor sentences. */
  theme: string;
  tone: Record<PredictionTone, string>;
  /** Added when the running dasha lord touches the area. */
  active: string;
}

export const PREDICTION_AREAS: PredictionAreaRule[] = [
  {
    area: 'career',
    title: 'Career & status',
    houses: [10],
    karaka: 'Sa',
    theme: 'work and standing',
    tone: {
      favourable:
        'Work is a strong area of the chart. Steady effort tends to be noticed, and positions of responsibility come naturally.',
      mixed:
        'Career shows both support and friction. Progress comes, but usually through persistence rather than quick breaks.',
      challenging:
        'Career needs patience. Changes of direction or delays are likely before things settle; discipline and skill-building pay off over time.',
    },
    active:
      'The running dasha touches this area, so career matters are likely to be in focus in the current period.',
  },
  {
    area: 'marriage',
    title: 'Marriage & partnership',
    houses: [7],
    karaka: 'Ve',
    theme: 'partnership',
    tone: {
      favourable:
        'Partnerships are well supported. Relationships tend to bring help and harmony, and the spouse is likely to be a source of strength.',
      mixed:
        'Partnership is a learning area: there is real support, along with differences that need patience and open talk.',
      challenging:
        'Relationships need care. Delays or differences of view are indicated; mutual respect and clear communication matter more than usual.',
    },
    active:
      'The running dasha touches this area, so relationship and partnership questions are likely to come up now.',
  },
  {
    area: 'health',
    title: 'Health & vitality',
    // The lagna only: a weak 6th lord classically reduces illness, so it is not scored.
    houses: [1],
    karaka: 'Su',
    theme: 'body and vitality',
    tone: {
      favourable:
        'Constitution looks sound, with good recovery. Keeping a regular routine helps preserve this strength.',
      mixed:
        'Health is generally fine but uneven. Rest, diet and routine make a visible difference.',
      challenging:
        'Vitality needs looking after. Regular check-ups and steady habits are advised; this is a general tendency, not a diagnosis.',
    },
    active:
      'The running dasha touches this area, so give health and daily routine extra attention in this period.',
  },
  {
    area: 'finance',
    title: 'Wealth & gains',
    houses: [2, 11],
    karaka: 'Ju',
    theme: 'savings and gains',
    tone: {
      favourable:
        'Money matters are well placed. Savings tend to grow and gains come through own effort and good contacts.',
      mixed: 'Finances rise and dip. Gains come, but planned saving matters more than windfalls.',
      challenging:
        'Finances need caution. Avoid risky ventures and lending; slow, steady saving works best.',
    },
    active:
      'The running dasha touches this area, so income, savings and gains are likely to be in focus now.',
  },
  {
    area: 'education',
    title: 'Education & learning',
    houses: [5, 4],
    karaka: 'Me',
    theme: 'learning and intellect',
    tone: {
      favourable: 'Learning comes easily. Studies, research and skill-building are well supported.',
      mixed: 'Studies show good ability with some interruptions; focus and a fixed routine help.',
      challenging:
        'Learning needs extra effort. Breaks or changes in studies are possible; practical, hands-on learning may suit better.',
    },
    active:
      'The running dasha touches this area, so study, exams or new skills are likely to be in focus now.',
  },
];

/** Points for a dignity, used for both the house lord and the karaka. */
export const DIGNITY_POINTS: Record<Dignity, number> = {
  exalted: 2,
  own: 2,
  friendly: 1,
  neutral: 0,
  enemy: -1,
  debilitated: -2,
};

export const PREDICTION_SCORING = {
  goodHouses: [1, 4, 5, 7, 9, 10],
  dusthanas: [6, 8, 12],
  combust: -1,
  /** Sarvashtakavarga: above `strong` helps, below `weak` hurts (average is ~28). */
  sav: { strong: 28, weak: 25 },
  /** Tone thresholds on the summed score. */
  favourableFrom: 2,
  challengingFrom: -2,
};

export const HOUSE_BENEFICS: GrahaCode[] = ['Ju', 'Ve', 'Me', 'Mo'];
export const HOUSE_MALEFICS: GrahaCode[] = ['Sa', 'Ma', 'Ra', 'Ke'];

export const PREDICTION_NOTES = [
  'Readings come from our own rules: each area is scored from its house lord, its natural significator (karaka), Shad Bala, Sarvashtakavarga bindus, the grahas in the house, and the running Vimshottari dasha.',
  'They show tendencies, not certainties. For important decisions, consult a qualified astrologer.',
];
