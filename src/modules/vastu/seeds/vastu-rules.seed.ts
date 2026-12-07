import type { RulesLogic } from 'json-logic-js';
import { AppModuleName } from '../../../common/constants';
import { Rule, RuleConfidence, RuleStatus } from '../../rules/entities/rule.entity';
import { FixtureType as F, RoomType as R, VASTU_BOOK } from '../constants';
import { VASTU_INTERIOR_RULES } from './vastu-interior-rules.seed';

/**
 * Vastu rule library, from "Saral Vastu Shastra" (Hindi, 96 pages) — every
 * rule carries its page. Where the book is silent we keep a widely cited
 * general rule, marked `general` (confidence placeholder) so the expert can
 * review it. Decisions taken with the owner (2026-12-02):
 *  - the book wins where it differs from general practice;
 *  - varna land types are kept as the book gives them;
 *  - stairs turn clockwise; admin office N/E/W good; workers' housing NW;
 *  - very harsh book outcomes ("death of the owner") are softened in the
 *    app text — the book's own words live in the knowledge articles.
 */
export const BOOK = VASTU_BOOK;

type Effect = 'dosha' | 'shubh';
export type SeedRule = Partial<Rule>;
type Src = number | 'general';

const v = (name: string) => ({ var: name });
const has = (value: string, list: string) => ({ in: [value, v(list)] });
const all = (...xs: unknown[]) => ({ and: xs }) as RulesLogic;
const any = (...xs: unknown[]) => ({ or: xs }) as RulesLogic;
const not = (x: unknown) => ({ '!': x }) as RulesLogic;
const eq = (name: string, value: unknown) => ({ '==': [v(name), value] });
const oneOf = (name: string, values: unknown[]) => ({ in: [v(name), values] });

const PRIORITY = { ZONE: 5, CENTRE: 10 } as const;

const make = (
  code: string,
  scope: string,
  condition: RulesLogic,
  conflictKey: string | null,
  effect: Effect,
  severity: number,
  resultEn: string,
  resultHi: string,
  src: Src,
  remedyCodes: string[] = [],
  priority: number = PRIORITY.ZONE,
): SeedRule => ({
  code,
  scope,
  condition,
  conflictKey,
  effect,
  severity,
  priority,
  resultEn,
  resultHi,
  remedyCodes,
  source:
    src === 'general'
      ? { book: 'General Vastu practice', note: 'Not in the book — kept for expert review' }
      : { book: BOOK, page: src },
  confidence: src === 'general' ? RuleConfidence.PLACEHOLDER : RuleConfidence.EXPLICIT,
});

type Args = [
  code: string,
  type: string,
  zones: string[],
  effect: Effect,
  severity: number,
  en: string,
  hi: string,
  src: Src,
  rem?: string[],
];

/** Room / fixture of `type` whose centroid is in one of `zones` (outside the centre). */
const placed =
  (scope: 'room' | 'fixture') =>
  ([code, type, zones, effect, sev, en, hi, src, rem]: Args): SeedRule =>
    make(
      code,
      scope,
      all(eq('type', type), oneOf('zone8', zones), not(v('inBrahmasthan'))),
      'placement',
      effect,
      sev,
      en,
      hi,
      src,
      rem,
    );
const room = (...a: Args) => placed('room')(a);
const fixture = (...a: Args) => placed('fixture')(a);

/** Room / fixture of `type` in the Brahmasthan — overrides the zone rules. */
const centre = (
  scope: 'room' | 'fixture',
  code: string,
  type: string,
  effect: Effect,
  sev: number,
  en: string,
  hi: string,
  src: Src,
  rem: string[] = [],
) =>
  make(
    code,
    scope,
    all(eq('type', type), eq('inBrahmasthan', true)),
    'placement',
    effect,
    sev,
    en,
    hi,
    src,
    rem,
    PRIORITY.CENTRE,
  );

const plot = (
  code: string,
  cond: unknown,
  key: string | null,
  effect: Effect,
  sev: number,
  en: string,
  hi: string,
  src: Src,
  rem: string[] = [],
  priority: number = PRIORITY.ZONE,
) => make(code, 'plot', cond as RulesLogic, key, effect, sev, en, hi, src, rem, priority);

const building = (
  code: string,
  cond: unknown,
  key: string | null,
  effect: Effect,
  sev: number,
  en: string,
  hi: string,
  src: Src,
  rem: string[] = [],
  priority: number = PRIORITY.ZONE,
) => make(code, 'building', cond as RulesLogic, key, effect, sev, en, hi, src, rem, priority);

const COMMERCIAL = ['shop', 'office', 'industrial'];

// ═════════════════════════════════════════════ rooms (ch. 1, 3, 5, 6)

