import type { RulesLogic } from 'json-logic-js';
import { Rule, RuleConfidence } from '../../rules/entities/rule.entity';
import { InteriorItemType as I } from '../constants';

/**
 * INTERIOR RULES — furniture and fittings inside a room, each room treated as
 * its own small mandala. From "Saral Vastu Shastra" (page on each rule);
 * `general` = not in the book, kept for expert review.
 *
 * Facts (see VastuFactsBuilder, scope "interior"):
 *   type, roomType, zone (8 directions or C = room centre),
 *   facing (bed: head side · locker: door · others: the person using it),
 *   againstWall (compass side of the wall it stands on), nearTypes,
 *   entranceSide (side of the plan's main door: N / E / S / W).
 *
 * The app reads the same specs (exported to JSON by
 * scripts/export-vastu-app-data.ts) for live hints in the interior editor.
 */
export interface InteriorWhen {
  zone?: string[];
  facing?: string[];
  wall?: string[];
  near?: string;
  roomType?: string[];
  entranceSide?: string[];
}

export interface InteriorRuleSpec {
  code: string;
  type: I;
  when: InteriorWhen;
  effect: 'dosha' | 'shubh';
  severity: number;
  text: string;
  textHi?: string;
  page: number | 'general';
  remedies?: string[];
}

const BOOK = 'Saral Vastu Shastra (Hindi)';
const MOVE = 'REM-MOVE-INTERIOR';

const s = (
  code: string,
  type: I,
  when: InteriorWhen,
  effect: 'dosha' | 'shubh',
  severity: number,
  text: string,
  textHi: string,
  page: number | 'general',
  remedies: string[] = [],
): InteriorRuleSpec => ({ code, type, when, effect, severity, text, textHi, page, remedies });

