import { Injectable } from '@nestjs/common';
import { AppModuleName } from '../../../common/constants';
import { RuleEngineService } from '../../../shared/rule-engine/rule-engine.service';
import { RulesService } from '../../rules/rules.service';
import { buildPrashnaChart, LagnaOverride, PrashnaMoment } from '../engine/prashna-chart.engine';
import { analysePrashna, finishReading } from '../engine/prashna-reading.builder';
import { NatalContext, PrashnaCategory, PrashnaInputs, PrashnaReading } from '../interfaces/prashna.interface';
import { disclaimersFor } from '../knowledge/prashna-disclaimers.data';

const SUBJECT_SCOPE = 'question';

/** Casts the prashna chart and reads it: engine → approved rules → verdict. Stores nothing. */
@Injectable()
export class PrashnaReadingService {
  constructor(
    private readonly rules: RulesService,
    private readonly ruleEngine: RuleEngineService,
  ) {}

  async read(
    moment: PrashnaMoment,
    category: PrashnaCategory,
    natal: NatalContext,
    inputs: PrashnaInputs = {},
    lagna: LagnaOverride | null = null,
  ): Promise<PrashnaReading> {
    const analysis = analysePrashna(buildPrashnaChart(moment, lagna), category, natal, inputs);
    const rules = await this.rules.getEngineRules(AppModuleName.PRASHNA);
    const { matches } = this.ruleEngine.evaluate(rules, [
      { id: 'question', label: category.title, scope: SUBJECT_SCOPE, facts: analysis.facts },
    ]);
    return finishReading(analysis, matches, (timing) => disclaimersFor(category.topicNote, timing));
  }
}
