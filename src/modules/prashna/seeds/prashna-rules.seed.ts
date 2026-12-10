import type { RulesLogic } from 'json-logic-js';
import { AppModuleName } from '../../../common/constants';
import { Rule, RuleConfidence, RuleStatus } from '../../rules/entities/rule.entity';
import { PKV_BOOK, PT_BOOK } from '../constants';

/**
 * Prashna rules, P1–P5 (json-logic over engine/prashna-facts.builder.ts). Tajaka yogas, the success
 * scale and house strength are computed in the engine; these rules add the book's smaller
 * factors as reasons and nudge the chart support by `weight`.
 * Wording: "suggests / favours / indicates", never "will definitely".
 */
export type SeedRule = Partial<Rule>;
type Effect = 'shubh' | 'dosha' | 'neutral';
type Src = { book: 'PT' | 'PKV'; page?: number; chapter?: string };

const SCOPE = 'question';
const v = (name: string) => ({ var: name });
const eq = (name: string, value: unknown) => ({ '==': [v(name), value] }) as RulesLogic;
const gte = (name: string, value: number) => ({ '>=': [v(name), value] }) as RulesLogic;
const oneOf = (name: string, values: unknown[]) => ({ in: [v(name), values] }) as RulesLogic;
const all = (...xs: RulesLogic[]) => ({ and: xs }) as RulesLogic;
const any = (...xs: RulesLogic[]) => ({ or: xs }) as RulesLogic;
const cat = (...ids: string[]) => oneOf('category', ids);
const has = (value: unknown, listVar: string) => ({ in: [value, v(listVar)] }) as RulesLogic;

const PRIORITY = { GENERAL: 5, CATEGORY: 10 } as const;

const make = (
  code: string,
  condition: RulesLogic,
  effect: Effect,
  weight: number,
  resultEn: string,
  resultHi: string,
  src: Src,
  conflictKey: string | null = null,
  priority: number = PRIORITY.GENERAL,
): SeedRule => ({
  code,
  scope: SCOPE,
  condition,
  effect,
  severity: Math.max(1, Math.min(5, weight + 1)),
  weight,
  priority,
  conflictKey,
  resultEn,
  resultHi,
  remedyCodes: [],
  source: {
    book: src.book === 'PT' ? PT_BOOK : PKV_BOOK,
    page: src.page,
    chapter: src.chapter,
    note: src.page ? undefined : 'Page to confirm in expert review',
  },
  confidence: src.page ? RuleConfidence.EXPLICIT : RuleConfidence.INTERPRETED,
});

const general: SeedRule[] = [
  make('PRASHNA-GEN-001', eq('lagnaSirshodaya', true), 'shubh', 2,
    'The lagna is a head-rising (sirshodaya) sign, which favours success.',
    'लग्न शीर्षोदय राशि है, जो सफलता के पक्ष में है।',
    { book: 'PT', page: 16, chapter: 'Ch. I st.2' }, 'lagna-rising'),
  make('PRASHNA-GEN-002', eq('lagnaSirshodaya', false), 'dosha', 1,
    'The lagna is a back-rising (prishtodaya) sign, which suggests setbacks on the way.',
    'लग्न पृष्ठोदय राशि है, जो रास्ते में रुकावटों का संकेत देती है।',
    { book: 'PT', page: 16, chapter: 'Ch. I st.2' }, 'lagna-rising'),
  make('PRASHNA-GEN-003', gte('beneficsInLagna', 1), 'shubh', 2,
    'A benefic sits in the lagna, which supports you in this matter.',
    'लग्न में शुभ ग्रह है, जो इस कार्य में आपका साथ देता है।',
    { book: 'PT', page: 16, chapter: 'Ch. I st.2' }),
  make('PRASHNA-GEN-004', gte('maleficsInHouse', 1), 'dosha', 2,
    'A malefic sits in the house of the matter, which suggests obstacles there.',
    'कार्य भाव में पाप ग्रह है, जो वहाँ बाधा का संकेत देता है।',
    { book: 'PKV', page: 231 }),
  make('PRASHNA-GEN-005', gte('beneficsInHouse', 1), 'shubh', 2,
    'A benefic sits in the house of the matter, which favours it.',
    'कार्य भाव में शुभ ग्रह है, जो कार्य के पक्ष में है।',
    { book: 'PKV', page: 231 }),
  make('PRASHNA-GEN-006', oneOf('lagnaLordDispositorHouse', [6, 8, 12]), 'dosha', 2,
    "The lord of the sign holding the lagna lord sits in the 6th, 8th or 12th — the books read this as hard going.",
    'लग्नेश की राशि का स्वामी ६, ८ या १२ भाव में है — शास्त्र इसे कठिनाई का संकेत मानते हैं।',
    { book: 'PT', page: 80, chapter: 'Ch. II st.113' }),
  make('PRASHNA-GEN-007', eq('lagnaLordCombust', true), 'dosha', 3,
    'The lagna lord is combust, which suggests considerable difficulty in getting this done.',
    'लग्नेश अस्त है, जो कार्य में काफ़ी कठिनाई का संकेत देता है।',
    { book: 'PT', page: 80, chapter: 'Ch. II st.113' }),
  make('PRASHNA-GEN-008', all(eq('karyeshaCombust', true), eq('sameLord', false)), 'dosha', 2,
    'The lord of the matter is combust, which weakens what it can deliver.',
    'कार्येश अस्त है, जिससे उसका फल कमज़ोर होता है।',
    { book: 'PT', page: 19, chapter: 'Ch. I st.9' }),
  make('PRASHNA-GEN-009', all(eq('karyeshaInDusthana', true), eq('sameLord', false)), 'dosha', 2,
    'The lord of the matter sits in the 6th, 8th or 12th, a house of loss.',
    'कार्येश ६, ८ या १२ भाव (दुःस्थान) में है।',
    { book: 'PKV', page: 231 }, 'karyesha-dusthana'),
  make('PRASHNA-GEN-010', all(eq('moonWaxing', true), eq('moonUnafflicted', true)), 'shubh', 2,
    'The Moon is waxing and free of affliction — a good co-significator.',
    'चंद्रमा शुक्ल पक्ष का और दोषरहित है — अच्छा सहायक संकेत।',
    { book: 'PT', page: 18, chapter: 'Ch. I st.8' }),
  // GEN-011 (Moon in 6/8/12) was removed on 2026-12-07: no book states it for every question.
  // PKV gives the Moon in the 8th as a weak moment to ask (the ask-time banner, MOON_8TH) and a weak
  // Moon in 6/8/12 as a long illness (HEA-008, p.224).
  make('PRASHNA-GEN-012', gte('beneficsInKendras', 2), 'shubh', 2,
    'Benefics hold the angles (kendras), which steadies the whole chart.',
    'केंद्रों में शुभ ग्रह हैं, जो पूरी कुंडली को बल देते हैं।',
    { book: 'PT', page: 16, chapter: 'Ch. I st.2' }),
  make('PRASHNA-GEN-013', gte('maleficsInKendras', 2), 'dosha', 1,
    'Malefics hold the angles (kendras), which suggests friction.',
    'केंद्रों में पाप ग्रह हैं, जो टकराव का संकेत देते हैं।',
    { book: 'PT', page: 71, chapter: 'Ch. II st.97' }, 'malefic-kendras'),
  make('PRASHNA-GEN-014', eq('lagnaSignType', 'movable'), 'neutral', 0,
    'The lagna is a movable sign: things are likely to move quickly or change.',
    'लग्न चर राशि है: कार्य जल्दी हो सकता है या बदल सकता है।',
    { book: 'PT', page: 87, chapter: 'Raman on Ch. II st.123' }, 'sign-type'),
  make('PRASHNA-GEN-015', eq('lagnaSignType', 'fixed'), 'neutral', 0,
    'The lagna is a fixed sign: things tend to stay as they are and move slowly.',
    'लग्न स्थिर राशि है: स्थिति जैसी है वैसी रह सकती है, गति धीमी।',
    { book: 'PT', page: 87, chapter: 'Raman on Ch. II st.123' }, 'sign-type'),
  make('PRASHNA-GEN-016', eq('lagnaSignType', 'dual'), 'neutral', 0,
    'The lagna is a dual sign: expect a mixed pace, partly quick and partly slow.',
    'लग्न द्विस्वभाव राशि है: गति मिली-जुली रहेगी।',
    { book: 'PT', page: 87, chapter: 'Raman on Ch. II st.123' }, 'sign-type'),
  make('PRASHNA-GEN-017', eq('lagnaFacing', 'rising'), 'shubh', 1,
    'The lagna is a rising-faced (urdhvamukha) sign, which favours growth and a good start.',
    'लग्न ऊर्ध्वमुख राशि है, जो वृद्धि और अच्छी शुरुआत का संकेत है।',
    { book: 'PKV', page: 171 }, 'lagna-facing'),
  make('PRASHNA-GEN-018', eq('lagnaFacing', 'falling'), 'dosha', 1,
    'The lagna is a downward-faced (adhomukha) sign, which suggests slowness.',
    'लग्न अधोमुख राशि है, जो धीमेपन का संकेत है।',
    { book: 'PKV', page: 171 }, 'lagna-facing'),
  make('PRASHNA-GEN-019', eq('lagnaLordRetro', true), 'dosha', 1,
    'The lagna lord is retrograde, which suggests second thoughts or a return to the matter later.',
    'लग्नेश वक्री है, जो पुनर्विचार या बाद में दोबारा प्रयास का संकेत है।',
    { book: 'PT', page: 45, chapter: 'Ch. II st.48' }),
  make('PRASHNA-GEN-020', eq('lagnaLordHouse', 1), 'shubh', 2,
    'The lagna lord is in the lagna, which suggests you are in control and free of major worry.',
    'लग्नेश लग्न में है, जो बताता है कि स्थिति आपके नियंत्रण में है।',
    { book: 'PT', page: 22, chapter: 'Ch. II st.4' }),
];

