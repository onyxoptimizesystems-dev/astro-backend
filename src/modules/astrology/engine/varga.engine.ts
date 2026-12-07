/**
 * Divisional (varga) signs from the rule table in constants/varga.constant.ts. Pure.
 */
import {
  SIGN_ELEMENT,
  SIGN_MODALITY,
  SignGroup,
  VargaInfo,
  VargaStart,
  VARGAS,
} from '../constants';
import { norm360 } from './ephemeris.engine';

/** Sign number wrapped into 1..12. */
const wrap = (n: number) => ((((n - 1) % 12) + 12) % 12) + 1;

function groupOf(sign: number, by: 'all' | 'parity' | 'modality' | 'element'): SignGroup | 'all' {
  switch (by) {
    case 'parity':
      return sign % 2 === 1 ? 'odd' : 'even';
    case 'modality':
      return SIGN_MODALITY[(sign - 1) % 3];
    case 'element':
      return SIGN_ELEMENT[(sign - 1) % 4];
    default:
      return 'all';
  }
}

const firstSign = (start: VargaStart, sign: number) =>
  'rel' in start ? wrap(sign + start.rel) : start.abs;

/** Sign (1..12) a sidereal longitude falls in, in the given varga. */
export function vargaSign(varga: VargaInfo, longitude: number): number {
  const lon = norm360(longitude);
  const sign = Math.floor(lon / 30) + 1;
  const deg = lon % 30;
  const rule = varga.rule;

  if (rule.kind === 'ranged') {
    const ranges = sign % 2 === 1 ? rule.odd : rule.even;
    return (ranges.find(([upTo]) => deg < upTo) ?? ranges[ranges.length - 1])[1];
  }
  const part = Math.min(Math.floor(deg / (30 / rule.division)), rule.division - 1);
  const start = rule.first[groupOf(sign, rule.by)];
  if (!start) throw new Error(`Varga ${varga.code} has no start for sign ${sign}`);
  return wrap(firstSign(start, sign) + part * (rule.step ?? 1));
}

export const vargaByCode = (code: string) => VARGAS.find((v) => v.code === code);