const rooms: SeedRule[] = [
  // ── Kitchen (p.4, 37–39) ──
  room('VASTU-KITCHEN-001', R.KITCHEN, ['SE'], 'shubh', 5,
    'Kitchen in the south-east (Agni kon) — the best place to cook.',
    'आग्नेय कोण में रसोई — उत्तम।', 37),
  room('VASTU-KITCHEN-002', R.KITCHEN, ['NW', 'SW'], 'shubh', 1,
    'Kitchen in the north-west / south-west is acceptable when the stove sits in the south-east corner of the room and the cook faces east.',
    'वायव्य या नैऋत्य के कमरे में रसोई तभी ठीक है जब चूल्हा कमरे के आग्नेय कोने में हो और मुंह पूर्व की ओर।', 37,
    ['REM-KITCHEN-STOVE', 'REM-COOK-FACE-EAST']),
  room('VASTU-KITCHEN-003', R.KITCHEN, ['NE'], 'dosha', 5,
    'Kitchen in the north-east — a major defect; this corner is kept for prayer and water.',
    'ईशान में रसोई — बड़ा दोष; यह कोना पूजा व जल के लिए है।', 4,
    ['REM-KITCHEN-STOVE', 'REM-CORRECT-PLACEMENT', 'REM-PYRAMID-YANTRA', 'REM-CHANGE-USE']),
  room('VASTU-KITCHEN-004', R.KITCHEN, ['N'], 'dosha', 3,
    'Kitchen in the north is not recommended.',
    'उत्तर में रसोई उचित नहीं।', 'general',
    ['REM-KITCHEN-STOVE', 'REM-CORRECT-PLACEMENT']),
  centre('room', 'VASTU-KITCHEN-005', R.KITCHEN, 'dosha', 5,
    'Kitchen in the centre (Brahmasthan) — the centre of the house should stay open.',
    'घर के मध्य (ब्रह्मस्थान) में रसोई — मध्य भाग खुला होना चाहिए।', 8,
    ['REM-BRAHMASTHAN-OPEN', 'REM-CHANGE-USE']),
  make('VASTU-KITCHEN-010', 'room', all(eq('type', R.KITCHEN), has('toilet', 'facingTypes')), 'kitchen-toilet',
    'dosha', 3,
    'Kitchen and toilet face each other — they should never be opposite each other.',
    'रसोई और शौचालय आमने-सामने हैं — ये कभी आमने-सामने नहीं होने चाहिए।', 39,
    ['REM-CHANGE-USE', 'REM-PLANTS']),

  // ── Prayer room (p.34–37) ──
  room('VASTU-POOJA-001', R.POOJA_ROOM, ['NE'], 'shubh', 5,
    'Prayer room in the north-east (Ishan) — ideal.',
    'ईशान में पूजा कक्ष — उत्तम।', 34),
  room('VASTU-POOJA-002', R.POOJA_ROOM, ['E'], 'shubh', 4,
    'Prayer room in the east — ideal.',
    'पूर्व में पूजा कक्ष — उत्तम।', 34),
  room('VASTU-POOJA-003', R.POOJA_ROOM, ['N'], 'shubh', 2,
    'Prayer room in the north is good.',
    'उत्तर में पूजा कक्ष शुभ।', 'general'),
  room('VASTU-POOJA-004', R.POOJA_ROOM, ['S', 'SW', 'W'], 'dosha', 3,
    'Prayer room in the south / south-west / west — the book places it only in the east or north-east.',
    'दक्षिण, नैऋत्य या पश्चिम में पूजा कक्ष — पुस्तक के अनुसार पूर्व या ईशान में ही हो।', 34,
    ['REM-CHANGE-USE', 'REM-MANDIR-NE']),
  centre('room', 'VASTU-POOJA-005', R.POOJA_ROOM, 'shubh', 2,
    'Prayer place at the centre of the house — the open, sacred Brahmasthan.',
    'घर के मध्य ब्रह्मस्थान में पूजा स्थल।', 'general'),

  // ── Toilet & bath (p.38–39) ──
  room('VASTU-TOILET-001', R.TOILET, ['W', 'S'], 'shubh', 3,
    'Toilet in the west or south — as the book advises.',
    'शौचालय पश्चिम या दक्षिण में — उचित।', 39),
  room('VASTU-TOILET-002', R.TOILET, ['NE'], 'dosha', 5,
    'Toilet in the north-east — never build it here.',
    'ईशान में शौचालय — भूल कर भी न बनाएं।', 39,
    ['REM-TOILET-UPKEEP', 'REM-NE-LIGHT', 'REM-PYRAMID-YANTRA', 'REM-ARCHITECT']),
  room('VASTU-TOILET-003', R.TOILET, ['E'], 'dosha', 4,
    'Toilet in the east — never build it here.',
    'पूर्व में शौचालय — भूल कर भी न बनाएं।', 39,
    ['REM-TOILET-UPKEEP', 'REM-NE-LIGHT', 'REM-ARCHITECT']),
  centre('room', 'VASTU-TOILET-004', R.TOILET, 'dosha', 5,
    'Toilet in the centre (Brahmasthan) — the centre should stay open.',
    'ब्रह्मस्थान में शौचालय — मध्य भाग खुला होना चाहिए।', 8,
    ['REM-TOILET-UPKEEP', 'REM-ARCHITECT']),
  room('VASTU-BATH-001', R.BATHROOM, ['E', 'N'], 'shubh', 2,
    'Bathroom in the east / north — morning light and an east window, as the book prefers for bathing.',
    'पूर्व/उत्तर में स्नानागार — पूर्व की खिड़की व पूर्व मुख स्नान उत्तम।', 39),
  room('VASTU-BATH-002', R.BATHROOM, ['NE'], 'dosha', 2,
    'Bathroom in the north-east corner — keep this corner light and clean.',
    'ईशान कोने में स्नानागार — यह कोना हल्का व स्वच्छ रहे।', 'general',
    ['REM-TOILET-UPKEEP', 'REM-NE-LIGHT']),

  // ── Living / bedrooms / study / dining ──
  room('VASTU-LIVING-001', R.LIVING_ROOM, ['S'], 'shubh', 3,
    'Drawing / living room in the south — as the book advises.',
    'बैठक (ड्रॉइंग रूम) दक्षिण दिशा में — उचित।', 38),
  room('VASTU-MBED-001', R.MASTER_BEDROOM, ['SW'], 'shubh', 4,
    "Master bedroom in the south-west — the head of the family lives in the south-west room.",
    'गृहस्वामी का शयन कक्ष नैऋत्य में — उत्तम।', 68),
  room('VASTU-MBED-002', R.MASTER_BEDROOM, ['S', 'W'], 'shubh', 2,
    'Master bedroom in the south or west is good.',
    'दक्षिण या पश्चिम में मुख्य शयन कक्ष शुभ।', 'general'),
  room('VASTU-MBED-003', R.MASTER_BEDROOM, ['NE'], 'dosha', 4,
    'Master bedroom in the north-east — this corner should stay light and open.',
    'ईशान में मुख्य शयन कक्ष — यह कोना हल्का व खुला रहे।', 'general',
    ['REM-SLEEP-DIRECTION', 'REM-NE-LIGHT', 'REM-CHANGE-USE']),
  room('VASTU-MBED-004', R.MASTER_BEDROOM, ['SE'], 'dosha', 3,
    'Master bedroom in the south-east (fire corner) is not recommended.',
    'आग्नेय में मुख्य शयन कक्ष उचित नहीं।', 'general',
    ['REM-SLEEP-DIRECTION', 'REM-PLANET-COLOUR']),
  room('VASTU-BED-001', R.BEDROOM, ['W', 'NW', 'S'], 'shubh', 2,
    'Bedroom in the west, north-west or south is suitable.',
    'पश्चिम, वायव्य या दक्षिण में शयन कक्ष उचित।', 'general'),
  room('VASTU-BED-002', R.BEDROOM, ['SE'], 'dosha', 2,
    'Bedroom in the south-east is not recommended.',
    'आग्नेय में शयन कक्ष उचित नहीं।', 'general', ['REM-SLEEP-DIRECTION']),
  room('VASTU-BED-003', R.CHILDREN_BEDROOM, ['W', 'NW', 'E'], 'shubh', 2,
    "Children's bedroom in the west, north-west or east is suitable.",
    'बच्चों का कमरा पश्चिम, वायव्य या पूर्व में उचित।', 'general'),
  room('VASTU-GUEST-001', R.GUEST_ROOM, ['NW'], 'shubh', 2,
    'Guest room in the north-west is ideal.',
    'अतिथि कक्ष वायव्य में उत्तम।', 'general'),
  room('VASTU-STUDY-001', R.STUDY, ['E', 'N', 'NE'], 'shubh', 3,
    'Study in the east, north or north-east supports focus.',
    'अध्ययन कक्ष पूर्व, उत्तर या ईशान में उत्तम।', 'general'),
  room('VASTU-DINING-001', R.DINING, ['W'], 'shubh', 2,
    'Dining area in the west is suitable.',
    'भोजन कक्ष पश्चिम में उचित।', 'general'),

  // ── Staircase (p.40–44, 68) ──
  room('VASTU-STAIR-001', R.STAIRCASE, ['SW'], 'shubh', 3,
    'Staircase in the south-west — the book\'s first choice.',
    'सीढ़ियां नैऋत्य में — उत्तम।', 41),
  room('VASTU-STAIR-002', R.STAIRCASE, ['S', 'W'], 'shubh', 2,
    'Staircase in the south or west is good.',
    'सीढ़ियां दक्षिण या पश्चिम में शुभ।', 40),
  room('VASTU-STAIR-003', R.STAIRCASE, ['N', 'SE', 'NW'], 'shubh', 1,
    'Staircase in the north / south-east / north-west is allowed by the book.',
    'उत्तर, आग्नेय या वायव्य में सीढ़ियां बन सकती हैं।', 68),
  room('VASTU-STAIR-004', R.STAIRCASE, ['NE'], 'dosha', 5,
    'Staircase in the north-east — never build stairs here.',
    'सीढ़ियां ईशान में कभी न बनाएं।', 42,
    ['REM-NE-LIGHT', 'REM-PYRAMID-YANTRA', 'REM-ARCHITECT']),
  centre('room', 'VASTU-STAIR-005', R.STAIRCASE, 'dosha', 5,
    'Staircase in the centre (Brahmasthan) — the centre should stay open.',
    'ब्रह्मस्थान में सीढ़ियां — मध्य भाग खुला होना चाहिए।', 8,
    ['REM-BRAHMASTHAN-OPEN', 'REM-ARCHITECT']),

  // ── Store / heavy things (p.4, 35, 57, 74) ──
  room('VASTU-STORE-001', R.STORE_ROOM, ['SW'], 'shubh', 3,
    'Store / heavy and unused things in the south-west — goods kept here move fast.',
    'भारी व अनुपयोगी सामान / गोदाम नैऋत्य में — उत्तम।', 74),
  room('VASTU-STORE-002', R.STORE_ROOM, ['S', 'W', 'NW'], 'shubh', 2,
    'Store in the south, west or north-west is good.',
    'गोदाम दक्षिण, पश्चिम या वायव्य में शुभ।', 75),
  room('VASTU-STORE-003', R.STORE_ROOM, ['NE'], 'dosha', 4,
    'Heavy storage in the north-east — keep this corner light and open.',
    'ईशान में भारी सामान — यह कोना हल्का व खुला रहे।', 68,
    ['REM-NE-LIGHT', 'REM-CHANGE-USE']),

  // ── Open areas (p.5, 8) ──
  centre('room', 'VASTU-OPEN-001', R.OPEN_AREA, 'shubh', 3,
    'Open courtyard at the centre (Brahmasthan) — light and air reach the whole house.',
    'घर का केंद्रीय भाग खुला (आंगन / ब्रह्मस्थान) — उत्तम।', 8),
  room('VASTU-OPEN-002', R.OPEN_AREA, ['N', 'NE', 'E'], 'shubh', 2,
    'Open space on the north / east — lets in morning sun and fresh air.',
    'उत्तर-पूर्व में खुला स्थान — प्रातःकालीन सूर्य व वायु के लिए उत्तम।', 5),
  room('VASTU-BALC-001', R.BALCONY, ['N', 'E', 'NE'], 'shubh', 1,
    'Veranda / balcony on the north or east.',
    'उत्तर या पूर्व में बरामदा — शुभ।', 42),

  // ── Shop inside a house plot (p.64–65) ──
  room('VASTU-SHOP-001', R.SHOP, ['SE', 'SW', 'NW'], 'shubh', 2,
    'Shop in the south-east / south-west / north-west of your plot — fine to run yourself or rent out.',
    'आग्नेय, नैऋत्य या वायव्य में दुकान — स्वयं चलाएं या किराये पर दें।', 65),
  room('VASTU-SHOP-002', R.SHOP, ['NE'], 'dosha', 5,
    'Shop in the north-east of the house — not allowed (only if entered from inside the house and run by you).',
    'मकान के ईशान में दुकान बनाना मना है (केवल घर के अंदर से रास्ता हो और स्वयं चलाएं)।', 65,
    ['REM-CHANGE-USE']),

  // ── Shops, offices, industry (p.62–79) ──
  room('VASTU-CABIN-001', R.OWNER_CABIN, ['SW'], 'shubh', 3,
    "Owner's cabin in the south-west — the owner sits here facing east or north.",
    'मालिक का कक्ष नैऋत्य में — पूर्व या उत्तर मुख बैठें।', 68),
  room('VASTU-CABIN-002', R.OWNER_CABIN, ['NW'], 'dosha', 3,
    "Owner's seat in the north-west — never sit here to do business.",
    'वायव्य कोण में कभी न बैठें।', 62, ['REM-CORRECT-PLACEMENT']),
  room('VASTU-CASH-001', R.CASH_ROOM, ['N'], 'shubh', 4,
    'Safe / cash in the north — the direction of Kubera, keeper of wealth.',
    'तिजोरी व नकदी उत्तर में — कुबेर की दिशा।', 75),
  room('VASTU-CASH-002', R.CASH_ROOM, ['NE', 'SE'], 'dosha', 2,
    'Cash room in the north-east / south-east — the book keeps valuables in the north.',
    'नकदी ईशान/आग्नेय में — पुस्तक के अनुसार उत्तर में रखें।', 75, ['REM-KUBER-YANTRA']),
  room('VASTU-MACH-001', R.MACHINERY, ['SW', 'S', 'W'], 'shubh', 3,
    'Heavy machinery in the south-west / south / west.',
    'भारी मशीनरी नैऋत्य, दक्षिण या पश्चिम में — उपयुक्त।', 73),
  room('VASTU-MACH-002', R.MACHINERY, ['NE'], 'dosha', 4,
    'Heavy machinery in the north-east — unsuitable (floor-level machines may be sunk in the north/east).',
    'ईशान में भारी मशीनरी — अनुपयुक्त।', 73, ['REM-ELECTRICAL-PLACEMENT', 'REM-NE-LIGHT']),
  centre('room', 'VASTU-MACH-003', R.MACHINERY, 'dosha', 4,
    'Heavy machinery in the centre — unsuitable.',
    'मध्य में मशीनरी — अनुपयुक्त।', 73, ['REM-BRAHMASTHAN-OPEN']),
  room('VASTU-BOIL-001', R.BOILER, ['SE'], 'shubh', 4,
    'Boiler / furnace / power source in the south-east (Agni kon).',
    'बॉयलर, भट्ठी, ऊर्जा स्रोत आग्नेय में — श्रेष्ठ।', 76),
  room('VASTU-BOIL-002', R.BOILER, ['NE'], 'dosha', 5,
    'Boiler / furnace in the north-east — fire and water clash here.',
    'ईशान में बॉयलर/भट्ठी — अनुपयुक्त; यहां जल व अग्नि का बैर है।', 76,
    ['REM-ELECTRICAL-PLACEMENT', 'REM-CHANGE-USE']),
  room('VASTU-BOIL-003', R.BOILER, ['SW'], 'dosha', 3,
    'Boiler / furnace in the south-west — unsuitable.',
    'नैऋत्य में बॉयलर — अनुपयुक्त।', 73, ['REM-ELECTRICAL-PLACEMENT']),
  centre('room', 'VASTU-BOIL-004', R.BOILER, 'dosha', 4,
    'Boiler / furnace in the centre — unsuitable.',
    'मध्य में बॉयलर — अनुपयुक्त।', 73, ['REM-ELECTRICAL-PLACEMENT']),
  room('VASTU-LABOUR-001', R.LABOUR_QUARTERS, ['NW'], 'shubh', 3,
    "Workers' / servants' quarters in the north-west.",
    'मजदूरों/नौकरों का निवास वायव्य में — उचित।', 78),
  room('VASTU-LABOUR-002', R.LABOUR_QUARTERS, ['SE'], 'shubh', 2,
    "Servants' quarters in the south-east are also allowed.",
    'नौकरों का निवास आग्नेय में भी ठीक।', 78),
  room('VASTU-LABOUR-003', R.LABOUR_QUARTERS, ['NE', 'N', 'E', 'SW', 'S'], 'dosha', 3,
    "Workers' housing here (especially attached to the north/east walls) — the book says they will not stay loyal.",
    'उत्तर-पूर्व की दीवार से लगे या इस दिशा में मजदूर आवास — अनुपयुक्त।', 76),
  room('VASTU-SECURITY-001', R.SECURITY_ROOM, ['NW'], 'shubh', 3,
    "Watchman's room in the north-west — the book says theft will not happen.",
    'चौकीदार का कमरा वायव्य में — चोरी नहीं होगी।', 76),
  room('VASTU-RAW-001', R.RAW_MATERIAL, ['N', 'W', 'E'], 'shubh', 2,
    'Raw material stored in the north / west / east.',
    'कच्चा माल उत्तर, पश्चिम या पूर्व में — उपयुक्त।', 74),
  room('VASTU-RAW-002', R.RAW_MATERIAL, ['NE'], 'dosha', 3,
    'Raw material in the north-east — unsuitable.',
    'कच्चा माल ईशान में — अनुपयुक्त।', 74, ['REM-NE-LIGHT']),
  centre('room', 'VASTU-RAW-003', R.RAW_MATERIAL, 'dosha', 3,
    'Raw material in the centre — unsuitable.', 'कच्चा माल मध्य में — अनुपयुक्त।', 74),
  room('VASTU-FIN-001', R.FINISHED_GOODS, ['NW', 'N', 'E', 'W', 'S', 'SE'], 'shubh', 2,
    'Finished goods kept here sell well.', 'तैयार माल यहां रखना श्रेष्ठ।', 74),
  room('VASTU-FIN-002', R.FINISHED_GOODS, ['NE', 'SW'], 'dosha', 3,
    'Finished goods in the north-east / south-west — unsuitable.',
    'तैयार माल ईशान/नैऋत्य में — अनुपयुक्त।', 74),
  centre('room', 'VASTU-FIN-003', R.FINISHED_GOODS, 'dosha', 3,
    'Finished goods in the centre — unsuitable.', 'तैयार माल मध्य में — अनुपयुक्त।', 74),
  room('VASTU-ADMIN-001', R.ADMIN_OFFICE, ['N', 'W', 'E'], 'shubh', 2,
    'Administrative office in the north / west / east.',
    'प्रशासनिक कार्यालय उत्तर, पश्चिम या पूर्व में — उपयुक्त।', 74),
  room('VASTU-ADMIN-002', R.ADMIN_OFFICE, ['NE'], 'dosha', 3,
    'Administrative office in the north-east corner — unsuitable.',
    'प्रशासनिक कार्यालय ईशान कोने में — अनुपयुक्त।', 74),
  centre('room', 'VASTU-ADMIN-003', R.ADMIN_OFFICE, 'dosha', 3,
    'Administrative office in the centre — unsuitable.', 'प्रशासनिक कार्यालय मध्य में — अनुपयुक्त।', 74),
];