export const INTERIOR_RULE_SPECS: InteriorRuleSpec[] = [
  // ── Bed (p.4–5) ──
  s('VASTU-INT-BED-001', I.BED, { zone: ['SW'] }, 'shubh', 3, 'Bed in the south-west of the room — stable and restful.', 'पलंग कमरे के नैऋत्य में — स्थिर व सुखद।', 'general'),
  s('VASTU-INT-BED-002', I.BED, { zone: ['S', 'W'] }, 'shubh', 2, 'Bed in the south or west of the room is good.', 'पलंग दक्षिण या पश्चिम में शुभ।', 'general'),
  s('VASTU-INT-BED-003', I.BED, { zone: ['NE', 'C'] }, 'dosha', 2, 'Bed in the north-east or centre of the room disturbs sleep.', 'पलंग ईशान या मध्य में — नींद में बाधा।', 'general', [MOVE]),
  s('VASTU-INT-BED-010', I.BED, { facing: ['S'] }, 'shubh', 4, 'Head towards the south — the magnetic field flows head to foot; sound sleep.', 'सिर दक्षिण में — चुंबकीय प्रवाह अनुकूल, अच्छी नींद।', 5),
  s('VASTU-INT-BED-011', I.BED, { facing: ['E'] }, 'shubh', 2, 'Head towards the east is also good.', 'सिर पूर्व में — शुभ।', 'general'),
  s('VASTU-INT-BED-012', I.BED, { facing: ['N'] }, 'dosha', 5, 'Head towards the north — the book says it strains the mind and spoils sleep.', 'सिर उत्तर में — मस्तिष्क में तनाव, शांत निद्रा नहीं।', 5, ['REM-SLEEP-DIRECTION']),
  s('VASTU-INT-BED-013', I.BED, { facing: ['NE', 'NW'] }, 'dosha', 2, 'Head towards the north-east or north-west is not advised.', 'सिर ईशान या वायव्य में — उचित नहीं।', 'general', ['REM-SLEEP-DIRECTION']),

  // ── Wardrobe / showcase (p.68) ──
  s('VASTU-INT-WARD-001', I.WARDROBE, { zone: ['SW', 'S', 'W'] }, 'shubh', 2, 'Wardrobe in the south-west, south or west of the room — heavy things belong here.', 'अलमारी नैऋत्य, दक्षिण या पश्चिम में — उचित।', 4),
  s('VASTU-INT-WARD-002', I.WARDROBE, { zone: ['NE'] }, 'dosha', 3, 'Heavy wardrobe in the north-east of the room — keep this corner light.', 'ईशान में भारी अलमारी — यह कोना हल्का रहे।', 68, [MOVE]),
  s('VASTU-INT-SHOW-001', I.SHOWCASE, { zone: ['NE'] }, 'dosha', 3, 'Showcase / cupboard in the north-east — allowed anywhere except here.', 'शो-केस ईशान में — ईशान को छोड़ कहीं भी रखें।', 68, [MOVE]),

  // ── Mirror (p.58) ──
  s('VASTU-INT-MIRR-001', I.DRESSING_MIRROR, { wall: ['N', 'E'] }, 'shubh', 3, 'Mirror on the north or east wall — correct.', 'दर्पण उत्तरी या पूर्वी दीवार पर — उचित।', 58),
  s('VASTU-INT-MIRR-002', I.DRESSING_MIRROR, { wall: ['S', 'W', 'SW', 'SE', 'NW'] }, 'dosha', 2, 'Mirror on the south or west wall — all mirrors should be on the east or north walls.', 'दर्पण दक्षिण/पश्चिम दीवार पर — सभी दर्पण पूर्वी व उत्तरी दीवारों पर हों।', 58, [MOVE]),

  // ── Wall clock (p.57) ──
  s('VASTU-INT-CLOCK-001', I.WALL_CLOCK, { wall: ['E', 'W', 'N'] }, 'shubh', 2, 'Clock on the east, west or north wall — correct.', 'घड़ी पूर्व, पश्चिम या उत्तर की दीवार पर — उचित।', 57),
  s('VASTU-INT-CLOCK-002', I.WALL_CLOCK, { wall: ['S'] }, 'dosha', 2, 'Clock on the south wall — hang clocks on the east, west or north walls.', 'घड़ी दक्षिण दीवार पर — पूर्व, पश्चिम या उत्तर में लगाएं।', 57, [MOVE]),

  // ── Ancestors' photos (p.35–36, 57) ──
  s('VASTU-INT-ANC-001', I.ANCESTOR_PHOTO, { roomType: ['pooja_room'] }, 'dosha', 3, "Ancestors' photo in the prayer room with the deities — keep them apart.", 'पूजा कक्ष में देवता के साथ पूर्वजों का चित्र — इससे बचें।', 35, [MOVE]),
  s('VASTU-INT-ANC-002', I.ANCESTOR_PHOTO, { zone: ['SW'] }, 'shubh', 3, "Ancestors' photo in the south-west — correct.", 'पूर्वजों के चित्र नैऋत्य कोण में — उचित।', 57),
  s('VASTU-INT-ANC-003', I.ANCESTOR_PHOTO, { zone: ['S', 'W'] }, 'shubh', 2, "Ancestors' photo on the south or west — allowed.", 'पूर्वजों के चित्र पश्चिम या दक्षिण में — ठीक।', 36),
  s('VASTU-INT-ANC-004', I.ANCESTOR_PHOTO, { zone: ['NE', 'N', 'E'] }, 'dosha', 2, "Ancestors' photo on the north / east — the book places them in the south-west.", 'पूर्वजों के चित्र उत्तर/पूर्व में — नैऋत्य में लगाएं।', 57, [MOVE]),

  // ── Desks (p.5, 68) ──
  s('VASTU-INT-DESK-001', I.STUDY_DESK, { facing: ['N', 'E', 'NE'] }, 'shubh', 2, 'Studying facing north or east helps focus.', 'उत्तर या पूर्व मुख पढ़ाई — एकाग्रता।', 'general'),
  s('VASTU-INT-DESK-002', I.STUDY_DESK, { facing: ['S', 'SW'] }, 'dosha', 2, 'Studying facing south is not advised.', 'दक्षिण मुख पढ़ाई उचित नहीं।', 'general', [MOVE]),
  s('VASTU-INT-OFFD-001', I.OFFICE_DESK, { facing: ['N'] }, 'shubh', 3, 'Facing north for business talks — memory and judgement sharpen (keep the cheque book on your right).', 'उत्तर मुख व्यापारिक चर्चा — लाभकारी; चेकबुक दाहिनी ओर रखें।', 5),
  s('VASTU-INT-OFFD-002', I.OFFICE_DESK, { facing: ['E'] }, 'shubh', 2, 'Working facing east is good.', 'पूर्व मुख कार्य — शुभ।', 68),
  s('VASTU-INT-OFFD-003', I.OFFICE_DESK, { facing: ['S', 'W', 'SW'] }, 'dosha', 2, 'Working facing south or west is not advised.', 'दक्षिण/पश्चिम मुख कार्य उचित नहीं।', 'general', [MOVE]),
  s('VASTU-INT-OFFD-010', I.OFFICE_DESK, { zone: ['SW'] }, 'shubh', 3, "Owner's desk in the south-west of the room — command and stability.", 'मालिक की मेज नैऋत्य में — स्थिरता।', 68),
  s('VASTU-INT-OFFD-011', I.OFFICE_DESK, { zone: ['NW'] }, 'dosha', 2, 'Sitting in the north-west to do business — the book says never.', 'वायव्य कोण में बैठ कर व्यापार न करें।', 62, [MOVE]),

  // ── Sofa (p.51) ──
  s('VASTU-INT-SOFA-001', I.SOFA, { wall: ['W', 'S'] }, 'shubh', 3, 'Sofa against the west or south wall — as the book advises.', 'सोफा पश्चिमी या दक्षिणी दीवार के सहारे — उचित।', 51),
  s('VASTU-INT-SOFA-002', I.SOFA, { wall: ['E', 'N'] }, 'dosha', 2, 'Sofa against the east or north wall — move it, or keep it 6 inches off the wall.', 'सोफा पूर्वी/उत्तरी दीवार से सटा — दीवार से 6 इंच दूर रखें।', 51, ['REM-SOFA-GAP', MOVE]),
  s('VASTU-INT-SOFA-010', I.SOFA, { facing: ['N', 'E', 'NE'] }, 'shubh', 2, 'Sitting facing north or east is favourable.', 'उत्तर या पूर्व मुख बैठना शुभ।', 'general'),

  // ── TV (p.59) ──
  s('VASTU-INT-TV-001', I.TV_UNIT, { zone: ['SE'] }, 'shubh', 3, 'TV in the south-east (Agni kon) — correct; sit 7–8 ft away.', 'टी.वी. अग्नि कोण में — उचित; 7–8 फुट दूर से देखें।', 59),
  s('VASTU-INT-TV-002', I.TV_UNIT, { zone: ['NE', 'N', 'C'] }, 'dosha', 2, 'TV here — the book keeps the TV in the south-east of the room.', 'टी.वी. को कमरे के अग्नि कोण में रखें।', 59, [MOVE]),

  // ── Dining (general) ──
  s('VASTU-INT-DINE-001', I.DINING_TABLE, { zone: ['W', 'S', 'C'] }, 'shubh', 2, 'Dining table in the west, south or middle of the room is suitable.', 'भोजन मेज पश्चिम, दक्षिण या मध्य में उचित।', 'general'),
  s('VASTU-INT-DINE-002', I.DINING_TABLE, { zone: ['NE'] }, 'dosha', 2, 'Dining table in the north-east corner is not advised.', 'भोजन मेज ईशान कोने में उचित नहीं।', 'general', [MOVE]),

  // ── Kitchen (p.37–38) ──
  s('VASTU-INT-STOVE-001', I.COOKING_STOVE, { zone: ['SE'] }, 'shubh', 4, 'Stove in the south-east (Agni) of the kitchen — ideal.', 'चूल्हा रसोई के आग्नेय कोने में — उत्तम।', 37),
  s('VASTU-INT-STOVE-002', I.COOKING_STOVE, { zone: ['NE'] }, 'dosha', 5, 'Stove in the north-east of the kitchen — a major defect.', 'चूल्हा ईशान में — बड़ा दोष।', 'general', ['REM-KITCHEN-STOVE']),
  s('VASTU-INT-STOVE-003', I.COOKING_STOVE, { zone: ['N', 'SW'] }, 'dosha', 3, 'Stove in the north or south-west of the kitchen — move it to the south-east.', 'चूल्हा उत्तर या नैऋत्य में — आग्नेय में रखें।', 37, ['REM-KITCHEN-STOVE']),
  s('VASTU-INT-STOVE-010', I.COOKING_STOVE, { facing: ['E'] }, 'shubh', 4, 'Cooking while facing east — as the book advises.', 'पकाने वाले का मुंह पूर्व की ओर — उचित।', 37),
  s('VASTU-INT-STOVE-011', I.COOKING_STOVE, { facing: ['S', 'W', 'N', 'SW', 'NW', 'SE', 'NE'] }, 'dosha', 2, 'The cook should face east — turn the stove so you face east.', 'पकाने वाले का मुंह पूर्व की ओर हो।', 38, ['REM-COOK-FACE-EAST']),
  s('VASTU-INT-STOVE-020', I.COOKING_STOVE, { near: 'kitchen_sink' }, 'dosha', 2, 'Stove right next to the sink — fire and water clash.', 'चूल्हा सिंक के पास — अग्नि व जल का बैर।', 76, ['REM-STOVE-SINK-GAP']),
  s('VASTU-INT-SINK-001', I.KITCHEN_SINK, { zone: ['NE', 'N', 'E'] }, 'shubh', 2, 'Sink in the north-east, north or east — water belongs here.', 'सिंक ईशान, उत्तर या पूर्व में — उचित।', 26),
  s('VASTU-INT-SINK-002', I.KITCHEN_SINK, { zone: ['SE', 'SW'] }, 'dosha', 2, 'Sink in the south-east or south-west.', 'सिंक आग्नेय या नैऋत्य में — अनुचित।', 26, [MOVE]),
  s('VASTU-INT-FRDG-001', I.REFRIGERATOR, { zone: ['SW', 'S', 'W', 'NW'] }, 'shubh', 1, 'Refrigerator in the south-west, south, west or north-west is suitable.', 'फ्रिज नैऋत्य, दक्षिण, पश्चिम या वायव्य में उचित।', 'general'),
  s('VASTU-INT-FRDG-002', I.REFRIGERATOR, { zone: ['NE'] }, 'dosha', 2, 'Refrigerator in the north-east of the kitchen.', 'फ्रिज ईशान में — अनुचित।', 'general', [MOVE]),
  s('VASTU-INT-PURI-001', I.WATER_PURIFIER, { zone: ['NE', 'N', 'E'] }, 'shubh', 2, 'Drinking water in the north-east, north or east — ideal.', 'पीने का पानी ईशान, उत्तर या पूर्व में — उत्तम।', 26),
  s('VASTU-INT-PURI-002', I.WATER_PURIFIER, { zone: ['SE', 'SW'] }, 'dosha', 2, 'Drinking water in the south-east or south-west.', 'पीने का पानी आग्नेय या नैऋत्य में — अनुचित।', 26, [MOVE]),

  // ── Bathroom (p.39) ──
  s('VASTU-INT-WC-001', I.TOILET_SEAT, { zone: ['SW', 'S'] }, 'shubh', 3, 'WC in the south-west / south of the toilet — as the book advises.', 'कमोड नैऋत्य या दक्षिण में — उत्तम।', 39),
  s('VASTU-INT-WC-002', I.TOILET_SEAT, { zone: ['NE', 'C'] }, 'dosha', 3, 'WC in the north-east or centre of the bathroom.', 'कमोड ईशान या मध्य में — अनुचित।', 'general', ['REM-TOILET-AXIS', MOVE]),
  s('VASTU-INT-WC-010', I.TOILET_SEAT, { facing: ['E'] }, 'shubh', 3, 'Facing east on the toilet seat — the book says it prevents gas and constipation.', 'शौचालय में मुंह पूर्व की ओर — गैस, कब्ज की शिकायत नहीं।', 39),
  s('VASTU-INT-WC-011', I.TOILET_SEAT, { facing: ['N', 'NE'] }, 'shubh', 2, 'Facing north / north-east on the toilet seat — good.', 'कमोड पर मुंह उत्तर/ईशान — उचित।', 39),
  s('VASTU-INT-WC-012', I.TOILET_SEAT, { facing: ['S', 'W', 'SW'] }, 'dosha', 3, 'Facing south or west on the toilet seat — the book links it to many ailments.', 'दक्षिण या पश्चिम मुख बैठने से अनेक बीमारियां।', 39, ['REM-TOILET-AXIS']),
  s('VASTU-INT-SHWR-001', I.SHOWER, { facing: ['E'] }, 'shubh', 2, 'Bathing while facing east — very good.', 'स्नान करते समय मुंह पूर्व — बहुत उत्तम।', 39),
  s('VASTU-INT-SHWR-002', I.SHOWER, { zone: ['N', 'E', 'NE'] }, 'shubh', 1, 'Shower / bathing area in the north, east or north-east.', 'स्नान स्थल उत्तर, पूर्व या ईशान में — उचित।', 'general'),
  s('VASTU-INT-SHWR-003', I.SHOWER, { zone: ['SW'] }, 'dosha', 1, 'Shower in the south-west of the bathroom.', 'स्नान स्थल नैऋत्य में — अनुचित।', 'general', [MOVE]),
  s('VASTU-INT-BASIN-001', I.WASH_BASIN, { zone: ['N', 'E', 'NE'] }, 'shubh', 1, 'Wash basin in the north, east or north-east.', 'वॉश बेसिन उत्तर, पूर्व या ईशान में — उचित।', 'general'),
  s('VASTU-INT-BASIN-002', I.WASH_BASIN, { zone: ['S', 'SW'] }, 'dosha', 1, 'Wash basin in the south or south-west.', 'वॉश बेसिन दक्षिण या नैऋत्य में — अनुचित।', 'general', [MOVE]),
  s('VASTU-INT-GEYS-001', I.GEYSER, { zone: ['SE'] }, 'shubh', 2, 'Geyser in the south-east (fire corner).', 'गीज़र आग्नेय में — उचित।', 86),
  s('VASTU-INT-GEYS-002', I.GEYSER, { zone: ['NE'] }, 'dosha', 2, 'Geyser in the north-east of the bathroom.', 'गीज़र ईशान में — अनुचित।', 'general', [MOVE]),
  s('VASTU-INT-WASH-001', I.WASHING_MACHINE, { zone: ['NW', 'SE'] }, 'shubh', 1, 'Washing machine in the north-west or south-east.', 'वॉशिंग मशीन वायव्य या आग्नेय में — उचित।', 86),
  s('VASTU-INT-WASH-002', I.WASHING_MACHINE, { zone: ['NE'] }, 'dosha', 2, 'Washing machine in the north-east.', 'वॉशिंग मशीन ईशान में — अनुचित।', 'general', [MOVE]),

  // ── Mandir (p.34–36) ──
  s('VASTU-INT-MAND-001', I.MANDIR, { roomType: ['kitchen'] }, 'dosha', 4, 'Mandir inside the kitchen — the book says not to; give it its own place.', 'रसोई में पूजा घर — नहीं होना चाहिए।', 35, ['REM-MANDIR-NE', MOVE]),
  s('VASTU-INT-MAND-002', I.MANDIR, { zone: ['NE'] }, 'shubh', 4, 'Mandir in the north-east (Ishan) of the room — ideal.', 'मंदिर कमरे के ईशान में — उत्तम।', 34),
  s('VASTU-INT-MAND-003', I.MANDIR, { zone: ['E'] }, 'shubh', 3, 'Mandir in the east of the room — ideal.', 'मंदिर कमरे के पूर्व में — उत्तम।', 34),
  s('VASTU-INT-MAND-004', I.MANDIR, { zone: ['S', 'SW', 'W'] }, 'dosha', 2, 'Mandir in the south / west of the room — place it in the east or north-east.', 'मंदिर दक्षिण/पश्चिम में — पूर्व या ईशान में रखें।', 34, ['REM-MANDIR-NE']),
  s('VASTU-INT-MAND-010', I.MANDIR, { facing: ['E', 'NE'] }, 'shubh', 4, 'Praying while facing east or north-east — as the book advises.', 'पूजा करते समय मुंह पूर्व या ईशान की ओर — उचित।', 34),
  s('VASTU-INT-MAND-011', I.MANDIR, { facing: ['W', 'SW', 'S'] }, 'dosha', 3, 'Praying while facing west / south — turn so that you face east or north-east.', 'पूजा करते समय मुंह पश्चिम/दक्षिण — पूर्व या ईशान की ओर करें।', 34, ['REM-MANDIR-NE']),

  // ── Locker / safe (p.75) ──
  s('VASTU-INT-LOCK-001', I.CASH_LOCKER, { zone: ['N'] }, 'shubh', 4, 'Safe in the north — Kubera, the treasurer of the gods, keeps it full.', 'तिजोरी उत्तर दिशा में — कुबेर कोष खाली नहीं होने देते।', 75),
  s('VASTU-INT-LOCK-002', I.CASH_LOCKER, { zone: ['NE', 'SE'] }, 'dosha', 2, 'Safe in the north-east or south-east — keep valuables in the north.', 'तिजोरी ईशान/आग्नेय में — उत्तर में रखें।', 75, ['REM-LOCKER-NORTH', 'REM-KUBER-YANTRA']),
  s('VASTU-INT-LOCK-010', I.CASH_LOCKER, { facing: ['N'] }, 'shubh', 2, 'Safe door opening to the north (Kubera).', 'तिजोरी का द्वार उत्तर की ओर — शुभ।', 'general'),
  s('VASTU-INT-LOCK-011', I.CASH_LOCKER, { facing: ['S'] }, 'dosha', 2, 'Safe door opening to the south.', 'तिजोरी का द्वार दक्षिण की ओर — अनुचित।', 'general', ['REM-LOCKER-NORTH']),

  // ── Cash counter / owner's seat by shop facing (p.62–64) ──
  s('VASTU-INT-CASH-001', I.CASH_COUNTER, { entranceSide: ['E'], zone: ['SE', 'SW'], facing: ['N', 'E'] }, 'shubh', 3, 'East-facing shop: owner in the south-east / south-west facing north or east — correct (cash box on the left).', 'पूर्वमुखी दुकान: आग्नेय/नैऋत्य में उत्तर या पूर्व मुख बैठें, गल्ला बायें।', 62),
  s('VASTU-INT-CASH-002', I.CASH_COUNTER, { entranceSide: ['S'], zone: ['SW'], facing: ['E', 'N'] }, 'shubh', 3, 'South-facing shop: owner in the south-west facing east (safe on the right) or north (safe on the left).', 'दक्षिणमुखी दुकान: नैऋत्य में पूर्व मुख (तिजोरी दायें) या उत्तर मुख (बायें)।', 63),
  s('VASTU-INT-CASH-003', I.CASH_COUNTER, { entranceSide: ['S'], zone: ['SE', 'NW', 'NE'] }, 'dosha', 3, 'South-facing shop: do not sit in the south-east, north-west or north-east to do business.', 'दक्षिण सिंह द्वार वाली दुकान में आग्नेय, वायव्य, ईशान में बैठ कर व्यापार न करें।', 63, [MOVE]),
  s('VASTU-INT-CASH-004', I.CASH_COUNTER, { entranceSide: ['W'], zone: ['SW'], facing: ['N', 'E'] }, 'shubh', 3, 'West-facing shop: owner in the south-west facing north (cash on the left) or east (safe on the right).', 'पश्चिमी द्वार वाली दुकान: नैऋत्य में उत्तर मुख (गल्ला बायें) या पूर्व मुख (दायें)।', 63),
  s('VASTU-INT-CASH-005', I.CASH_COUNTER, { entranceSide: ['N'], zone: ['NW'], facing: ['N', 'E'] }, 'shubh', 3, 'North-facing shop: owner in the north-west against the west wall, facing north or east.', 'उत्तरी द्वार वाली दुकान: वायव्य में पश्चिम दीवार से लगे चबूतरे पर बैठें।', 64),
  s('VASTU-INT-CASH-006', I.CASH_COUNTER, { entranceSide: ['E'], zone: ['NW'] }, 'dosha', 4, 'East-facing shop: never sit in the north-west.', 'पूर्वमुखी दुकान: वायव्य कोण में कभी न बैठें।', 62, [MOVE]),
  s('VASTU-INT-CASH-010', I.CASH_COUNTER, { facing: ['N', 'E'] }, 'shubh', 2, 'Sitting at the cash counter facing north or east is favourable.', 'गल्ले पर उत्तर या पूर्व मुख बैठना शुभ।', 62),
  s('VASTU-INT-CASH-011', I.CASH_COUNTER, { facing: ['S', 'W'] }, 'dosha', 2, 'Sitting at the cash counter facing south or west.', 'गल्ले पर दक्षिण या पश्चिम मुख — अनुचित।', 62, [MOVE]),

  // ── Weighing scale (p.68) ──
  s('VASTU-INT-SCALE-001', I.WEIGHING_SCALE, { wall: ['W', 'S'] }, 'shubh', 2, 'Weighing scale toward the west or south wall — correct.', 'तराजू पश्चिम या दक्षिण दीवार की ओर — उचित।', 68),
  s('VASTU-INT-SCALE-002', I.WEIGHING_SCALE, { wall: ['E', 'N'] }, 'dosha', 1, 'Weighing scale on the east or north wall — keep it toward the west or south.', 'तराजू पूर्व/उत्तर दीवार पर — पश्चिम या दक्षिण की ओर रखें।', 68, [MOVE]),
];

