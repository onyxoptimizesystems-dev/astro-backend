export enum UserRole {
  USER = 'user',
  EXPERT = 'expert',
  ADMIN = 'admin',
}

/** App modules from the build plan. Each ships independently. */
export enum AppModuleName {
  VASTU = 'vastu',
  PRASHNA = 'prashna',
  SAMUDRIK = 'samudrik',
  HAST_REKHA = 'hast_rekha',
  ASTROLOGY = 'astrology',
}

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

export const QUEUES = {
  VASTU_ANALYSIS: 'vastu-analysis',
  VASTU_PARSE: 'vastu-parse',
} as const;

export const DISCLAIMER_EN =
  'For guidance and spiritual purposes only. This is a traditional interpretation, not a ' +
  'scientific, structural, medical, legal or financial assessment. Consult a qualified ' +
  'architect before any structural change.';