// ═════════════════════════════════════════════ fixtures (p.4, 26–27, 75–77)

const WATER: [string, string][] = [
  ['UGTANK', F.UNDERGROUND_WATER_TANK],
  ['BORE', F.BOREWELL],
];
const fixtures: SeedRule[] = [
  ...WATER.flatMap(([k, t]) => [
    fixture(`VASTU-${k}-001`, t, ['NE'], 'shubh', 5,
      'Water source in the north-east — always auspicious; the family thrives.',
      'जल स्रोत ईशान्य कोण में — सदैव शुभ, परिवार पुष्ट होता है।', 26),
    fixture(`VASTU-${k}-002`, t, ['E'], 'shubh', 3,
      'Water source in the east — brings prosperity.',
      'जल स्रोत पूर्व में — ऐश्वर्य वृद्धि।', 26),
    fixture(`VASTU-${k}-003`, t, ['N'], 'shubh', 3,
      'Water source in the north — peace and happiness.',
      'जल स्रोत उत्तर में — सुख-शांति।', 26),
    fixture(`VASTU-${k}-004`, t, ['W'], 'shubh', 2,
      'Water source in the west — happiness and wealth grow.',
      'जल स्रोत पश्चिम में — सुख-संपत्ति में वृद्धि।', 26),
    fixture(`VASTU-${k}-005`, t, ['SW'], 'dosha', 5,
      'Water source in the south-west — a severe defect (the book links it to grave harm to the family).',
      'नैऋत्य में जल स्रोत — गंभीर दोष।', 26,
      ['REM-BORE-OUTLET', 'REM-HEAVY-STONES', 'REM-ARCHITECT']),
    fixture(`VASTU-${k}-006`, t, ['S'], 'dosha', 4,
      "Water source in the south — a serious defect (the book warns of harm to the owner's wife).",
      'दक्षिण में जल स्रोत — गंभीर दोष (गृहिणी को कष्ट)।', 26, ['REM-BORE-OUTLET', 'REM-ARCHITECT']),
    fixture(`VASTU-${k}-007`, t, ['NW'], 'dosha', 3,
      'Water source in the north-west — brings discord at home.',
      'वायव्य में जल स्रोत — घर में कलह।', 27, ['REM-BORE-OUTLET']),
    fixture(`VASTU-${k}-008`, t, ['SE'], 'dosha', 3,
      'Water source in the south-east (fire corner) — unfavourable.',
      'आग्नेय में जल स्रोत — अशुभ।', 27, ['REM-BORE-OUTLET']),
    centre('fixture', `VASTU-${k}-009`, t, 'dosha', 4,
      'Water source in the middle of the house — heavy loss of money.',
      'घर के बीचों-बीच जल स्रोत — भारी धन हानि।', 26, ['REM-BORE-OUTLET', 'REM-ARCHITECT']),
  ]),
  fixture('VASTU-OHTANK-001', F.OVERHEAD_WATER_TANK, ['SW', 'W'], 'shubh', 3,
    'Overhead tank in the south-west / west — heavy loads belong here.',
    'छत की टंकी नैऋत्य/पश्चिम में — भारी वस्तुएं यहीं हों।', 4),
  fixture('VASTU-OHTANK-002', F.OVERHEAD_WATER_TANK, ['NE'], 'dosha', 4,
    'Overhead tank in the north-east — do not load this corner.',
    'ईशान में छत की टंकी — इस कोने पर भार न डालें।', 36, ['REM-NE-LIGHT', 'REM-ARCHITECT']),
  fixture('VASTU-SEPTIC-001', F.SEPTIC_TANK, ['NW'], 'shubh', 2,
    'Septic tank in the north-west is suitable.', 'सेप्टिक टैंक वायव्य में उचित।', 'general'),
  fixture('VASTU-SEPTIC-002', F.SEPTIC_TANK, ['NE', 'SW'], 'dosha', 5,
    'Septic tank in the north-east or south-west — a major defect.',
    'सेप्टिक टैंक ईशान या नैऋत्य में — बड़ा दोष।', 'general', ['REM-ARCHITECT']),
  centre('fixture', 'VASTU-SEPTIC-003', F.SEPTIC_TANK, 'dosha', 5,
    'Septic tank in the Brahmasthan — a major defect.', 'ब्रह्मस्थान में सेप्टिक टैंक — बड़ा दोष।', 8,
    ['REM-ARCHITECT']),
  fixture('VASTU-GEN-001', F.GENERATOR, ['SE'], 'shubh', 3,
    'Generator / transformer in the south-east (Agni kon).',
    'जनरेटर, ट्रांसफॉर्मर अग्नि कोण में — उचित।', 76),
  fixture('VASTU-GEN-002', F.GENERATOR, ['NE'], 'dosha', 4,
    'Generator in the north-east — the book records constant power failures from this.',
    'ईशान में जनरेटर — ऊर्जा समस्याएं।', 76, ['REM-ELECTRICAL-PLACEMENT']),
  fixture('VASTU-METER-001', F.ELECTRICAL_METER, ['SE'], 'shubh', 2,
    'Electric meter / supply in the south-east.', 'विद्युत सप्लाई आग्नेय में — उचित।', 76),
  fixture('VASTU-METER-002', F.ELECTRICAL_METER, ['NE'], 'dosha', 2,
    'Electric meter in the north-east.', 'विद्युत मीटर ईशान में — अनुचित।', 76,
    ['REM-ELECTRICAL-PLACEMENT']),
  fixture('VASTU-CHIM-001', F.CHIMNEY, ['SE'], 'shubh', 2,
    'Chimney / furnace in the south-east.', 'चिमनी/भट्ठी आग्नेय में — उचित।', 76),
  fixture('VASTU-CHIM-002', F.CHIMNEY, ['NE'], 'dosha', 4,
    'Chimney / furnace in the north-east — never here.', 'चिमनी या भट्ठी ईशान कोण में नहीं होनी चाहिए।', 75,
    ['REM-ELECTRICAL-PLACEMENT']),
];