const v = (name: string) => ({ var: name });

/** Conflict key: specific-context rules (room type, shop facing) beat plain zone/facing ones. */
export function conflictKey(w: InteriorWhen): string {
  if (w.entranceSide) return 'interior-seat';
  if (w.near) return `interior-near-${w.near}`;
  if (w.roomType) return 'interior-room';
  if (w.zone) return 'interior-placement';
  if (w.facing) return 'interior-facing';
  return 'interior-wall';
}

function condition(spec: InteriorRuleSpec): RulesLogic {
  const w = spec.when;
  const parts: unknown[] = [{ '==': [v('type'), spec.type] }];
  if (w.zone) parts.push({ in: [v('zone'), w.zone] });
  if (w.facing) parts.push({ in: [v('facing'), w.facing] });
  if (w.wall) parts.push({ in: [v('againstWall'), w.wall] });
  if (w.near) parts.push({ in: [w.near, v('nearTypes')] });
  if (w.roomType) parts.push({ in: [v('roomType'), w.roomType] });
  if (w.entranceSide) parts.push({ in: [v('entranceSide'), w.entranceSide] });
  return { and: parts } as RulesLogic;
}

export const VASTU_INTERIOR_RULES: Partial<Rule>[] = INTERIOR_RULE_SPECS.map((spec) => ({
  code: spec.code,
  scope: 'interior',
  condition: condition(spec),
  effect: spec.effect,
  severity: spec.severity,
  priority: 5 + Object.keys(spec.when).length,
  conflictKey: conflictKey(spec.when),
  resultEn: spec.text,
  resultHi: spec.textHi ?? null,
  remedyCodes: spec.remedies ?? [],
  source:
    spec.page === 'general'
      ? { book: 'General Vastu practice', note: 'Not in the book — kept for expert review' }
      : { book: BOOK, page: spec.page },
  confidence: spec.page === 'general' ? RuleConfidence.PLACEHOLDER : RuleConfidence.EXPLICIT,
}));
