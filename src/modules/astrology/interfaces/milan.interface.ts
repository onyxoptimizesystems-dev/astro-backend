import type { KootaKey, MilanBand, MilanRole } from '../constants';

/** One person's Moon-based traits that Guna Milan compares. */
export interface MilanPerson {
  role: MilanRole;
  profileId: string;
  name: string;
  moonSign: string;
  nakshatra: string;
  nakshatraPada: number;
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  /** Lord of the Moon sign, e.g. "Mars". */
  moonSignLord: string;
  manglik: boolean;
  manglikNote: string;
}

export interface Koota {
  key: KootaKey;
  name: string;
  meaning: string;
  max: number;
  points: number;
  /** The compared value for each person, e.g. "Deva" / "Rakshasa". */
  boy: string;
  girl: string;
  /** Why it scored this, in one sentence. */
  note: string;
}

export interface MilanDosha {
  name: string;
  present: boolean;
  /** Present but reduced by a classical exception. */
  cancelled: boolean;
  note: string;
}

export interface Milan {
  boy: MilanPerson;
  girl: MilanPerson;
  kootas: Koota[];
  total: number;
  max: number;
  verdict: Pick<MilanBand, 'band' | 'label' | 'text'>;
  doshas: MilanDosha[];
  notes: string[];
}