// ═════════════════════════════════════════════ main entrance (p.28–29)

/**
 * Padas run clockwise per side (E: NE→SE, S: SE→SW, W: SW→NW, N: NW→NE), so
 * 1–2 and 7–8 are the corner ends and 3–6 the middle of each side.
 */
const door = (code: string, padas: string[], effect: Effect, sev: number, en: string, hi: string, rem: string[] = []) =>
  make(code, 'entrance', { in: [v('pada'), padas] } as RulesLogic, 'entrance-pada', effect, sev, en, hi, 28, rem);
const BAD_DOOR = ['REM-WIND-CHIME', 'REM-MIRROR', 'REM-PLANTS', 'REM-ENTRANCE-THRESHOLD'];

const entrance: SeedRule[] = [
  door('VASTU-ENTRY-001', ['E1', 'E2'], 'shubh', 4,
    'Main door in the east-north-east — brings children and fame.',
    'पूर्व-ईशान द्वार — संतान वृद्धि करता है, कीर्ति को चार चांद लगाता है।'),
  door('VASTU-ENTRY-002', ['E3', 'E4', 'E5', 'E6'], 'shubh', 4,
    'Main door in the east — auspicious.', 'पूर्व का द्वार — शुभदायक।'),
  door('VASTU-ENTRY-003', ['E7', 'E8'], 'dosha', 4,
    'Main door in the east-south-east — the book links it to theft, fire and illness.',
    'पूर्व-आग्नेय द्वार — चोरी, आग व बीमारी का कारण।', BAD_DOOR),
  door('VASTU-ENTRY-004', ['S1', 'S2'], 'shubh', 2,
    'Main door in the south-south-east — good for the women of the house.',
    'दक्षिण-आग्नेय द्वार — घर की स्त्रियों के लिए अच्छा।'),
  door('VASTU-ENTRY-005', ['S3', 'S4', 'S5', 'S6'], 'shubh', 2,
    'Main door in the south — the book calls it good for a family man.',
    'दक्षिण द्वार — गृहस्थ के लिए शुभकर।'),
  door('VASTU-ENTRY-006', ['S7', 'S8'], 'dosha', 4,
    'Main door in the south-south-west — brings ill health to the women of the house.',
    'दक्षिण-नैऋत्य द्वार — घर की स्त्रियों को बीमार करता है।', BAD_DOOR),
  door('VASTU-ENTRY-007', ['W1', 'W2'], 'dosha', 4,
    'Main door in the west-south-west — harmful for the men of the house.',
    'पश्चिम-नैऋत्य द्वार — पुरुषों के लिए हानिकारक।', BAD_DOOR),
  door('VASTU-ENTRY-008', ['W3', 'W4', 'W5', 'W6'], 'shubh', 3,
    'Main door in the west — brings well-being.', 'पश्चिम द्वार — क्षेमदायक।'),
  door('VASTU-ENTRY-009', ['W7', 'W8'], 'shubh', 3,
    'Main door in the west-north-west — very auspicious.', 'पश्चिम-वायव्य द्वार — अनेक शुभ देता है।'),
  door('VASTU-ENTRY-010', ['N1', 'N2'], 'dosha', 3,
    'Main door in the north-north-west — makes the residents restless and impatient.',
    'उत्तर-वायव्य द्वार — चंचल और अधीर बनाता है।', BAD_DOOR),
  door('VASTU-ENTRY-011', ['N3', 'N4', 'N5', 'N6'], 'shubh', 3,
    'Main door in the north — brings progress.', 'उत्तर द्वार — प्रगतिकारक।'),
  door('VASTU-ENTRY-012', ['N7', 'N8'], 'shubh', 4,
    'Main door in the north-north-east — divine grace and good fortune.',
    'उत्तर-ईशान द्वार — देव कृपा और सौभाग्य।'),
];

// ═════════════════════════════════════════════ plot (ch. 1, 2, 6)

