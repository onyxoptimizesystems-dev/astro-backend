import type { MuhuratActivity } from '../knowledge/muhurat-rules.data';

export type MuhuratVerdict = 'excellent' | 'good' | 'fair' | 'avoid';
export type MuhuratCheckStatus = 'good' | 'neutral' | 'avoid';
export type MuhuratCheckKey = 'weekday' | 'tithi' | 'nakshatra' | 'sunSign' | 'month' | 'adhikMaas' | 'bhoomiShayan';

/** One rule applied to one day. */
export interface MuhuratCheck {
  key: MuhuratCheckKey;
  status: MuhuratCheckStatus;
  label: string;
  labelHi: string;
  detail: string;
  detailHi: string;
}

/** Panchang of a day with display names (taken at local sunrise). */
export interface MuhuratPanchang {
  vara: string;
  varaHi: string;
  /** e.g. "Shukla Panchami". */
  tithi: string;
  tithiHi: string;
  /** 1–30 from Shukla Pratipada. */
  tithiNumber: number;
  paksha: 'shukla' | 'krishna';
  nakshatra: string;
  nakshatraHi: string;
  nakshatraNumber: number;
  yoga: string;
  yogaHi: string;
  lunarMonth: string;
  lunarMonthHi: string;
  adhikMaas: boolean;
  sunSign: string;
  sunSignHi: string;
  sunrise: string | null;
  sunset: string | null;
  rahuKaal: { start: string; end: string } | null;
  /** Local HH:MM the tithi changes, when that happens before sunset. */
  tithiEndsAt: string | null;
  /** Local HH:MM the nakshatra changes, when that happens before sunset. */
  nakshatraEndsAt: string | null;
}

export interface MuhuratDay {
  /** YYYY-MM-DD. */
  date: string;
  verdict: MuhuratVerdict;
  /** 0–100, higher is better. */
  score: number;
  panchang: MuhuratPanchang;
  checks: MuhuratCheck[];
}

export interface MuhuratActivityInfo {
  key: MuhuratActivity;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  tips: string[];
  tipsHi: string[];
  source: { book: string; pages: string };
}

export interface MuhuratPlace {
  name: string | null;
  lat: number;
  lon: number;
  tzOffsetMinutes: number;
}

export interface MuhuratResult {
  activity: MuhuratActivityInfo;
  place: MuhuratPlace;
  from: string;
  to: string;
  days: MuhuratDay[];
  counts: Record<MuhuratVerdict, number>;
  disclaimer: string;
}
