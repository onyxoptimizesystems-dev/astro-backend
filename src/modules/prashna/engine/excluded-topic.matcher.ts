/**
 * Finds whether a typed question is clearly about a topic we don't answer. Pure.
 * ASCII keywords match whole words; phrases and Hindi keywords match as substrings.
 */
import type { ExcludedTopicData } from '../knowledge/prashna-excluded-topics.data';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function matchExcludedTopic(question: string, topics: ExcludedTopicData[]): ExcludedTopicData | null {
  const text = question.toLowerCase().replace(/\s+/g, ' ');
  return (
    topics.find((t) =>
      t.keywords.some((k) =>
        /^[a-z]+$/.test(k) ? new RegExp(`\\b${escape(k)}\\b`).test(text) : text.includes(k.toLowerCase()),
      ),
    ) ?? null
  );
}