const shape = (code: string, shapes: string[], effect: Effect, sev: number, en: string, hi: string, src: Src, rem: string[] = []) =>
  plot(code, oneOf('shape', shapes), 'plot-shape', effect, sev, en, hi, src, rem);
const SHAPE_REM = ['REM-FLOODLIGHT', 'REM-HEAVY-STONES', 'REM-PYRAMID-YANTRA', 'REM-ARCHITECT'];

const hi = (...d: string[]) => d.map((x) => has(x, 'highSides'));
const lo = (...d: string[]) => d.map((x) => has(x, 'lowSides'));
/** Slope types (वीथि / वास्तु / पृष्ठ): the more corners a type names, the more specific it is. */
const slope = (code: string, high: string[], low: string[], effect: Effect, sev: number, en: string, hiText: string, src: number, rem: string[] = []) =>
  plot(code, all(...hi(...high), ...lo(...low)), 'plot-slope', effect, sev, en, hiText, src,
    effect === 'dosha' ? [...rem, 'REM-HEAVY-STONES', 'REM-ARCHITECT'] : rem,
    PRIORITY.ZONE + high.length + low.length);

const plotRules: SeedRule[] = [
  // ── Shape (p.14–15) ──
  shape('VASTU-PLOT-001', ['square'], 'shubh', 4,
    'Square plot — auspicious, brings wealth and nourishment.', 'चमचौरस भूखंड — शुभ, धनदायक एवं पुष्टिवर्धक।', 14),
  shape('VASTU-PLOT-002', ['rectangle'], 'shubh', 3,
    'Rectangular plot with right angles — brings wealth.', 'समकोण आयताकार भूखंड — धनदायक, शुभ।', 14),
  shape('VASTU-PLOT-003', ['circle'], 'shubh', 2, 'Circular plot — auspicious.', 'वर्तुल भूखंड — शुभ।', 14),
  shape('VASTU-PLOT-004', ['hexagon'], 'shubh', 3,
    'Hexagonal plot — wards off misfortune.', 'षट्कोण भूखंड — अरिष्टनाशक एवं शुभ।', 14),
  shape('VASTU-PLOT-005', ['oval'], 'shubh', 1,
    'Long oval plot — the book calls it good for religious buildings.', 'लंबोतरा भूखंड — धार्मिक कार्यों के लिए शुभ।', 14),
  shape('VASTU-PLOT-006', ['gaumukhi'], 'shubh', 3,
    'Narrow at the front, wide at the back (Kaakmukhi) — residents are happy and prosperous.',
    'काकमुखी भूखंड (आगे संकरा, पीछे चौड़ा) — सुखी व संपन्न।', 15),
  shape('VASTU-PLOT-010', ['octagon'], 'dosha', 3,
    'Many-cornered (octagonal) plot — brings troubles.', 'अष्टकोणात्मक भूखंड — मुसीबतदायक।', 14, SHAPE_REM),
  shape('VASTU-PLOT-011', ['triangle'], 'dosha', 5,
    'Triangular plot — inauspicious; scatters the owner\'s affairs.', 'त्रिकोणात्मक भूखंड — अशुभ, गृहस्वामी को तीन-तेरह करता है।', 14, SHAPE_REM),
  shape('VASTU-PLOT-012', ['chariot', 'double_chariot'], 'dosha', 4,
    'Chariot-shaped plot — keeps the owner running about, no lasting comfort.',
    'रथ के आकार का भूखंड — गृहस्वामी को आगे-पीछे दौड़ाता है, स्थायी सुख नहीं।', 14, SHAPE_REM),
  shape('VASTU-PLOT-013', ['t_shape'], 'dosha', 3, 'T-shaped plot — causes hardship.', 'टी-शेप भूखंड — कष्टकारक।', 14, SHAPE_REM),
  shape('VASTU-PLOT-014', ['stepped', 'irregular'], 'dosha', 2,
    'Irregular / stepped plot — gives mixed results.', 'कोणात्मक (अनियमित) भूखंड — मिश्रित फलदायक।', 14, SHAPE_REM),
  shape('VASTU-PLOT-015', ['shermukhi'], 'dosha', 4,
    'Wide at the front, narrow at the back (Chhajmukhi) — drains happiness and wealth.',
    'छाजमुखी भूखंड — घर की सुख-संपत्ति को नष्ट करने वाला।', 14, SHAPE_REM),
  shape('VASTU-PLOT-016', ['hand_fan'], 'dosha', 4, 'Hand-fan shaped plot — brings poverty.', 'हाथ-पंखानुमा भूखंड — गरीब बनाने वाला।', 15, SHAPE_REM),
  shape('VASTU-PLOT-017', ['bow'], 'dosha', 4, 'Bow-shaped plot — increases enemies.', 'धनुषाकृति भूखंड — शत्रु बढ़ाने वाला।', 15, SHAPE_REM),
  shape('VASTU-PLOT-018', ['semicircle'], 'dosha', 4,
    'Semicircular plot — keeps things half-finished.', 'अर्ध वर्तुल भूखंड — आधी-अधूरी हालत में रखने वाला।', 15, SHAPE_REM),
  shape('VASTU-PLOT-019', ['drum', 'tabla'], 'dosha', 3,
    'Drum / tabla shaped plot — keeps the owner empty-handed.', 'मृदंग/तबले के आकार का भूखंड — खाली रखने वाला।', 15, SHAPE_REM),
  plot('VASTU-PLOT-020', all(oneOf('shape', ['square', 'rectangle']), { '>=': [v('tiltDeg'), 10] }), null, 'shubh', 1,
    'Plot turned off the compass but with all four corners at 90° — still auspicious.',
    'टेढ़ा भूखंड, पर चारों कोण 90° — शुभ फलदायक।', 16),

  // ── Corners (p.15–16) ──
  plot('VASTU-CORNER-001', has('NE', 'extendedCorners'), 'corner-NE', 'shubh', 4,
    'North-east corner extended — auspicious.', 'ईशान्य कोण में बढ़ा हुआ भूखंड — शुभ।', 15),
  plot('VASTU-CORNER-002', has('NE', 'cutCorners'), 'corner-NE', 'dosha', 5,
    'North-east corner cut — inauspicious, a major defect.', 'ईशान्य कोण में घटा हुआ भूखंड — अशुभ।', 15,
    ['REM-FLOODLIGHT', 'REM-MIRROR', 'REM-PYRAMID-YANTRA', 'REM-ARCHITECT']),
  plot('VASTU-CORNER-003', has('SW', 'extendedCorners'), 'corner-SW', 'dosha', 4,
    'South-west corner extended — inauspicious.', 'नैऋत्य कोण में बढ़ा हुआ भूखंड — अशुभ।', 16, ['REM-HEAVY-STONES', 'REM-ARCHITECT']),
  plot('VASTU-CORNER-004', has('SW', 'cutCorners'), 'corner-SW', 'dosha', 4,
    'South-west corner cut — inauspicious.', 'नैऋत्य कोण में घटा हुआ भूखंड — अशुभ।', 16, ['REM-HEAVY-STONES', 'REM-FLOODLIGHT', 'REM-ARCHITECT']),
  plot('VASTU-CORNER-005', has('SE', 'extendedCorners'), 'corner-SE-NW', 'dosha', 3,
    'South-east corner extended — inauspicious.', 'आग्नेय कोण में बढ़ा हुआ भूखंड — अशुभ।', 15, ['REM-NE-BALANCE-WALL', 'REM-ARCHITECT']),
  plot('VASTU-CORNER-006', has('NW', 'extendedCorners'), 'corner-SE-NW', 'dosha', 3,
    'North-west corner extended — inauspicious.', 'वायव्य कोण में बढ़ा हुआ भूखंड — अशुभ।', 15, ['REM-NE-BALANCE-WALL', 'REM-ARCHITECT']),
  plot('VASTU-CORNER-007', all(has('SE', 'extendedCorners'), has('NW', 'extendedCorners')), 'corner-SE-NW', 'dosha', 4,
    'Both south-east and north-west corners extended — inauspicious.',
    'आग्नेय व वायव्य दोनों कोण बढ़े हुए — अशुभ।', 16, ['REM-ARCHITECT'], PRIORITY.ZONE + 2),
  plot('VASTU-CORNER-008', all(has('SE', 'cutCorners'), has('NW', 'cutCorners')), 'corner-SE-NW', 'shubh', 2,
    'Both south-east and north-west corners cut — the book counts this as auspicious.',
    'आग्नेय व वायव्य दोनों कोण घटे हुए — शुभ।', 16, [], PRIORITY.ZONE + 2),

  // ── Slope and height of the land (p.17–25) ──
  slope('VASTU-SLOPE-001', ['W'], ['E'], 'shubh', 3, 'Govithi land (high west, low east) — children prosper.', 'गोवीथी भूमि — पुत्र-संतान की वृद्धि।', 18),
  slope('VASTU-SLOPE-002', ['E'], ['W'], 'dosha', 4, 'Jalavithi land (high east, low west) — harmful to children.', 'जलवीथी भूमि — संतान के लिए हानिकारक।', 18),
  slope('VASTU-SLOPE-003', ['N'], ['S'], 'dosha', 4, 'Yamavithi land (high north, low south) — harms health.', 'यमवीथी भूमि — आरोग्य नाश करती है।', 18),
  slope('VASTU-SLOPE-004', ['S'], ['N'], 'shubh', 3, 'Ganavithi land (high south, low north) — good health.', 'गणवीथी भूमि — आरोग्य लाभ देती है।', 19),
  slope('VASTU-SLOPE-005', ['NE'], ['SW'], 'dosha', 5, 'Bhootvithi land (high north-east, low south-west) — great hardship.', 'भूतवीथी भूमि — महान कष्टदायक।', 19),
  slope('VASTU-SLOPE-006', ['SE'], ['NW'], 'shubh', 2, 'Nagvithi land (high south-east, low north-west) — gives wealth.', 'नागवीथी भूमि — धन देती है।', 19),
  slope('VASTU-SLOPE-007', ['NW'], ['SE'], 'dosha', 3, 'Vaishvanarvithi land (high north-west, low south-east) — loss of wealth.', 'वैश्वानरवीथी भूमि — धन नाश करती है।', 19),
  slope('VASTU-SLOPE-008', ['SW'], ['NE'], 'shubh', 5, 'Dhanvithi land (high south-west, low north-east) — abundant prosperity.', 'धनवीथी भूमि — खूब लक्ष्मी देती है।', 19),
  slope('VASTU-SLOPE-009', ['E', 'SE'], ['W', 'NW'], 'shubh', 2, 'Pitamah vastu — the book says it brings happiness.', 'पितामह वास्तु — सुख देने वाली भूमि।', 20),
  slope('VASTU-SLOPE-010', ['SE', 'S'], ['NW', 'N'], 'shubh', 3, 'Supath vastu — fit for every kind of work.', 'सुपथ वास्तु — सर्वकर्म योग्य।', 20),
  slope('VASTU-SLOPE-011', ['SW', 'S'], ['N', 'NE'], 'shubh', 4, 'Dirghayu vastu — excellent, helps the family line grow.', 'दीर्घायु वास्तु — बहुत उत्तम, वंशवृद्धि में सहायक।', 20),
  slope('VASTU-SLOPE-012', ['SW', 'W'], ['NE', 'E'], 'shubh', 4, 'Punyak vastu — auspicious.', 'पुण्यक वास्तु — शुभ फलदायी।', 20),
  slope('VASTU-SLOPE-013', ['NW', 'N'], ['E', 'SE'], 'dosha', 3, 'Apath vastu — causes illness.', 'अपथ वास्तु — रोग होता है।', 21),
  slope('VASTU-SLOPE-014', ['NW', 'N'], ['SE', 'S'], 'dosha', 3, 'Rogkar vastu — causes illness.', 'रोगकर वास्तु — रोग होता है।', 21),
  slope('VASTU-SLOPE-015', ['NE', 'N'], ['SW', 'S'], 'shubh', 2, 'Argal vastu — the book says it removes great sins.', 'अर्गल वास्तु — ब्रह्म महापापों को दूर करती है।', 21),
  slope('VASTU-SLOPE-016', ['NE', 'E'], ['W', 'SW'], 'dosha', 5, 'Shmashan vastu — very harmful to the family.', 'श्मशान वास्तु — कुल के लिए अत्यंत हानिकारक।', 21),
  slope('VASTU-SLOPE-017', ['SW', 'NE', 'NW'], ['SE'], 'dosha', 5, 'Shyenak vastu — very harmful to the owner.', 'श्येनक वास्तु — भूस्वामी के लिए अत्यंत हानिकारक।', 22),
  slope('VASTU-SLOPE-018', ['NE', 'SE', 'W'], ['SW'], 'dosha', 4, 'Swamukh vastu — brings poverty.', 'स्वमुख वास्तु — दरिद्रता।', 22),
  slope('VASTU-SLOPE-019', ['SW', 'SE', 'NE'], ['E', 'NW'], 'dosha', 4, 'Brahma vastu — always bad for living.', 'ब्रह्म वास्तु — मनुष्यों के लिए सदा बुरी।', 22),
  slope('VASTU-SLOPE-020', ['SE'], ['SW', 'NE', 'NW'], 'shubh', 3, 'Sthavar vastu — always auspicious.', 'स्थावर वास्तु — सदा शुभ।', 22),
  slope('VASTU-SLOPE-021', ['SW'], ['SE', 'NW', 'NE'], 'shubh', 4, 'Sthandil vastu — auspicious for all.', 'स्थंडिल वास्तु — सभी के लिए शुभ।', 23),
  slope('VASTU-SLOPE-022', ['NE'], ['SE', 'SW', 'NW'], 'dosha', 4, 'Shandul vastu — inauspicious for all.', 'शांडुल वास्तु — सभी के लिए अशुभ।', 23),
  slope('VASTU-SLOPE-023', ['SW', 'NE'], ['NW'], 'shubh', 2, 'Susthan vastu — the book calls it excellent for Brahmins (learning, spiritual life).', 'सुस्थान वास्तु — ब्राह्मणों के लिए अति उत्तम।', 23),
  slope('VASTU-SLOPE-024', ['SW', 'NW', 'W'], ['E'], 'shubh', 2, 'Sutal vastu — the book calls it excellent for Kshatriyas (leadership, protection).', 'सुतल वास्तु — क्षत्रियों के लिए अति उत्तम।', 23),
  slope('VASTU-SLOPE-025', ['N', 'NE', 'NW'], ['S'], 'shubh', 2, 'Char vastu — the book calls it excellent for Vaishyas (trade).', 'चर वास्तु — वैश्यों के लिए अति उत्तम।', 23),
  slope('VASTU-SLOPE-026', ['S', 'SW', 'W', 'NW'], [], 'shubh', 4, 'Gajaprishtha (elephant-back) land — wealth and long life.', 'गजपृष्ठ भूमि — लक्ष्मी का निवास, धन व आयु की वृद्धि।', 24),
  slope('VASTU-SLOPE-027', ['C'], [], 'shubh', 3, 'Kurmaprishtha (tortoise-back, raised middle) — enthusiasm, comfort and wealth.', 'कूर्मपृष्ठ भूमि — नित्य उत्साह, सुख व धन-धान्य।', 24),
  slope('VASTU-SLOPE-028', ['NE', 'E', 'SE'], ['W'], 'dosha', 4, 'Daityaprishtha land (raised north-east/east/south-east) — wealth does not stay.', 'दैत्यपृष्ठ भूमि — लक्ष्मी नहीं आती, धन व पुत्र की हानि।', 24),
  plot('VASTU-SLOPE-029', all(...hi('N', 'S'), eq('longAxis', 'EW')), 'plot-slope', 'dosha', 5,
    'Nagaprishtha land (long east–west, raised north and south) — very inauspicious.',
    'नागपृष्ठ भूमि (पूर्व-पश्चिम लंबी, उत्तर-दक्षिण ऊंची) — अत्यंत अशुभ।', 25,
    ['REM-HEAVY-STONES', 'REM-ARCHITECT'], PRIORITY.ZONE + 3),

  // ── Open space around the house (p.5) ──
  plot('VASTU-OPEN-010', all(eq('openEastOverWest', true), eq('openNorthOverSouth', true)), 'open-space', 'shubh', 2,
    'More open land on the east and north than on the west and south — as the book advises.',
    'पूर्व और उत्तर में अधिक खुला स्थान — उचित।', 5),
  plot('VASTU-OPEN-011', any(eq('openWestOverEast', true), eq('openSouthOverNorth', true)), 'open-space', 'dosha', 2,
    'More open land on the west / south than on the east / north — leave the most space on the east, least on the west.',
    'पश्चिम/दक्षिण में अधिक खुला स्थान — सबसे अधिक पूर्व में, सबसे कम पश्चिम में छोड़ें।', 5,
    ['REM-HEAVY-STONES', 'REM-PLANTS']),

  // ── Soil and land tests (p.11–13, 17) ──
  plot('VASTU-SOIL-001', eq('soilColour', 'white'), 'soil', 'shubh', 2,
    'White soil (Brahmani bhoomi) — gives spiritual happiness.', 'श्वेत मिट्टी (ब्राह्मणी भूमि) — आध्यात्मिक सुख देती है।', 17),
  plot('VASTU-SOIL-002', eq('soilColour', 'red'), 'soil', 'shubh', 2,
    'Red soil (Kshatriya bhoomi) — gives authority and courage.', 'लाल मिट्टी (क्षत्रिया भूमि) — राज्य, वर्चस्व और पराक्रम बढ़ाती है।', 17),
  plot('VASTU-SOIL-003', eq('soilColour', 'green'), 'soil', 'shubh', 2,
    'Green / yellow soil (Vaishya bhoomi) — gives wealth and grain.', 'हरी/पीली मिट्टी (वैश्या भूमि) — धन-धान्य, ऐश्वर्य बढ़ाती है।', 17),
  plot('VASTU-SOIL-004', eq('soilColour', 'black'), 'soil', 'dosha', 2,
    'Black soil (Shudra bhoomi) — the book says it entangles the owner in quarrels.', 'काली मिट्टी (शूद्रा भूमि) — कलह-झंझट में उलझाती है।', 17,
    ['REM-BHOOMI-PUJAN']),
  plot('VASTU-PIT-001', eq('pitRefill', 'more'), 'pit-refill', 'shubh', 3,
    'Pit test: soil left over after refilling — auspicious land.', 'गड्ढा भरने पर मिट्टी अधिक — शुभ भूमि।', 12),
  plot('VASTU-PIT-002', eq('pitRefill', 'less'), 'pit-refill', 'dosha', 3,
    'Pit test: not enough soil to refill — inauspicious land.', 'गड्ढा भरने पर मिट्टी कम — अशुभ भूमि।', 12, ['REM-BHOOMI-PUJAN']),
  plot('VASTU-PIT-010', eq('waterPit', 'remains'), 'water-pit', 'shubh', 3,
    'Water test: water still in the pit next morning — auspicious land.', 'प्रातः गड्ढे में जल बचा — शुभ।', 13),
  plot('VASTU-PIT-011', eq('waterPit', 'cracked'), 'water-pit', 'dosha', 4,
    'Water test: the ground cracked — inauspicious land.', 'जमीन फट जाए — अशुभ।', 13, ['REM-BHOOMI-PUJAN']),

  // ── Things found while digging (p.13) ──
  ...([
    [['bones', 'skull', 'hair'], 'dosha', 5, 'Bones, skull or hair found while digging — a severe sign; clear the ground fully and do Bhoomi pujan.', 'खुदाई में हड्डी, कपाल या केश — गंभीर दोष।'],
    [['termites', 'snake_eggs', 'husk'], 'dosha', 4, 'Termites, snake eggs or husk found while digging — the book advises against living here.', 'खुदाई में दीमक, सर्प-अंडा या भूसा — निवास न करें।'],
    [['iron'], 'dosha', 4, 'Iron found while digging — very harmful to the owner.', 'खुदाई में लोहा — गृहकर्ता के लिए अत्यंत हानिकारक।'],
    [['charcoal'], 'dosha', 3, 'Burnt wood / charcoal found — brings illness.', 'जला हुआ काष्ठ (कोयला) — रोग।'],
    [['cowries', 'potsherds', 'torn_cloth'], 'dosha', 2, 'Cowries, potsherds or torn cloth found — sorrow and quarrels.', 'कौड़ी, खप्पर या फटे कपड़े — दुःख व कलह।'],
    [['stone'], 'shubh', 3, 'Stone found while digging — gain of gold.', 'पत्थर मिले — सुवर्ण लाभ।'],
    [['brick'], 'shubh', 3, 'Bricks found — prosperity.', 'ईंट मिले — समृद्धि।'],
    [['coins'], 'shubh', 3, 'Coins / money found — great happiness.', 'द्रव्य मिले — उत्तम सुख।'],
    [['copper'], 'shubh', 3, 'Copper or other metal found — wealth grows.', 'ताम्र आदि धातु — ऐश्वर्य की वृद्धि।'],
    [['cow_horn', 'conch', 'shell', 'tortoise'], 'shubh', 3, 'Cow horn, conch, shell or tortoise found — auspicious.', 'गोश्रृंग, शंख, सीप, कछुआ — शुभ।'],
  ] as [string[], Effect, number, string, string][]).map(([finds, effect, sev, en, hiText], i) =>
    plot(`VASTU-FIND-${String(i + 1).padStart(3, '0')}`, any(...finds.map((f) => has(f, 'finds'))), null, effect, sev, en, hiText, 13,
      effect === 'dosha' ? ['REM-BHOOMI-PUJAN'] : []),
  ),

  // ── Surroundings (p.7, 13, 71–72, 77–78, 81, 86) ──
  plot('VASTU-SURR-001', has('cremation_ground', 'surroundings'), null, 'dosha', 4,
    'Cremation ground near the house — the book says it must not be nearby.', 'भवन के समीप श्मशान — नहीं होना चाहिए।', 7),
  plot('VASTU-SURR-002', has('garbage_front', 'surroundings'), null, 'dosha', 2,
    'Garbage / scrap in front of the house (closer than twice the building length).',
    'घर के सामने कूड़ा-कबाड़ (भवन की दुगनी लंबाई से कम दूरी पर)।', 71, ['REM-PLANTS']),
  plot('VASTU-SURR-003', has('dirty_water', 'surroundings'), null, 'dosha', 3,
    'Dirty, stagnant water outside — destroys the property\'s wealth, worst on the south and west.',
    'बाहर गंदा पानी — संपत्ति नष्ट करता है, विशेषकर दक्षिण-पश्चिम में।', 77),
  plot('VASTU-SURR-004', has('high_ground_front', 'surroundings'), null, 'dosha', 2,
    'High ground or a mound in front of the door.', 'घर के दरवाजे के सामने ऊंची जमीन या पठार।', 78),
  plot('VASTU-SURR-005', has('door_vedh', 'surroundings'), null, 'dosha', 3,
    'A road, pole or tree points straight at the main door (dwar vedh).', 'राजमार्ग सीधा घर में प्रवेश करता है — द्वार वेध।', 81,
    ['REM-MIRROR', 'REM-WIND-CHIME']),
  plot('VASTU-SURR-006', has('tall_building_vedh', 'surroundings'), null, 'dosha', 2,
    'A tall neighbouring building or highway looms over the house.', 'पड़ोस का बड़ा भवन या राजमार्ग वेध।', 86, ['REM-WINDMILL']),
  plot('VASTU-SURR-007', has('pits_thorns_termites', 'surroundings'), null, 'dosha', 4,
    'Land with pits, thorns or termites — the book says to give it up.', 'गड्ढे, कांटे, दीमक वाली भूमि — दूर से ही त्याग दें।', 13),

  // ── Commercial plots (p.71) ──
  plot('VASTU-COMM-001', all(oneOf('planType', COMMERCIAL), any(has('S', 'roadSides'), has('W', 'roadSides'))), null, 'shubh', 3,
    'Business on a south or west road — very auspicious for trade and industry.',
    'दक्षिण या पश्चिम राजमार्ग पर व्यावसायिक संस्थान — अत्यंत शुभ।', 71),
];

