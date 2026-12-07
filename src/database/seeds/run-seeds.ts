import { In, Not } from 'typeorm';
import dataSource from '../data-source';
import { AppModuleName } from '../../common/constants';
import { Remedy } from '../../modules/rules/entities/remedy.entity';
import { Rule, RuleStatus } from '../../modules/rules/entities/rule.entity';
import { PRASHNA_RULE_SEEDS } from '../../modules/prashna/seeds/prashna-rules.seed';
import { VASTU_REMEDY_SEEDS } from '../../modules/vastu/seeds/vastu-remedies.seed';
import { VASTU_RULE_SEEDS } from '../../modules/vastu/seeds/vastu-rules.seed';

/** Each module's rule library. Rules no longer listed are archived, not deleted. */
const RULE_LIBRARIES: { module: AppModuleName; rules: Partial<Rule>[] }[] = [
  { module: AppModuleName.VASTU, rules: VASTU_RULE_SEEDS },
  { module: AppModuleName.PRASHNA, rules: PRASHNA_RULE_SEEDS },
];

/** Idempotent: upserts remedies by code and rules by (code, version). */
async function run(): Promise<void> {
  await dataSource.initialize();
  try {
    await dataSource.getRepository(Remedy).upsert(VASTU_REMEDY_SEEDS, ['code']);
    for (const lib of RULE_LIBRARIES) {
      await dataSource.getRepository(Rule).upsert(lib.rules, ['code', 'version']);
      const archived = await dataSource.getRepository(Rule).update(
        {
          module: lib.module,
          code: Not(In(lib.rules.map((r) => r.code!))),
          status: Not(RuleStatus.ARCHIVED),
        },
        { status: RuleStatus.ARCHIVED },
      );
      console.log(
        `Seeded ${lib.rules.length} ${lib.module} rules; archived ${archived.affected ?? 0} old rules.`,
      );
    }
    console.log(`Seeded ${VASTU_REMEDY_SEEDS.length} Vastu remedies.`);
  } finally {
    await dataSource.destroy();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
