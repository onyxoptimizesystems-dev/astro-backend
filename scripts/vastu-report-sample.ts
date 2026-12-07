/**
 * Builds a sample Vastu report PDF for the demo house (the same plan the app's
 * demo mode uses), running the real geometry + seed rules — no database needed.
 *
 *   npx ts-node -r tsconfig-paths/register scripts/vastu-report-sample.ts <out.pdf>
 */
import 'reflect-metadata';
import { writeFileSync } from 'fs';
import { RuleEngineService } from '../src/shared/rule-engine/rule-engine.service';
import { PlanType } from '../src/modules/vastu/constants';
import { VastuFactsBuilder } from '../src/modules/vastu/engine/vastu-facts.builder';
import { VastuGeometryEngine } from '../src/modules/vastu/engine/vastu-geometry.engine';
import { validatePlainPlanModel } from '../src/modules/vastu/engine/plan-model.validator';
import { buildVastuReportPdf } from '../src/modules/vastu/report/vastu-report.pdf';
import { VASTU_REMEDY_SEEDS } from '../src/modules/vastu/seeds/vastu-remedies.seed';
import { VASTU_RULE_SEEDS } from '../src/modules/vastu/seeds/vastu-rules.seed';
import { VastuAnalyzerService } from '../src/modules/vastu/services/vastu-analyzer.service';

const rect = (x0: number, y0: number, x1: number, y1: number) => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

const DEMO = {
  unit: 'ft',
  northAngleDeg: 0,
  plot: { boundary: rect(0, 0, 40, 60) },
  rooms: [
    {
      id: 'mbed',
      type: 'master_bedroom',
      label: 'Master bed',
      polygon: rect(0, 0, 20, 20),
      interior: {
        items: [
          { id: 'bed-1', type: 'bed', label: 'Bed', rect: { x: 1, y: 1, w: 6, h: 6.5 }, facingDeg: 180 },
          { id: 'wardrobe-1', type: 'wardrobe', label: 'Wardrobe', rect: { x: 10, y: 0.5, w: 5, h: 2 } },
          { id: 'dressing_mirror-1', type: 'dressing_mirror', label: 'Mirror', rect: { x: 8, y: 19.5, w: 3, h: 0.5 } },
          { id: 'cash_locker-1', type: 'cash_locker', label: 'Locker', rect: { x: 0.5, y: 9, w: 2, h: 2 }, facingDeg: 0 },
        ],
      },
    },
    {
      id: 'kitchen',
      type: 'kitchen',
      label: 'Kitchen',
      polygon: rect(20, 0, 40, 20),
      interior: {
        items: [
          { id: 'cooking_stove-1', type: 'cooking_stove', label: 'Gas stove', rect: { x: 36.5, y: 1, w: 3, h: 2 }, facingDeg: 90 },
          { id: 'kitchen_sink-1', type: 'kitchen_sink', label: 'Sink', rect: { x: 36.5, y: 15, w: 3, h: 2 } },
          { id: 'refrigerator-1', type: 'refrigerator', label: 'Fridge', rect: { x: 21, y: 1, w: 2.5, h: 2.5 } },
          { id: 'water_purifier-1', type: 'water_purifier', label: 'Water purifier', rect: { x: 38.5, y: 18.5, w: 1, h: 1 } },
        ],
      },
    },
    { id: 'living', type: 'living_room', label: 'Living', polygon: rect(0, 20, 20, 40) },
    { id: 'dining', type: 'dining', label: 'Dining', polygon: rect(20, 20, 40, 40) },
    { id: 'bed2', type: 'bedroom', label: 'Bedroom', polygon: rect(0, 40, 20, 60) },
    { id: 'pooja', type: 'pooja_room', label: 'Pooja', polygon: rect(20, 40, 30, 60) },
    { id: 'study', type: 'study', label: 'Study', polygon: rect(30, 40, 40, 50) },
    { id: 'toilet', type: 'toilet', label: 'Toilet', polygon: rect(30, 50, 40, 60) },
  ],
  fixtures: [{ id: 'bore', type: 'borewell', point: { x: 38, y: 30 } }],
  entrance: { point: { x: 10, y: 60 }, label: 'Main door' },
  plotDetails: {
    roadSides: ['N'],
    highSides: ['SW', 'S', 'W'],
    lowSides: ['NE'],
    site: { soilColour: 'white', pitRefill: 'more', waterPit: 'remains', finds: ['conch'], surroundings: [] },
    building: {
      doorSides: ['N', 'E'],
      doorCount: 5,
      windowCount: 11,
      bigWindowsSouthWest: false,
      stairs: { climb: 'N_TO_S', turn: 'clockwise', steps: 11, under: 'store', visibleFromEntrance: false },
    },
  },
};

async function main() {
  const out = process.argv[2] ?? 'vastu-report-sample.pdf';
  const model = await validatePlainPlanModel(DEMO);
  // Seed rules / remedies in memory instead of the database.
  const rulesService = {
    getEngineRules: async () =>
      VASTU_RULE_SEEDS.map((r, i) => ({ ...r, id: String(i), weight: r.weight ?? 1, version: r.version ?? 1 })),
    getRemediesByCodes: async (codes: string[]) => VASTU_REMEDY_SEEDS.filter((r) => codes.includes(r.code!)),
  };
  const analyzer = new VastuAnalyzerService(
    new VastuGeometryEngine(),
    new VastuFactsBuilder(),
    new RuleEngineService(),
    rulesService as never,
  );
  const result = await analyzer.analyze(model, PlanType.HOUSE);
  const pdf = await buildVastuReportPdf(model, result, {
    propertyName: 'My home — Jaipur',
    address: 'C-Scheme, Jaipur',
    floorLabel: 'Ground floor',
    planType: 'house',
    analysedAt: new Date(),
  });
  writeFileSync(out, pdf);
  if (process.env.VERBOSE) for (const f of [...result.defects, ...result.strengths]) console.log(`${f.ruleCode.padEnd(22)} ${f.subjectLabel.padEnd(24)} ${f.messageEn}`);
  console.log(`score ${result.overallScore} · ${result.defects.length} defects · ${result.strengths.length} strengths → ${out} (${pdf.length} bytes)`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
