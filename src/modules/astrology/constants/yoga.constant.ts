/**
 * Books the kundali yogas and doshas cite. The owner wants every rule tied to a book page; until
 * the books are on hand, rules cite the chapter and carry `note: SOURCE_TO_CONFIRM`.
 */
export const BPHS_BOOK = 'Brihat Parashara Hora Shastra (tr. R. Santhanam)';
export const PHALADEEPIKA_BOOK = 'Phaladeepika (Mantreswara)';
/** For doshas that come from later almanac practice, not a classical verse. */
export const TRADITION_SOURCE = 'Popular almanac tradition';
export const SOURCE_TO_CONFIRM = 'Verse and page to confirm in expert review';
export const SOURCE_TO_CONFIRM_HI = 'श्लोक और पृष्ठ की पुष्टि विशेषज्ञ समीक्षा में शेष';

/** Benefics for the lunar yogas (Adhi, Amala). The Moon is left out of its own yogas. */
export const YOGA_BENEFICS = ['Me', 'Ju', 'Ve'] as const;
/** Grahas counted around the Moon (Sunapha…) and the Sun (Vesi…): no nodes, no luminaries. */
export const YOGA_TARA_GRAHAS = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'] as const;

/** Sade Sati / Dhaiya search: step and merge gap, in days. */
export const SATURN_PERIOD_SEARCH = {
  stepDays: 5,
  /** A Saturn stay that ends and restarts within this many days (retrograde) counts as one. */
  mergeGapDays: 400,
  /** Lifetime searched from birth, in years. */
  years: 100,
};

/** Words for the {dignityText} placeholder in yoga reasons. */
export const DIGNITY_WORDS: Record<string, { en: string; hi: string }> = {
  exalted: { en: 'exaltation', hi: 'उच्च' },
  own: { en: 'own', hi: 'स्वराशि' },
  friendly: { en: "a friend's", hi: 'मित्र' },
  neutral: { en: 'a neutral', hi: 'सम' },
  enemy: { en: "an enemy's", hi: 'शत्रु' },
  debilitated: { en: 'debilitation', hi: 'नीच' },
};

/** Words for the {kind} placeholder when two house lords are linked. */
export const LINK_WORDS: Record<string, { en: string; hi: string }> = {
  exchange: { en: 'exchange signs', hi: 'परस्पर राशि परिवर्तन करते हैं' },
  conjunction: { en: 'sit together', hi: 'एक साथ स्थित हैं' },
  aspect: { en: 'aspect each other', hi: 'एक-दूसरे को देखते हैं' },
};