// ═════════════════════════════════════════════ doors, windows, stairs, shutters

const doorsOnly = (...sides: string[]) =>
  all(eq('doorSideCount', sides.length), ...sides.map((s) => has(s, 'doorSides')));

const buildingRules: SeedRule[] = [
  // ── Number and sides of outer doors (p.27–31) ──
  building('VASTU-DOORS-001', all(eq('doorSideCount', 1), any(has('E', 'doorSides'), has('N', 'doorSides'))), 'door-sides', 'shubh', 3,
    'Single-door house with the door on the east / north — gives the best results.',
    'एक द्वार वाला घर, द्वार पूर्व/उत्तर में — उत्तम फल।', 29),
  building('VASTU-DOORS-002', all(eq('doorSideCount', 1), any(has('S', 'doorSides'), has('W', 'doorSides'))), 'door-sides', 'dosha', 3,
    'Single-door house with the only door on the south / west — the book says not to build this.',
    'दक्षिण/पश्चिम में एक ही द्वार वाला घर — नहीं बनाना चाहिए।', 29, ['REM-WIND-CHIME', 'REM-PLANTS']),
  building('VASTU-DOORS-003', any(doorsOnly('E', 'W'), doorsOnly('N', 'S'), doorsOnly('E', 'N')), 'door-sides', 'shubh', 2,
    'Two doors on east + west, north + south, or east + north — as the book allows.',
    'दो द्वार: पूर्व-पश्चिम, उत्तर-दक्षिण या पूर्व-उत्तर — उचित।', 30),
  building('VASTU-DOORS-004', doorsOnly('S', 'W'), 'door-sides', 'dosha', 3,
    'Two doors only on the south and west — not allowed.', 'केवल दक्षिण और पश्चिम में दो द्वार — मना है।', 30, ['REM-WIND-CHIME']),
  building('VASTU-DOORS-005', all(eq('doorSideCount', 3), has('E', 'doorSides'), has('N', 'doorSides')), 'door-sides', 'shubh', 2,
    'Three doors including east and north — as the book advises.', 'तीन द्वार, पूर्व व उत्तर सहित — उचित।', 31),
  building('VASTU-DOORS-006', all(eq('doorSideCount', 3), any(not(has('E', 'doorSides')), not(has('N', 'doorSides')))), 'door-sides', 'dosha', 2,
    'Three doors without an east or a north door — the book says not to.',
    'पूर्व या उत्तर द्वार के बिना तीन द्वार — नहीं लगाने चाहिए।', 31),
  building('VASTU-OPENINGS-001', eq('openingsOdd', true), 'openings-count', 'shubh', 1,
    'Odd number of doors and windows — considered auspicious.', 'दरवाजे-खिड़कियों की एकी संख्या — शुभ।', 27),
  building('VASTU-OPENINGS-002', eq('openingsOdd', false), 'openings-count', 'dosha', 1,
    'Even number of doors or windows — the book prefers an odd number (e.g. 5, 11, 21).',
    'दरवाजे-खिड़कियों की संख्या एकी (5, 11, 21) शुभ मानी गयी है।', 27),
  building('VASTU-WINDOW-001', eq('bigWindowsSouthWest', true), null, 'dosha', 2,
    'Large / many windows on the south-west — keep windows there few and small.',
    'नैऋत्य में बड़ी या अधिक खिड़कियां — कम व छोटी रखें।', 4, ['REM-HEAVY-STONES']),

  // ── Staircase details (p.40–46) ──
  building('VASTU-STAIRS-001', oneOf('stairClimb', ['E_TO_W', 'N_TO_S']), 'stair-climb', 'shubh', 2,
    'Stairs climb from east to west or north to south — correct.', 'सीढ़ियां पूर्व से पश्चिम या उत्तर से दक्षिण चढ़ें — उचित।', 40),
  building('VASTU-STAIRS-002', oneOf('stairClimb', ['W_TO_E', 'S_TO_N']), 'stair-climb', 'dosha', 3,
    'Stairs climb from west to east or south to north — should not be built.', 'पश्चिम से पूर्व या दक्षिण से उत्तर चढ़ने वाली सीढ़ियां नहीं बनानी चाहिए।', 40,
    ['REM-CORRECT-PLACEMENT']),
  building('VASTU-STAIRS-003', eq('stairTurn', 'clockwise'), 'stair-turn', 'shubh', 1,
    'Stairs turn to the right (clockwise) while climbing — correct.', 'चढ़ते समय सीढ़ियां दायीं ओर मुड़ें — उचित।', 40),
  building('VASTU-STAIRS-004', eq('stairTurn', 'anticlockwise'), 'stair-turn', 'dosha', 2,
    'Stairs turn to the left (anticlockwise) while climbing.', 'सीढ़ियां बायीं ओर मुड़ती हैं — दायीं ओर मुड़नी चाहिए।', 40),
  building('VASTU-STAIRS-005', eq('stairStepsMod3', 2), 'stair-steps', 'shubh', 2,
    'Number of steps leaves 2 when divided by 3 — as the book advises.', 'सीढ़ियों की संख्या को 3 से भाग देने पर शेष 2 — उत्तम।', 40),
  building('VASTU-STAIRS-006', all({ '!=': [v('stairSteps'), null] }, { '==': [{ '%': [v('stairSteps'), 2] }, 0] }), 'stair-steps', 'dosha', 2,
    'Even number of steps — steps should always be odd (5, 7, 9, 11 …).', 'सीढ़ियों की संख्या सम — सदैव एकी (5, 7, 9, 11) होनी चाहिए।', 41),
  building('VASTU-STAIRS-007', eq('stairUnder', 'pooja'), 'stair-under', 'dosha', 5,
    'Prayer place under the stairs — never.', 'सीढ़ी के नीचे पूजा गृह कभी न बनाएं।', 42, ['REM-MANDIR-NE', 'REM-CHANGE-USE']),
  building('VASTU-STAIRS-008', eq('stairUnder', 'toilet'), 'stair-under', 'dosha', 4,
    'Toilet under the stairs — the book links it to digestive trouble.', 'सीढ़ी के नीचे शौचालय नहीं — कब्ज, बदहजमी की शिकायतें।', 42, ['REM-CHANGE-USE']),
  building('VASTU-STAIRS-009', oneOf('stairUnder', ['bedroom', 'living']), 'stair-under', 'dosha', 3,
    'Bedroom or sitting room under the sloping stairs — not advised.', 'सीढ़ियों के नीचे शयन कक्ष या बैठक नहीं होने चाहिए।', 42, ['REM-CHANGE-USE']),
  building('VASTU-STAIRS-010', eq('stairUnder', 'store'), 'stair-under', 'shubh', 1,
    'Store under the stairs — allowed.', 'सीढ़ी के नीचे गोदाम (स्टोर) बना सकते हैं।', 42),
  building('VASTU-STAIRS-011', eq('stairVisibleFromEntrance', true), null, 'dosha', 3,
    'Stairs are seen right on entering / face the main door — the book says this is wrong.',
    'घर में घुसते ही सीढ़ियां दिखती हैं / प्रवेश द्वार के सामने — गलत।', 46, ['REM-PLANTS', 'REM-WIND-CHIME']),
  building('VASTU-STAIRS-012', eq('stairOverMainDoor', true), null, 'dosha', 3,
    'Stairs above the main entrance door — not allowed.', 'मुख्य प्रवेश द्वार के ऊपर सीढ़ी नहीं होनी चाहिए।', 41),
  building('VASTU-STAIRS-013', eq('stairPillarBelow', true), null, 'dosha', 1,
    'Pillar under the stairs — use a beam instead.', 'सीढ़ियों के नीचे खंभा न बनाएं, बीम ठीक है।', 41),
  building('VASTU-STAIRS-014', all(eq('stairSpiral', true), oneOf('stairZone', ['N', 'NE'])), 'stair-spiral', 'dosha', 2,
    'Spiral stairs in the north / north-east — not advised.', 'उत्तर व ईशान के कमरों में घुमाऊ सीढ़ियां नहीं।', 44),
  building('VASTU-STAIRS-015', all(eq('stairSpiral', true), oneOf('stairZone', ['SE', 'NW', 'S', 'W'])), 'stair-spiral', 'shubh', 1,
    'Spiral stairs in the south-east / north-west — allowed (keep verandas on the east and north).',
    'गोल सीढ़ियां दक्षिण-आग्नेय या पश्चिम-वायव्य में — ठीक; पूर्व व उत्तर में बरामदे बनाएं।', 42),

  // ── Shop shutters (p.64, 67) — keep the favoured end open ──
  ...([
    ['E', 'NE', 'SE', 'east'],
    ['S', 'SE', 'SW', 'south'],
    ['W', 'NW', 'SW', 'west'],
    ['N', 'NE', 'NW', 'north'],
  ] as const).flatMap(([side, good, bad, name], i) => [
    building(`VASTU-SHUTTER-${i * 2 + 1}`, all(eq('planType', 'shop'), eq('entranceSide', side), has(good, 'shuttersOpen')), 'shutters', 'shubh', 2,
      `${name[0].toUpperCase()}${name.slice(1)}-facing shop with the ${good} shutter kept open — correct.`,
      `${good} वाला शटर खुला — उचित।`, side === 'E' || side === 'S' ? 64 : 67),
    building(`VASTU-SHUTTER-${i * 2 + 2}`, all(eq('planType', 'shop'), eq('entranceSide', side), has(good, 'shuttersClosed'), has(bad, 'shuttersOpen')), 'shutters', 'dosha', 3,
      `${name[0].toUpperCase()}${name.slice(1)}-facing shop: the ${good} shutter is shut while the ${bad} one is used — never do this.`,
      `${good} शटर बंद कर ${bad} शटर कभी न खोलें।`, side === 'E' || side === 'S' ? 64 : 67,
      ['REM-CORRECT-PLACEMENT'], PRIORITY.ZONE + 1),
  ]),
];

const rules: SeedRule[] = [...rooms, ...fixtures, ...entrance, ...plotRules, ...buildingRules];

export const VASTU_RULE_SEEDS: SeedRule[] = [...rules, ...VASTU_INTERIOR_RULES].map((r) => ({
  weight: 1,
  version: 1,
  ...r,
  module: AppModuleName.VASTU,
  status: RuleStatus.APPROVED,
}));
