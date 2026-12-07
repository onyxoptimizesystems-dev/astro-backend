/**
 * Writes the Vastu data the mobile app needs offline (live hints in the interior
 * editor, the knowledge library and the question option lists) as JSON into
 * astroapp/src/data/vastu. Run after changing the interior rules, articles or
 * site options:  npm run export:vastu-app
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import * as site from '../src/modules/vastu/constants/site.constant';
import { INTERIOR_FACING, PLOT_SHAPES } from '../src/modules/vastu/constants';
import { VASTU_KNOWLEDGE } from '../src/modules/vastu/knowledge/vastu-knowledge.data';
import { MUHURAT_ACTIVITIES } from '../src/modules/vastu/knowledge/muhurat-rules.data';
import { VastuMuhuratService } from '../src/modules/vastu/services/vastu-muhurat.service';
import { VastuReferenceService } from '../src/modules/vastu/services/vastu-reference.service';
import { conflictKey, INTERIOR_RULE_SPECS } from '../src/modules/vastu/seeds/vastu-interior-rules.seed';

const out = resolve(process.argv[2] ?? join(__dirname, '../../astroapp/src/data/vastu'));
mkdirSync(out, { recursive: true });

const write = (name: string, data: unknown, compact = false) => {
  writeFileSync(join(out, name), JSON.stringify(data, null, compact ? undefined : 1) + '\n');
  console.log(`wrote ${join(out, name)}`);
};

write(
  'interior-rules.json',
  INTERIOR_RULE_SPECS.map((s) => ({
    code: s.code,
    type: s.type,
    when: s.when,
    effect: s.effect === 'dosha' ? 'bad' : 'good',
    severity: s.severity,
    priority: 5 + Object.keys(s.when).length,
    conflictKey: conflictKey(s.when),
    text: s.text,
    textHi: s.textHi ?? null,
    page: s.page,
  })),
);
write('knowledge.json', VASTU_KNOWLEDGE);
write('options.json', {
  plotShapes: PLOT_SHAPES,
  soilColours: site.SOIL_COLOURS,
  pitRefill: site.PIT_REFILL,
  waterPit: site.WATER_PIT,
  badFinds: site.BAD_FINDS,
  goodFinds: site.GOOD_FINDS,
  surroundings: site.SURROUNDINGS,
  cardinals: site.CARDINALS,
  stairClimbs: site.STAIR_CLIMBS,
  stairTurns: site.STAIR_TURNS,
  underStairs: site.UNDER_STAIRS,
  plotCorners: site.PLOT_CORNERS,
  interiorFacing: INTERIOR_FACING,
});

/** Reference lists (GET /vastu/reference/*), so the app's mock mode serves the real data. */
const reference = new VastuReferenceService();
write('reference.json', {
  directions: reference.getDirections(),
  zones: reference.getZones(),
  entrancePadas: reference.getEntrancePadas(),
  planTypes: reference.getPlanTypes(),
  roomTypes: reference.getRoomTypes(),
  fixtureTypes: reference.getFixtureTypes(),
});

/**
 * Muhurat: the activity list, plus a sample result per activity for the default
 * place (Jaipur) from today, so the app's mock mode shows real panchang days.
 * Rerun to move the sample window forward.
 */
const muhurat = new VastuMuhuratService();
write('muhurat-activities.json', muhurat.listActivities());
write(
  'muhurat-sample.json',
  Object.fromEntries(MUHURAT_ACTIVITIES.map((activity) => [activity, muhurat.find({ activity, days: 60 })])),
  true,
);
