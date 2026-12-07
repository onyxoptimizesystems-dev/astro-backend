import { Injectable } from '@nestjs/common';
import { AppModuleName, DISCLAIMER_EN } from '../../../common/constants';
import { RuleEngineService } from '../../../shared/rule-engine/rule-engine.service';
import { RuleMatch } from '../../../shared/rule-engine/rule-engine.types';
import { RulesService } from '../../rules/rules.service';
import { Remedy } from '../../rules/entities/remedy.entity';
import { PlanType } from '../constants';
import { VastuFactsBuilder } from '../engine/vastu-facts.builder';
import { VastuGeometryEngine } from '../engine/vastu-geometry.engine';
import { computeScores, scoreBand, scoreGrade } from '../engine/vastu-scoring';
import {
  Finding,
  ResolvedRemedy,
  VastuAnalysisResult,
} from '../interfaces/analysis-result.interface';
import { PlanModel } from '../interfaces/plan-model.interface';

/**
 * The full deterministic pipeline:
 *   plan model → geometry → facts → approved book rules → scores → findings + remedies.
 * No LLM here — text generation (if any) happens later, on top of this output.
 */
@Injectable()
export class VastuAnalyzerService {
  constructor(
    private readonly geometryEngine: VastuGeometryEngine,
    private readonly factsBuilder: VastuFactsBuilder,
    private readonly ruleEngine: RuleEngineService,
    private readonly rulesService: RulesService,
  ) {}

  async analyze(model: PlanModel, planType: PlanType): Promise<VastuAnalysisResult> {
    const geometry = this.geometryEngine.compute(model);
    const subjects = this.factsBuilder.build(geometry, model, planType);
    const rules = await this.rulesService.getEngineRules(AppModuleName.VASTU);
    const { matches, trace } = this.ruleEngine.evaluate(rules, subjects);

    const { overallScore, subjectScores } = computeScores(subjects, matches);

    const remedies = await this.rulesService.getRemediesByCodes(
      matches.flatMap((m) => m.remedyCodes),
    );
    const remedyMap = new Map(remedies.map((r) => [r.code, r]));

    const bySeverity = (a: RuleMatch, b: RuleMatch) =>
      b.severity * b.weight - a.severity * a.weight;
    const defects = matches.filter((m) => m.effect === 'dosha').sort(bySeverity);
    const strengths = matches.filter((m) => m.effect === 'shubh').sort(bySeverity);

    return {
      overallScore,
      grade: scoreGrade(overallScore),
      band: scoreBand(overallScore),
      subjectScores,
      defects: defects.map((m, i) => this.toFinding(m, i + 1, remedyMap)),
      strengths: strengths.map((m, i) => this.toFinding(m, i + 1, remedyMap)),
      geometry,
      matches,
      trace,
      disclaimer: DISCLAIMER_EN,
    };
  }

  private toFinding(m: RuleMatch, number: number, remedyMap: Map<string, Remedy>): Finding {
    const remedies: ResolvedRemedy[] = m.remedyCodes
      .map((c) => remedyMap.get(c))
      .filter((r): r is Remedy => !!r)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((r) => ({
        code: r.code,
        type: r.type,
        titleEn: r.titleEn,
        titleHi: r.titleHi,
        descriptionEn: r.descriptionEn,
        descriptionHi: r.descriptionHi,
      }));
    return {
      number,
      ruleCode: m.ruleCode,
      subjectId: m.subjectId,
      subjectLabel: m.subjectLabel,
      scope: m.scope,
      severity: m.severity,
      messageEn: m.resultEn,
      messageHi: m.resultHi ?? null,
      remedies,
      source: m.source,
    };
  }
}
