import type { CategoryInsight } from '../../interfaces/prashna.interface';
import { courtInsight } from './court.insight';
import { healthInsight } from './health.insight';
import { InsightInput } from './insight.utils';
import { lostInsight } from './lost.insight';
import { marriageInsight } from './marriage.insight';
import { missingInsight } from './missing.insight';
import { waterInsight } from './water.insight';

export type { InsightInput } from './insight.utils';

/** Category id → panel builder. A new panel is one file plus one entry here. */
export const CATEGORY_INSIGHTS: Record<string, (i: InsightInput) => CategoryInsight> = {
  lost: lostInsight,
  missing: missingInsight,
  marriage: marriageInsight,
  court: courtInsight,
  health: healthInsight,
  water: waterInsight,
};

export const categoryInsight = (categoryId: string, i: InsightInput): CategoryInsight | null =>
  CATEGORY_INSIGHTS[categoryId]?.(i) ?? null;
