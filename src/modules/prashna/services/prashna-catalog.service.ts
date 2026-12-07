import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { matchExcludedTopic } from '../engine/excluded-topic.matcher';
import { ExcludedTopic, PrashnaCategory } from '../interfaces/prashna.interface';
import { PRASHNA_CATEGORIES } from '../knowledge/prashna-categories.data';
import { PRASHNA_EXCLUDED_TOPICS } from '../knowledge/prashna-excluded-topics.data';

/** Question categories and the topics we don't answer (static, bilingual data). */
@Injectable()
export class PrashnaCatalogService {
  categories(): PrashnaCategory[] {
    return PRASHNA_CATEGORIES;
  }

  category(id: string): PrashnaCategory {
    const c = PRASHNA_CATEGORIES.find((x) => x.id === id);
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  excludedTopics(): ExcludedTopic[] {
    return PRASHNA_EXCLUDED_TOPICS.map(({ keywords: _keywords, ...t }) => t);
  }

  /** Declines a question that is clearly about a topic we don't answer, pointing elsewhere. */
  assertAllowed(question: string): void {
    const hit = matchExcludedTopic(question, PRASHNA_EXCLUDED_TOPICS);
    if (!hit) return;
    throw new UnprocessableEntityException(
      [`We don't answer questions about ${hit.title.toLowerCase()}. ${hit.reason}`, hit.redirect]
        .filter(Boolean)
        .join(' '),
    );
  }
}
