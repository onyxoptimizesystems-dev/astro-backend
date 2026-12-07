import { RuleMatch, RuleSubject } from '../../../shared/rule-engine/rule-engine.types';
import { INTERIOR_IMPORTANCE, SUBJECT_IMPORTANCE } from '../constants';
import {
  ScoreBand,
  SubjectScore,
  VastuAnalysisResult,
} from '../interfaces/analysis-result.interface';
import { VASTU_SCOPES } from './vastu-facts.builder';

/**
 * Scoring model (tunable — calibrate against the 30–50 expert test cases).
 *
 * - Each room / fixture / entrance starts at BASE (neutral).
 * - A matched dosha subtracts DOSHA_POINTS × severity × weight;
 *   a matched shubh rule adds SHUBH_POINTS × severity × weight.
 * - Overall = importance-weighted mean of subject scores, then plot-level
 *   rules adjust it by PLOT_* × severity × weight (capped by PLOT_*_CAP).
 * - Every major defect (severity ≥ MAJOR_SEVERITY) costs MAJOR_DEFECT_PENALTY
 *   more, so a plan with serious doshas can never grade "excellent".
 */
export const SCORING = {
  BASE: 70,
  DOSHA_POINTS: 12,
  SHUBH_POINTS: 6,
  PLOT_DOSHA_POINTS: 4,
  PLOT_SHUBH_POINTS: 2,
  /** Land answers can lift the score only so far — good soil can't hide a bad layout. */
  PLOT_SHUBH_CAP: 8,
  PLOT_DOSHA_CAP: 30,
  MAJOR_SEVERITY: 4,
  MAJOR_DEFECT_PENALTY: 6,
} as const;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const scoreBand = (score: number): ScoreBand =>
  score >= 75 ? 'green' : score >= 50 ? 'amber' : 'red';

export const scoreGrade = (score: number): VastuAnalysisResult['grade'] =>
  score >= 85 ? 'excellent' : score >= 70 ? 'good' : score >= 50 ? 'average' : 'poor';

export function computeScores(
  subjects: RuleSubject[],
  matches: RuleMatch[],
): { overallScore: number; subjectScores: SubjectScore[] } {
  const bySubject = new Map<string, RuleMatch[]>();
  for (const m of matches) {
    bySubject.set(m.subjectId, [...(bySubject.get(m.subjectId) ?? []), m]);
  }

  const subjectScores: SubjectScore[] = [];
  let weightedSum = 0;
  let weightTotal = 0;

  for (const s of subjects) {
    if (s.scope === VASTU_SCOPES.PLOT) continue;
    const ms = bySubject.get(s.id) ?? [];
    let score: number = SCORING.BASE;
    for (const m of ms) {
      const pts =
        m.effect === 'dosha'
          ? -SCORING.DOSHA_POINTS
          : m.effect === 'shubh'
            ? SCORING.SHUBH_POINTS
            : 0;
      score += pts * m.severity * m.weight;
    }
    score = clamp(score);
    const importanceKey =
      s.scope === VASTU_SCOPES.ENTRANCE
        ? 'entrance'
        : s.scope === VASTU_SCOPES.BUILDING
          ? 'building'
          : String(s.facts.type);
    const importance =
      s.scope === VASTU_SCOPES.INTERIOR
        ? INTERIOR_IMPORTANCE
        : (SUBJECT_IMPORTANCE[importanceKey] ?? 1);
    weightedSum += score * importance;
    weightTotal += importance;
    subjectScores.push({
      subjectId: s.id,
      label: s.label,
      scope: s.scope,
      score,
      band: scoreBand(score),
      matchedRules: ms.map((m) => m.ruleCode),
    });
  }

  let overall = weightTotal ? weightedSum / weightTotal : SCORING.BASE;
  let plotBonus = 0;
  let plotPenalty = 0;
  for (const m of bySubject.get('plot') ?? []) {
    if (m.effect === 'dosha') plotPenalty += SCORING.PLOT_DOSHA_POINTS * m.severity * m.weight;
    if (m.effect === 'shubh') plotBonus += SCORING.PLOT_SHUBH_POINTS * m.severity * m.weight;
  }
  overall += Math.min(plotBonus, SCORING.PLOT_SHUBH_CAP) - Math.min(plotPenalty, SCORING.PLOT_DOSHA_CAP);
  const majorDefects = matches.filter(
    (m) => m.effect === 'dosha' && m.severity >= SCORING.MAJOR_SEVERITY,
  );
  overall -= majorDefects.length * SCORING.MAJOR_DEFECT_PENALTY;

  return { overallScore: clamp(overall), subjectScores };
}
