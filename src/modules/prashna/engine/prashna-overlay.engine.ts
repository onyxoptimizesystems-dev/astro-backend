/**
 * P4 overlays (PKV): the sutras and the badhaka house. They only add reasons through the seed
 * rules — they never decide the verdict on their own. Pure — no Nest, DB or HTTP.
 */
import { GRAHAS, GrahaCode, NAKSHATRA_SPAN } from '../../astrology/constants';
import { BADHAKA_HOUSE, SutraResult } from '../constants';
import { PrashnaChart } from '../interfaces/prashna.interface';
import { aspectsHouse } from './house-strength.engine';
import { lordOfHouse, signType } from './prashna-chart.engine';

/**
 * Adhipa sutra (PKV p.150): the lagna lord and the aroodha lord the same or friends = clear
 * ("jeeva"); either an enemy of the other = serious obstacles ("mrityu", never said that way);
 * otherwise obstacles ("roga"). Natural friendship, both ways.
 */
export function lordsSutra(a: GrahaCode, b: GrahaCode): SutraResult {
  if (a === b) return 'clear';
  if (GRAHAS[a].enemies.includes(b) || GRAHAS[b].enemies.includes(a)) return 'serious';
  if (GRAHAS[a].friends.includes(b) && GRAHAS[b].friends.includes(a)) return 'clear';
  return 'obstacles';
}

/**
 * Nakshatra sutra (PKV p.150): count from the lagna's nakshatra to the querent's birth nakshatra
 * and divide by 3 — remainder 1 clear, 2 obstacles, 0 serious obstacles.
 */
export function nakshatraSutra(lagnaLongitude: number, birthNakshatra: number): SutraResult {
  const lagnaNak = Math.floor(lagnaLongitude / NAKSHATRA_SPAN);
  const count = ((birthNakshatra - lagnaNak + 27) % 27) + 1;
  return count % 3 === 1 ? 'clear' : count % 3 === 2 ? 'obstacles' : 'serious';
}

/**
 * Badhaka (PKV p.270-271): the 11th from a movable lagna, the 9th from a fixed one, the 7th from a
 * dual one. Its lord joining or aspecting the lagna or the lagna lord shows a hidden obstacle.
 * (The book's curse and deity readings behind it are left out.)
 */
export function badhakaOf(c: PrashnaChart) {
  const house = BADHAKA_HOUSE[signType(c.ascSign)];
  const lord = lordOfHouse(c, house);
  const L = c.grahas[lordOfHouse(c, 1)];
  const B = c.grahas[lord];
  const onLagna = B.house === 1 || aspectsHouse(c, lord, 1) || B.sign === L.sign || aspectsHouse(c, lord, L.house);
  return { house, lord, onLagna };
}
