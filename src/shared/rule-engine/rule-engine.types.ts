import type { RulesLogic } from 'json-logic-js';

export type RuleEffect = 'dosha' | 'shubh' | 'neutral';

export interface RuleSource {
  book: string;
  page?: number;
  chapter?: string;
  note?: string;
}

/** A rule as the engine sees it — same shape for every module (Vastu, Prashna, ...). */
export interface EngineRule {
  id: string;
  code: string;
  scope: string;
  condition: RulesLogic;
  effect: RuleEffect;
  severity: number; // 1..5
  weight: number;
  priority: number; // higher = more specific, wins conflicts
  conflictKey?: string | null;
  resultEn: string;
  resultHi?: string | null;
  remedyCodes: string[];
  source: RuleSource;
  version: number;
}

/** One thing rules are evaluated against: a room, the plot, the entrance, a planet... */
export interface RuleSubject {
  id: string;
  label: string;
  scope: string;
  facts: Record<string, unknown>;
}

export interface RuleMatch {
  ruleId: string;
  ruleCode: string;
  ruleVersion: number;
  subjectId: string;
  subjectLabel: string;
  scope: string;
  effect: RuleEffect;
  severity: number;
  weight: number;
  resultEn: string;
  resultHi?: string | null;
  remedyCodes: string[];
  source: RuleSource;
}

export interface RuleTrace {
  evaluated: number;
  matched: number;
  suppressedByConflict: string[]; // rule codes overridden by a more specific rule
  invalid: { ruleCode: string; error: string }[];
}