const category: SeedRule[] = [
  make('PRASHNA-JOB-001', all(cat('job', 'promotion'), any(eq('karyeshaHouse', 1), eq('lagnaLordHouse', 10))), 'shubh', 3,
    'The 10th lord and the lagna are linked by placement, which favours getting the position.',
    'दशमेश और लग्न का स्थान संबंध है, जो पद मिलने के पक्ष में है।',
    { book: 'PT', page: 77, chapter: 'Ch. II st.109' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-MAR-001', all(cat('marriage'), any(eq('lagnaLordHouse', 7), eq('moonHouse', 7))), 'shubh', 2,
    'The lagna lord or the Moon is in the 7th, which favours the match, with some effort.',
    'लग्नेश या चंद्रमा सप्तम में है, जो प्रयास से विवाह के पक्ष में है।',
    { book: 'PT', page: 54, chapter: 'Ch. II st.62-63' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-HEA-001', all(cat('health'), eq('lagnaSignType', 'movable')), 'shubh', 2,
    'A movable lagna suggests relief may come fairly quickly.',
    'चर लग्न शीघ्र राहत का संकेत देता है।',
    { book: 'PT', page: 44, chapter: 'Raman on Ch. II, sixth house' }, 'sign-type', PRIORITY.CATEGORY),
  make('PRASHNA-HEA-002', all(cat('health'), eq('lagnaSignType', 'fixed')), 'dosha', 2,
    'A fixed lagna suggests the complaint may take time to settle.',
    'स्थिर लग्न बताता है कि ठीक होने में समय लग सकता है।',
    { book: 'PT', page: 44, chapter: 'Raman on Ch. II, sixth house' }, 'sign-type', PRIORITY.CATEGORY),
  make('PRASHNA-HEA-003', all(cat('health'), eq('lagnaLordHouse', 6), eq('karyeshaHouse', 1)), 'dosha', 3,
    'The lagna lord and the 6th lord have swapped places, which suggests a longer recovery.',
    'लग्नेश और षष्ठेश ने स्थान बदले हैं, जो लंबे उपचार का संकेत है।',
    { book: 'PT', page: 44, chapter: 'Raman on Ch. II, sixth house' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-MON-001', all(cat('money'), any(eq('h.Ra', 2), eq('h.Sa', 2))), 'dosha', 2,
    'Rahu or Saturn in the 2nd suggests money comes slowly or with strain.',
    'द्वितीय भाव में राहु या शनि धन के धीमे या कठिनाई से आने का संकेत है।',
    { book: 'PT', page: 28 }, null, PRIORITY.CATEGORY),
  make('PRASHNA-PRO-001', all(cat('property'), any(eq('lagnaLordHouse', 4), eq('moonHouse', 4))), 'shubh', 2,
    'The lagna lord or the Moon is in the 4th, which favours getting the property.',
    'लग्नेश या चंद्रमा चतुर्थ में है, जो संपत्ति मिलने के पक्ष में है।',
    { book: 'PT', page: 32, chapter: 'Ch. II st.17-19' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-TRA-001',
    all(cat('travel'), any(eq('h.Sa', 7), eq('h.Ma', 7), eq('h.Ra', 7), eq('h.Ke', 7))), 'dosha', 2,
    'A malefic in the 7th suggests the purpose of the journey may be hard to achieve.',
    'सप्तम में पाप ग्रह यात्रा का उद्देश्य पूरा होने में कठिनाई का संकेत है।',
    { book: 'PT', page: 72, chapter: 'Ch. II st.98' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-LOS-001', all(cat('lost'), any(eq('h.Ju', 11), eq('h.Ve', 11))), 'shubh', 2,
    'A benefic in the 11th favours getting the item back.',
    'एकादश में शुभ ग्रह वस्तु वापस मिलने के पक्ष में है।',
    { book: 'PKV', page: 427, chapter: 'Lost articles' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-LOS-002', all(cat('lost'), oneOf('h.Sa', [7, 8, 12])), 'neutral', 0,
    'Saturn in the 7th, 8th or 12th suggests the item may have been taken rather than misplaced. Please do not accuse anyone on this basis.',
    'शनि ७, ८ या १२ में है — वस्तु खोने के बजाय ले जाई गई हो सकती है। इस आधार पर किसी पर आरोप न लगाएँ।',
    { book: 'PKV', page: 420, chapter: 'Lost articles' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-COU-001',
    all(cat('court'), eq('karyeshaInDusthana', true)), 'shubh', 2,
    "The opponent's lord (7th lord) is in the 6th, 8th or 12th, which weakens the other side.",
    'विपक्ष का स्वामी (सप्तमेश) दुःस्थान में है, जो विरोधी को कमज़ोर करता है।',
    { book: 'PT', page: 57, chapter: 'Raman on Ch. II st.67-69' }, 'karyesha-dusthana', PRIORITY.CATEGORY),
  make('PRASHNA-COU-002',
    all(cat('court'), oneOf('lagnaLordDignity', ['exalted', 'own'])), 'shubh', 2,
    'Your significator (the lagna lord) is strong, which favours your side.',
    'आपका कारक (लग्नेश) बलवान है, जो आपके पक्ष में है।',
    { book: 'PT', page: 57, chapter: 'Raman on Ch. II st.67-69' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-EDU-001', all(cat('education'), any(oneOf('h.Ju', [1, 5, 9]), oneOf('h.Me', [1, 5]))), 'shubh', 2,
    'Jupiter or Mercury, the significators of learning, supports the lagna or the 5th.',
    'विद्या के कारक गुरु या बुध लग्न या पंचम को बल देते हैं।',
    { book: 'PKV', page: 231 }, null, PRIORITY.CATEGORY),
  make('PRASHNA-PAR-001', all(cat('partnership'), eq('lagnaLordHouse', 7)), 'shubh', 2,
    'The lagna lord is in the 7th, the house of the partner, which favours the partnership.',
    'लग्नेश सप्तम (साझेदार के भाव) में है, जो साझेदारी के पक्ष में है।',
    { book: 'PT', page: 54, chapter: 'Ch. II, seventh house' }, null, PRIORITY.CATEGORY),
  make('PRASHNA-GAI-001',
    all(cat('buysell', 'trade'), any(eq('lagnaLordHouse', 11), eq('karyeshaHouse', 1))), 'shubh', 3,
    'The lagna lord and the 11th lord are linked by placement, which favours gain.',
    'लग्नेश और लाभेश का स्थान संबंध है, जो लाभ के पक्ष में है।',
    { book: 'PT', page: 86, chapter: 'Ch. II st.122' }, null, PRIORITY.CATEGORY),
];

/** P2 (docs/prashna-two-books-analysis.md §9): marriage, promotion, missing person, lost item, dispute. */
const MARRIAGE: Src = { book: 'PKV', chapter: 'Marriage (pp.315-321)' };
const PROMOTION: Src = { book: 'PKV', chapter: 'Promotion (pp.390-391)' };
const DUSTHANA = [6, 8, 12];
const KENDRA = [1, 4, 7, 10];
const C = PRIORITY.CATEGORY;

const p2: SeedRule[] = [
  // ── Marriage (PKV Q1) ──
  make('PRASHNA-MAR-002', all(cat('marriage'), any(eq('lordsLinked', true), eq('lagnaLordVenusLinked', true))), 'shubh', 3,
    'The lagna lord is linked with the 7th lord or with Venus (by exchange, sharing a sign or aspect), which favours the marriage.',
    'लग्नेश का सप्तमेश या शुक्र से संबंध (राशि परिवर्तन, युति या दृष्टि) है, जो विवाह के पक्ष में है।',
    { ...MARRIAGE, page: 317 }, null, C),
  make('PRASHNA-MAR-003', all(cat('marriage'), any(oneOf('hA.Ve', DUSTHANA), oneOf('lordHA.10', DUSTHANA))), 'dosha', 2,
    'Venus or the 10th lord sits in the 6th, 8th or 12th from the aroodha, which suggests hurdles in the talks.',
    'शुक्र या दशमेश आरूढ़ से ६, ८ या १२ में है, जो बातचीत में बाधाओं का संकेत है।',
    { ...MARRIAGE, page: 317 }, null, C),
  make('PRASHNA-MAR-004',
    all(cat('marriage'), eq('moonWaxing', false), any(eq('moonHouse', 8), eq('moonUnafflicted', false))), 'dosha', 2,
    'The Moon is waning and troubled, which suggests delays before things settle.',
    'चंद्रमा क्षीण और पीड़ित है, जो बात तय होने से पहले देरी का संकेत है।',
    { ...MARRIAGE, page: 316 }, null, C),

  // ── Promotion (PKV Q5, PT Ch. II st.108-109 via JOB-001) ──
  make('PRASHNA-PRM-001', all(cat('promotion'), eq('aroodhaFacing', 'rising')), 'shubh', 2,
    'The aroodha (taken as the Moon’s sign) is a rising-faced sign, which favours a rise in position.',
    'आरूढ़ (चंद्र राशि) ऊर्ध्वमुख है, जो पद में उन्नति के पक्ष में है।',
    { book: 'PKV', page: 391 }, null, C),
  make('PRASHNA-PRM-002', all(cat('promotion'), any(gte('bh.10', 1), gte('bh.7', 1))), 'shubh', 2,
    'A benefic in the 10th or the 7th favours getting the post.',
    'दशम या सप्तम में शुभ ग्रह पद मिलने के पक्ष में है।',
    { ...PROMOTION, page: 391 }, null, C),
  make('PRASHNA-PRM-003', all(cat('promotion'), any(gte('bh.2', 1), gte('bh.5', 1))), 'shubh', 1,
    'A benefic in the 2nd or the 5th favours honour and better pay.',
    'द्वितीय या पंचम में शुभ ग्रह सम्मान और वेतन वृद्धि के पक्ष में है।',
    { ...PROMOTION, page: 391 }, null, C),
  make('PRASHNA-PRM-004', all(cat('promotion'), eq('moonHouse', 10)), 'shubh', 2,
    'The Moon in the 10th is good for position.',
    'दशम भाव में चंद्रमा पद के लिए शुभ है।',
    { ...PROMOTION, page: 391 }, 'promotion-moon', C),
  make('PRASHNA-PRM-005', all(cat('promotion'), eq('moonHouse', 1)), 'dosha', 1,
    'The Moon in the lagna is not helpful for a promotion question.',
    'पदोन्नति के प्रश्न में लग्न का चंद्रमा सहायक नहीं है।',
    { ...PROMOTION, page: 391 }, 'promotion-moon', C),
  make('PRASHNA-PRM-006', all(cat('promotion'), eq('h.Me', 1), has('Mo', 'aspectedBy.Me')), 'shubh', 3,
    'Mercury in the lagna, aspected by the Moon, is very good for position.',
    'लग्न में बुध पर चंद्रमा की दृष्टि पद के लिए अत्यंत शुभ है।',
    { ...PROMOTION, page: 391 }, null, C),

  // ── Missing person (PKV Q7 p.415, PT Ch. III return of the absent) ──
  make('PRASHNA-MIS-001',
    all(cat('missing'), any(eq('lagnaLordRetro', true), eq('lagnaLordDignity', 'exalted'), eq('lagnaLordHouse', 7))),
    'shubh', 2,
    'The lagna lord is retrograde, exalted or in the 7th, which favours the person turning back home.',
    'लग्नेश वक्री, उच्च या सप्तम में है, जो व्यक्ति के घर लौटने के पक्ष में है।',
    { book: 'PKV', page: 415 }, null, C),
  make('PRASHNA-MIS-002', all(cat('missing'), gte('beneficsInKendras', 1), eq('maleficsInKendras', 0)), 'shubh', 2,
    'Benefics hold the angles with no malefic there, which favours a safe return.',
    'केंद्रों में शुभ ग्रह हैं और कोई पाप ग्रह नहीं, जो सुरक्षित वापसी के पक्ष में है।',
    { book: 'PKV', page: 415 }, null, C),
  make('PRASHNA-MIS-003', all(cat('missing'), gte('maleficsInKendras', 2)), 'dosha', 2,
    'Malefics hold the angles, which suggests the person is not coming back soon.',
    'केंद्रों में पाप ग्रह हैं, जो बताता है कि व्यक्ति जल्दी नहीं लौटेगा।',
    { book: 'PKV', page: 415 }, 'malefic-kendras', C),
  make('PRASHNA-MIS-004', all(cat('missing'), any(gte('bh.2', 1), gte('bh.3', 1))), 'neutral', 0,
    'A benefic in the 2nd or 3rd suggests they may set out and turn back midway.',
    'द्वितीय या तृतीय में शुभ ग्रह बताता है कि वे निकल कर बीच रास्ते से लौट सकते हैं।',
    { book: 'PKV', page: 415 }, null, C),
  make('PRASHNA-MIS-005', all(cat('missing'), eq('lagnaPace', 'fixed')), 'dosha', 2,
    'A fixed lagna (or a dual lagna in its first 15°) suggests they will stay where they are for now.',
    'स्थिर लग्न (या पहले १५° में द्विस्वभाव लग्न) बताता है कि वे अभी जहाँ हैं वहीं रहेंगे।',
    { book: 'PT', page: 99, chapter: 'Ch. III st.17-18' }, 'sign-type', C),
  make('PRASHNA-MIS-006', all(cat('missing'), eq('lagnaPace', 'movable')), 'shubh', 2,
    'A movable lagna (or a dual lagna in its last 15°) favours movement — the person returning.',
    'चर लग्न (या अंतिम १५° में द्विस्वभाव लग्न) गति के पक्ष में है — व्यक्ति के लौटने के।',
    { book: 'PT', page: 99, chapter: 'Ch. III st.18' }, 'sign-type', C),
  make('PRASHNA-MIS-007',
    all(cat('missing'), any(oneOf('h.Ve', [4, 11]), oneOf('h.Su', [4, 11]), oneOf('h.Ju', [4, 11]), oneOf('h.Me', [4, 11]))),
    'shubh', 2,
    'Venus, the Sun, Jupiter or Mercury in the 4th or 11th suggests an early return.',
    'शुक्र, सूर्य, गुरु या बुध चतुर्थ या एकादश में है, जो शीघ्र वापसी का संकेत है।',
    { book: 'PT', page: 100, chapter: 'Ch. III st.21' }, null, C),
  make('PRASHNA-MIS-008',
    all(cat('missing'), any(eq('h.Ve', 12), eq('h.Su', 12), eq('h.Ju', 12), eq('h.Me', 12))), 'dosha', 2,
    'Venus, the Sun, Jupiter or Mercury in the 12th suggests no early return.',
    'शुक्र, सूर्य, गुरु या बुध द्वादश में है, जो शीघ्र वापसी न होने का संकेत है।',
    { book: 'PT', page: 100, chapter: 'Ch. III st.21' }, null, C),
  make('PRASHNA-MIS-009', all(cat('missing'), has('DURDHURA', 'yogas')), 'neutral', 0,
    'The Moon is hemmed in by planets on both sides (Durdhura), which suggests they are staying put for now.',
    'चंद्रमा दोनों ओर ग्रहों से घिरा है (दुरुधरा), जो बताता है कि वे अभी वहीं ठहरे हैं।',
    { book: 'PT', page: 98, chapter: 'Ch. III st.16' }, null, C),

  // ── Lost item (PT Ch. III, lost property) ──
  make('PRASHNA-LOS-003', all(cat('lost'), any(eq('lordHouse.4', 1), eq('moonHouse', 1))), 'shubh', 3,
    'The 4th lord or the Moon is in the lagna, which suggests the item will turn up where you expect.',
    'चतुर्थेश या चंद्रमा लग्न में है — वस्तु अपेक्षित स्थान पर मिल सकती है।',
    { book: 'PT', page: 125, chapter: 'Ch. III st.76' }, null, C),
  make('PRASHNA-LOS-004', all(cat('lost'), eq('lagnaLordHouse', 7), eq('lordHouse.7', 1)), 'shubh', 3,
    'The lords of the 1st and 7th have swapped places, which favours recovery.',
    'लग्नेश और सप्तमेश ने स्थान बदले हैं, जो वस्तु वापस मिलने के पक्ष में है।',
    { book: 'PT', page: 127, chapter: 'Ch. III st.79' }, null, C),
  make('PRASHNA-LOS-005', all(cat('lost'), oneOf('lordHouse.2', [7, 8])), 'dosha', 2,
    'The 2nd lord is in the 7th or 8th, which suggests the item may not come back.',
    'द्वितीयेश सप्तम या अष्टम में है, जो वस्तु के वापस न मिलने का संकेत है।',
    { book: 'PT', page: 134, chapter: 'Ch. III st.96' }, null, C),

  // ── Dispute (PKV Q6 p.392, PT Ch. III disputes from Bhuvana Deepika) ──
  make('PRASHNA-COU-003', all(cat('court'), eq('natalSignAfflicted', true)), 'dosha', 2,
    'Saturn, Rahu, Ketu or Gulika is in your birth sign at this moment, which the book reads as a hard contest for you.',
    'इस समय आपकी जन्म राशि में शनि, राहु, केतु या गुलिक है — शास्त्र इसे आपके लिए कठिन मुकाबला मानते हैं।',
    { book: 'PKV', page: 392 }, null, C),
  make('PRASHNA-COU-004', all(cat('court'), eq('natalLordIn7', true)), 'dosha', 2,
    'The lord of your birth sign sits in the 7th, the other side’s house, which favours them.',
    'आपकी जन्म राशि का स्वामी सप्तम (विपक्ष के भाव) में है, जो विपक्ष के पक्ष में है।',
    { book: 'PKV', page: 392 }, null, C),
  make('PRASHNA-COU-005', all(cat('court'), eq('lagnaLordDignity', 'debilitated')), 'dosha', 3,
    'Your significator (the lagna lord) is debilitated, which makes winning hard.',
    'आपका कारक (लग्नेश) नीच का है, जिससे जीतना कठिन होता है।',
    { book: 'PT', page: 159, chapter: 'Ch. III st.153' }, null, C),
  make('PRASHNA-COU-006', all(cat('court'), gte('mh.1', 1)), 'shubh', 1,
    'A malefic in the lagna — in disputes the books read this in your favour.',
    'लग्न में पाप ग्रह — विवाद के प्रश्न में शास्त्र इसे आपके पक्ष में मानते हैं।',
    { book: 'PT', page: 159, chapter: 'Ch. III st.153' }, null, C),
  make('PRASHNA-COU-007', all(cat('court'), oneOf('lagnaLordHouse', KENDRA), oneOf('lordHouse.5', KENDRA)), 'shubh', 1,
    'The lords of the 1st and 5th are both in angles, which suggests a settlement is possible.',
    'लग्नेश और पंचमेश दोनों केंद्र में हैं, जो समझौते की संभावना बताता है।',
    { book: 'PT', page: 160, chapter: 'Ch. III st.156' }, null, C),
];

/**
 * P3 (docs/prashna-two-books-analysis.md §9): children (yes / not yet only — no blame, no child's
 * sex, no child-loss rules), news, money, health, buying/selling and vehicles.
 */
const CHILDREN: Src = { book: 'PKV', chapter: 'Children (pp.322-325)' };
const MONEY: Src = { book: 'PKV', chapter: 'Money gain (pp.414-415)' };
const PAIRS: Src = { book: 'PKV', chapter: 'Gain by planet pairs (pp.294-295)' };
const HEALTH: Src = { book: 'PKV', chapter: 'Recovery (pp.220-226)' };
const NEWS: Src = { book: 'PT', page: 168, chapter: 'Ch. III st.181-182' };
const SALE: Src = { book: 'PT', page: 169, chapter: 'Ch. III st.183-185' };
const VEHICLE: Src = { book: 'PKV', page: 297, chapter: 'Vehicle' };
const KENDRA_TRIKONA = [1, 4, 5, 7, 9, 10];
/** Ar, Ta, Le, Sg, Cp — the four-footed signs (Sg and Cp by their animal halves). */
const QUADRUPED_SIGNS = [1, 2, 5, 9, 10];
const same = (a: string, b: string) => ({ '==': [v(a), v(b)] }) as RulesLogic;
const notTrue = (name: string) => ({ '!': [v(name)] }) as RulesLogic;

const p3: SeedRule[] = [
  // Children
  make('PRASHNA-CHI-001', all(cat('children'), eq('lordsLinked', true)), 'shubh', 3,
    'The lagna lord and the 5th lord are linked, which favours children.',
    'लग्नेश और पंचमेश का संबंध है, जो संतान के पक्ष में है।', { ...CHILDREN, page: 325 }, null, C),
  make('PRASHNA-CHI-002', all(cat('children'), any(eq('h.Ju', 5), has(5, 'aspH.Ju'))), 'shubh', 3,
    'Jupiter, the significator of children, joins or aspects the 5th — a supportive sign.',
    'संतान कारक गुरु पंचम में है या उसे देखता है — यह सहायक संकेत है।', { ...CHILDREN, page: 324 }, null, C),
  make('PRASHNA-CHI-003', all(cat('children'), gte('bh.4', 1), gte('bh.6', 1)), 'shubh', 2,
    'Benefics sit on both sides of the 5th (in the 4th and 6th), which supports the matter.',
    'पंचम के दोनों ओर (चतुर्थ और षष्ठ में) शुभ ग्रह हैं, जो इस विषय को बल देते हैं।', { ...CHILDREN, page: 324 }, null, C),
  make('PRASHNA-CHI-004', all(cat('children'), any(eq('lordHouse.5', 1), eq('lagnaLordHouse', 5))), 'shubh', 3,
    'The 5th lord is in the lagna or the lagna lord is in the 5th, which favours children.',
    'पंचमेश लग्न में है या लग्नेश पंचम में है, जो संतान के पक्ष में है।',
    { book: 'PT', page: 35, chapter: 'Ch. II st.25-26' }, null, C),
  make('PRASHNA-CHI-005', all(cat('children'), eq('weak.Ju', true), eq('lordWeak.5', true)), 'dosha', 2,
    'Jupiter and the 5th lord are both weak, which suggests this may take time. A medical check-up for both partners is a sensible step.',
    'गुरु और पंचमेश दोनों निर्बल हैं, जो समय लगने का संकेत है। दोनों साथियों की चिकित्सा जाँच एक समझदार कदम है।',
    { ...CHILDREN, page: 323 }, 'children-slow', C),
  make('PRASHNA-CHI-006', all(cat('children'), gte('mh.5', 1), eq('lordWeak.5', true)), 'dosha', 2,
    'A malefic in the 5th with a weak 5th lord suggests delay. A medical check-up for both partners is a sensible step.',
    'पंचम में पाप ग्रह और निर्बल पंचमेश देरी का संकेत है। दोनों साथियों की चिकित्सा जाँच एक समझदार कदम है।',
    { ...CHILDREN, page: 323 }, 'children-slow', C),

  // Is the news true?
  make('PRASHNA-NEW-001',
    all(cat('news'), eq('beneficOn.1', true), any(oneOf('lagnaLordHouse', KENDRA), eq('lagnaLordWithBenefic', true)),
      any(oneOf('moonHouse', KENDRA), eq('withBenefic.Mo', true))), 'shubh', 3,
    'The lagna, its lord and the Moon are supported by benefics or angles, which the book reads as good news being true.',
    'लग्न, लग्नेश और चंद्रमा शुभ ग्रहों या केंद्र से समर्थित हैं — शास्त्र इसे शुभ समाचार के सच होने का संकेत मानता है।',
    NEWS, 'news', C),
  make('PRASHNA-NEW-002',
    all(cat('news'), eq('maleficOn.1', true), eq('lagnaLordWithMalefic', true), eq('withMalefic.Mo', true)), 'neutral', 0,
    'The lagna, its lord and the Moon are all touched by malefics — the book reads this as bad news being true.',
    'लग्न, लग्नेश और चंद्रमा तीनों पाप ग्रहों से प्रभावित हैं — शास्त्र इसे बुरे समाचार के सच होने का संकेत मानता है।',
    NEWS, 'news', C),
  make('PRASHNA-NEW-003', all(cat('news'), eq('lagnaLordRetro', true)), 'dosha', 4,
    'The lagna lord is retrograde, which the book reads as the news being unreliable.',
    'लग्नेश वक्री है — शास्त्र इसे समाचार के अविश्वसनीय होने का संकेत मानता है।',
    { book: 'PT', page: 169, chapter: 'Ch. III st.182' }, null, C),

  // Money
  make('PRASHNA-MON-002', all(cat('money'), any(oneOf('aroodhaSign', [2, 3, 6, 7, 9, 11, 12]), eq('aroodhaFacing', 'rising'))), 'shubh', 1,
    'The aroodha falls in a sign the book counts as good for gain.',
    'आरूढ़ ऐसी राशि में है जिसे शास्त्र लाभ के लिए शुभ मानता है।', { ...MONEY, page: 414 }, null, C),
  make('PRASHNA-MON-003', all(cat('money'), gte('beneficsInKendras', 1), any(gte('bh.5', 1), gte('bh.9', 1))), 'shubh', 2,
    'Benefics hold both an angle and a trine, which favours gain.',
    'शुभ ग्रह केंद्र और त्रिकोण दोनों में हैं, जो लाभ के पक्ष में है।', { ...MONEY, page: 414 }, null, C),
  make('PRASHNA-MON-004', all(cat('money'), any(eq('lagnaLordHouse', 2), same('lordHouse.12', 'lagnaLordHouse'))), 'shubh', 2,
    'The lagna lord is in the 2nd or with the 12th lord, which the book reads as money coming in.',
    'लग्नेश द्वितीय में है या द्वादशेश के साथ है — शास्त्र इसे धन आगमन का संकेत मानता है।', { ...MONEY, page: 414 }, null, C),
  make('PRASHNA-MON-005',
    all(cat('money'), oneOf('h.Ju', KENDRA_TRIKONA), notTrue('weak.Ju'), oneOf('lordHouse.9', KENDRA_TRIKONA), notTrue('lordWeak.9')), 'shubh', 2,
    'Jupiter and the 9th lord are both well placed, which favours gain.',
    'गुरु और नवमेश दोनों शुभ स्थान में हैं, जो लाभ के पक्ष में है।', { ...MONEY, page: 415 }, null, C),
  make('PRASHNA-MON-006', all(cat('money'), any(all(eq('h.Su', 1), eq('h.Ve', 2)), all(eq('h.Ma', 1), eq('h.Sa', 2)))), 'shubh', 2,
    'The Sun in the lagna with Venus in the 2nd, or Mars in the lagna with Saturn in the 2nd, is a pairing the book reads as gain.',
    'लग्न में सूर्य व द्वितीय में शुक्र, या लग्न में मंगल व द्वितीय में शनि — शास्त्र इसे लाभ का योग मानता है।', { ...PAIRS, page: 294 }, 'money-pair', C),
  make('PRASHNA-MON-007', all(cat('money'), any(all(eq('h.Ve', 1), eq('h.Su', 2)), all(eq('h.Sa', 1), eq('h.Ma', 2)))), 'dosha', 2,
    'The same planet pairs reversed (Venus in the lagna with the Sun in the 2nd, or Saturn with Mars) suggest outgoings rather than gain.',
    'यही ग्रह जोड़े उलटे (लग्न में शुक्र व द्वितीय में सूर्य, या शनि व मंगल) लाभ के बजाय ख़र्च का संकेत हैं।', { ...PAIRS, page: 294 }, 'money-pair', C),

  // Health (recovery likely / slow — never a death line)
  make('PRASHNA-HEA-004', all(cat('health'), eq('moonHouse', 1), eq('moonWaxing', true), has('Ju', 'aspectedBy.Mo')), 'shubh', 3,
    'A waxing Moon in the lagna aspected by Jupiter is a sign of recovery.',
    'लग्न में शुक्ल पक्ष का चंद्रमा, जिस पर गुरु की दृष्टि है, स्वस्थ होने का संकेत है।', { ...HEALTH, page: 224 }, null, C),
  make('PRASHNA-HEA-005', all(cat('health'), oneOf('h.Ju', KENDRA), oneOf('h.Ve', KENDRA)), 'shubh', 2,
    'Jupiter and Venus are both in angles, a sign of recovery.',
    'गुरु और शुक्र दोनों केंद्र में हैं — यह स्वस्थ होने का संकेत है।', { ...HEALTH, page: 224 }, null, C),
  make('PRASHNA-HEA-006',
    all(cat('health'), oneOf('moonHouse', [3, 6, 10, 11]), any(gte('beneficsInKendras', 1), gte('bh.5', 1), gte('bh.9', 1))), 'shubh', 2,
    'The Moon is in a house of growth with benefics in angles or trines, which favours improvement.',
    'चंद्रमा उपचय भाव में है और शुभ ग्रह केंद्र या त्रिकोण में हैं, जो सुधार के पक्ष में है।', { ...HEALTH, page: 224 }, null, C),
  make('PRASHNA-HEA-007',
    all(cat('health'), any(gte('mh.1', 1), gte('mh.2', 1), gte('mh.12', 1)), eq('lagnaLordWeak', true)), 'dosha', 2,
    'Malefics around the lagna with a weak lagna lord suggest a slower recovery. Keep following your doctor.',
    'लग्न के आसपास पाप ग्रह और निर्बल लग्नेश धीमे सुधार का संकेत हैं। डॉक्टर की सलाह मानते रहें।', { ...HEALTH, page: 224 }, 'health-slow', C),
  make('PRASHNA-HEA-008', all(cat('health'), eq('weak.Mo', true), oneOf('moonHouse', DUSTHANA)), 'dosha', 2,
    'A weak Moon in the 6th, 8th or 12th suggests recovery may be slow. Keep following your doctor.',
    'छठे, आठवें या बारहवें भाव में निर्बल चंद्रमा धीमे सुधार का संकेत है। डॉक्टर की सलाह मानते रहें।', { ...HEALTH, page: 224 }, 'health-slow', C),
  make('PRASHNA-HEA-009',
    all(cat('health'), eq('lagnaLordStrong', true), oneOf('lagnaLordHouse', KENDRA), eq('lagnaLordSignType', 'movable')), 'shubh', 2,
    'A strong lagna lord in an angle and a movable sign — the book reads the person as well, or soon to be.',
    'बलवान लग्नेश केंद्र में चर राशि में है — शास्त्र इसे व्यक्ति के स्वस्थ होने का संकेत मानता है।',
    { book: 'PKV', page: 177 }, 'ill-or-well', C),
  make('PRASHNA-HEA-010',
    all(cat('health'), eq('lagnaLordWeak', true), oneOf('lagnaLordHouse', [6, 12]), eq('lagnaLordSignType', 'fixed')), 'dosha', 2,
    'A weak lagna lord in the 6th or 12th in a fixed sign suggests the complaint is still active. Keep following your doctor.',
    'निर्बल लग्नेश छठे या बारहवें भाव में स्थिर राशि में है — कष्ट अभी बना है। डॉक्टर की सलाह मानते रहें।',
    { book: 'PKV', page: 177 }, 'ill-or-well', C),

  // Buying or selling
  make('PRASHNA-BUY-001', all(cat('buysell'), eq('lagnaLordStrong', true)), 'shubh', 2,
    'The lagna lord (you) is strong, which the book reads as a gainful deal for you.',
    'लग्नेश (आप) बलवान है — शास्त्र इसे आपके लिए लाभकारी सौदा मानता है।', SALE, null, C),
  make('PRASHNA-BUY-002', all(cat('buysell'), eq('strongIn.11', true)), 'shubh', 2,
    'A strong planet occupies the 11th, which favours selling at a profit.',
    'एकादश में बलवान ग्रह है, जो लाभ पर बिक्री के पक्ष में है।', SALE, null, C),
  make('PRASHNA-BUY-003', all(cat('buysell'), oneOf('lordFromLagnaLord.11', [3, 5, 9, 11])), 'shubh', 2,
    'The lords of the 1st and 11th are in trine or sextile to each other, which suggests the deal goes through easily.',
    'लग्नेश और लाभेश परस्पर त्रिकोण या तृतीय-एकादश स्थिति में हैं, जो सौदे के आसानी से होने का संकेत है।',
    { book: 'PT', page: 170, chapter: 'Raman on Ch. III st.183-185' }, null, C),

  // Vehicle (within property)
  make('PRASHNA-VEH-001', all(cat('property'), oneOf('houseSign.11', QUADRUPED_SIGNS), oneOf('lordHouse.11', KENDRA_TRIKONA)), 'shubh', 1,
    'If the question is about a vehicle: the 11th is a four-footed sign and its lord is in an angle or trine, which favours the purchase.',
    'यदि प्रश्न वाहन का है: एकादश चतुष्पद राशि है और उसका स्वामी केंद्र या त्रिकोण में है, जो ख़रीद के पक्ष में है।', VEHICLE, null, C),
  make('PRASHNA-VEH-002', all(cat('property'), oneOf('lordHouse.10', KENDRA), oneOf('lordHouse.9', KENDRA)), 'shubh', 1,
    'If the question is about a vehicle: the 10th and 9th lords are in angles, which the book reads as the purchase coming soon.',
    'यदि प्रश्न वाहन का है: दशमेश और नवमेश केंद्र में हैं — शास्त्र इसे शीघ्र ख़रीद का संकेत मानता है।', VEHICLE, null, C),
  make('PRASHNA-VEH-003', all(cat('property'), eq('strong.Ve', true)), 'shubh', 1,
    'If the question is about a vehicle: Venus, its significator, is strong.',
    'यदि प्रश्न वाहन का है: वाहन कारक शुक्र बलवान है।', VEHICLE, null, C),
];

/**
 * P4 overlays (PKV): sutras and badhaka. They add reasons only; the Tajaka link still decides.
 * Sutra names are softened: jeeva = clear, roga = obstacles, mrityu = serious obstacles.
 */
const SUTRA_LORDS = { book: 'PKV', page: 150, chapter: 'Sutra panchaka — adhipa sutra' } as const;
const SUTRA_NAK = { book: 'PKV', page: 150, chapter: 'Sutra panchaka — nakshatra sutra' } as const;
const p4: SeedRule[] = [
  make('PRASHNA-SUT-001', eq('sutraLords', 'clear'), 'shubh', 1,
    'The lords of the lagna and of the sign you chose are friends (the "clear" thread), which favours the matter now.',
    'लग्नेश और आपकी चुनी राशि का स्वामी मित्र हैं ("स्पष्ट" सूत्र), जो इस समय कार्य के पक्ष में है।', SUTRA_LORDS, 'sutra-lords'),
  make('PRASHNA-SUT-002', eq('sutraLords', 'obstacles'), 'dosha', 1,
    'The lords of the lagna and of the sign you chose are neutral to each other (the "obstacles" thread): expect some hurdles now.',
    'लग्नेश और आपकी चुनी राशि का स्वामी परस्पर सम हैं ("बाधा" सूत्र): इस समय कुछ रुकावटें संभव हैं।', SUTRA_LORDS, 'sutra-lords'),
  make('PRASHNA-SUT-003', eq('sutraLords', 'serious'), 'dosha', 1,
    'The lords of the lagna and of the sign you chose are unfriendly (the "serious obstacles" thread): the matter may meet strong resistance now.',
    'लग्नेश और आपकी चुनी राशि का स्वामी शत्रु हैं ("गंभीर बाधा" सूत्र): इस समय कार्य को कड़ा विरोध मिल सकता है।', SUTRA_LORDS, 'sutra-lords'),
  make('PRASHNA-SUT-004', eq('sutraNakshatra', 'clear'), 'shubh', 1,
    'Counting from the lagna\'s nakshatra to your birth nakshatra gives the "clear" thread, which favours you now.',
    'लग्न नक्षत्र से आपके जन्म नक्षत्र तक की गिनती "स्पष्ट" सूत्र देती है, जो इस समय आपके पक्ष में है।', SUTRA_NAK, 'sutra-nakshatra'),
  make('PRASHNA-SUT-005', eq('sutraNakshatra', 'obstacles'), 'dosha', 1,
    'Counting from the lagna\'s nakshatra to your birth nakshatra gives the "obstacles" thread: some hurdles now.',
    'लग्न नक्षत्र से आपके जन्म नक्षत्र तक की गिनती "बाधा" सूत्र देती है: इस समय कुछ रुकावटें।', SUTRA_NAK, 'sutra-nakshatra'),
  make('PRASHNA-SUT-006', eq('sutraNakshatra', 'serious'), 'dosha', 1,
    'Counting from the lagna\'s nakshatra to your birth nakshatra gives the "serious obstacles" thread: go carefully for now.',
    'लग्न नक्षत्र से आपके जन्म नक्षत्र तक की गिनती "गंभीर बाधा" सूत्र देती है: अभी सावधानी से चलें।', SUTRA_NAK, 'sutra-nakshatra'),
  make('PRASHNA-BAD-001', eq('badhakaOnLagna', true), 'dosha', 1,
    'The lord of the obstruction (badhaka) house touches the lagna or its lord, which suggests a hidden obstacle or delay not yet in view.',
    'बाधक भाव का स्वामी लग्न या लग्नेश को छूता है, जो किसी छिपी बाधा या देरी का संकेत है जो अभी दिख नहीं रही।',
    { book: 'PKV', page: 270, chapter: 'Badhaka sthana' }),
];

/** P5: water under the plot (PKV p.403-409). Each yoga is rare, so each adds weight 2. */
const WATER: Src = { book: 'PKV', page: 404, chapter: 'Jal prashna' };
const water = (...xs: RulesLogic[]) => all(cat('water'), ...xs);
const p5: SeedRule[] = [
  make('PRASHNA-WAT-001', water(eq('h.Mo', 1), eq('h.Ra', 1), eq('lagnaSignType', 'movable')), 'shubh', 2,
    'The Moon and Rahu sit together in a movable lagna, a classic sign of water below.',
    'चर लग्न में चंद्र और राहु साथ हैं — भूमि में जल का शास्त्रीय संकेत।', WATER, 'water-rahu', C + 1),
  make('PRASHNA-WAT-002', water(eq('h.Su', 10), eq('h.Ju', 4)), 'shubh', 2,
    'The Sun in the 10th with Jupiter in the 4th points to water under the ground.',
    'दशम में सूर्य और चतुर्थ में गुरु भूमि में जल का संकेत देते हैं।', WATER, null, C),
  make('PRASHNA-WAT-003', water(eq('h.Mo', 1), eq('lagnaWatery', true), eq('lagnaLordWatery', true)), 'shubh', 2,
    'The Moon is in a watery lagna whose lord is also in a watery sign, which favours finding water.',
    'चंद्रमा जलीय लग्न में है और लग्नेश भी जलीय राशि में है — जल मिलने के पक्ष में।', WATER, null, C),
  make('PRASHNA-WAT-004', water(eq('h.Ju', 4), eq('h.Ve', 4)), 'shubh', 2,
    'Jupiter and Venus together in the 4th favour good water.',
    'चतुर्थ भाव में गुरु और शुक्र साथ हैं — अच्छे जल के पक्ष में।', { ...WATER, page: 406 }, null, C),
  make('PRASHNA-WAT-005', water(eq('h.Ve', 7), eq('h.Mo', 4)), 'shubh', 2,
    'Venus in the 7th with the Moon in the 4th points to water.',
    'सप्तम में शुक्र और चतुर्थ में चंद्रमा जल का संकेत देते हैं।', { ...WATER, page: 406 }, null, C),
  make('PRASHNA-WAT-006', water(eq('h.Mo', 10), eq('h.Ju', 7)), 'shubh', 2,
    'The Moon in the 10th with Jupiter in the 7th points to water.',
    'दशम में चंद्रमा और सप्तम में गुरु जल का संकेत देते हैं।', { ...WATER, page: 406 }, null, C),
  make('PRASHNA-WAT-007', water(eq('s.Ve', 12), eq('s.Mo', 8)), 'shubh', 2,
    'Venus exalted with the Moon debilitated is one of the book\'s water yogas.',
    'उच्च का शुक्र और नीच का चंद्रमा — शास्त्र का एक जल योग।', WATER, null, C),
  make('PRASHNA-WAT-008', water(eq('h.Ve', 1), eq('h.Sa', 1), eq('lagnaSignType', 'fixed')), 'dosha', 2,
    'Venus and Saturn together in a fixed lagna suggest little or no water here.',
    'स्थिर लग्न में शुक्र और शनि साथ हैं — यहाँ कम या बिल्कुल जल न होने का संकेत।', WATER, null, C),
  make('PRASHNA-WAT-009', water(eq('s.Mo', 2), eq('s.Ra', 8)), 'dosha', 2,
    'The Moon in Taurus with Rahu opposite it suggests little water here.',
    'वृषभ में चंद्रमा और उसके सामने राहु — यहाँ कम जल का संकेत।', WATER, null, C),
  make('PRASHNA-WAT-010', water(eq('h.Ra', 1)), 'dosha', 1,
    'Rahu in the lagna is read as dry or barren ground.',
    'लग्न में राहु को सूखी या बंजर भूमि माना जाता है।', { ...WATER, page: 408 }, 'water-rahu', C),
];

export const PRASHNA_RULE_SEEDS: SeedRule[] = [...general, ...category, ...p2, ...p3, ...p4, ...p5].map((r) => ({
  version: 1,
  ...r,
  module: AppModuleName.PRASHNA,
  status: RuleStatus.APPROVED,
}));
