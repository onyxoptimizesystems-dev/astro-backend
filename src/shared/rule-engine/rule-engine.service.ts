import { Injectable, Logger } from '@nestjs/common';
import * as jsonLogic from 'json-logic-js';
import { EngineRule, RuleMatch, RuleSubject, RuleTrace } from './rule-engine.types';

/**
 * Deterministic, module-agnostic rule evaluator.
 *
 * - Conditions are JSON-Logic, evaluated against each subject's `facts`.
 * - A rule only runs on subjects with the same `scope`.
 * - Conflict resolution: for the same subject and `conflictKey`, only the
 *   highest-priority match survives ("specific rule beats general rule");
 *   ties go to the higher severity.
 */
@Injectable()
export class RuleEngineService {
  private readonly logger = new Logger(RuleEngineService.name);

  evaluate(
    rules: EngineRule[],
    subjects: RuleSubject[],
  ): { matches: RuleMatch[]; trace: RuleTrace } {
    const trace: RuleTrace = { evaluated: 0, matched: 0, suppressedByConflict: [], invalid: [] };
    const raw: { rule: EngineRule; subject: RuleSubject }[] = [];

    for (const subject of subjects) {
      for (const rule of rules) {
        if (rule.scope !== subject.scope) continue;
        trace.evaluated++;
        try {
          if (jsonLogic.truthy(jsonLogic.apply(rule.condition, subject.facts))) {
            raw.push({ rule, subject });
          }
        } catch (err) {
          const error = err instanceof Error ? err.message : String(err);
          if (!trace.invalid.some((i) => i.ruleCode === rule.code)) {
            trace.invalid.push({ ruleCode: rule.code, error });
            this.logger.warn(`Rule ${rule.code} failed to evaluate: ${error}`);
          }
        }
      }
    }

    // Resolve conflicts per subject + conflictKey.
    const winners = new Map<string, { rule: EngineRule; subject: RuleSubject }>();
    const unkeyed: { rule: EngineRule; subject: RuleSubject }[] = [];
    for (const m of raw) {
      if (!m.rule.conflictKey) {
        unkeyed.push(m);
        continue;
      }
      const key = `${m.subject.id}::${m.rule.conflictKey}`;
      const current = winners.get(key);
      if (!current || this.beats(m.rule, current.rule)) {
        if (current) trace.suppressedByConflict.push(current.rule.code);
        winners.set(key, m);
      } else {
        trace.suppressedByConflict.push(m.rule.code);
      }
    }

    const matches = [...unkeyed, ...winners.values()].map(({ rule, subject }) =>
      this.toMatch(rule, subject),
    );
    trace.matched = matches.length;
    return { matches, trace };
  }

  private beats(a: EngineRule, b: EngineRule): boolean {
    if (a.priority !== b.priority) return a.priority > b.priority;
    return a.severity > b.severity;
  }

  private toMatch(rule: EngineRule, subject: RuleSubject): RuleMatch {
    return {
      ruleId: rule.id,
      ruleCode: rule.code,
      ruleVersion: rule.version,
      subjectId: subject.id,
      subjectLabel: subject.label,
      scope: rule.scope,
      effect: rule.effect,
      severity: rule.severity,
      weight: rule.weight,
      resultEn: rule.resultEn,
      resultHi: rule.resultHi,
      remedyCodes: rule.remedyCodes,
      source: rule.source,
    };
  }
}
