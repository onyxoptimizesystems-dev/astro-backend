export type PadaSide = 'N' | 'E' | 'S' | 'W';

export interface EntrancePada {
  code: string; // e.g. N4
  side: PadaSide;
  index: number; // 1..8
  deity: string;
}

/**
 * The 32 outer padas of the Vastu Purusha Mandala, 8 per side, ordered
 * clockwise: East runs NE→SE, South SE→SW, West SW→NW, North NW→NE.
 * Whether a pada is favourable for a door is decided by rules, not here.
 */
const SIDES: Record<PadaSide, string[]> = {
  E: ['Shikhi', 'Parjanya', 'Jayanta', 'Indra', 'Surya', 'Satya', 'Bhrisha', 'Antariksha'],
  S: ['Anila', 'Pusha', 'Vitatha', 'Grihakshata', 'Yama', 'Gandharva', 'Bhringaraja', 'Mriga'],
  W: ['Pitra', 'Dauvarika', 'Sugriva', 'Pushpadanta', 'Varuna', 'Asura', 'Shosha', 'Papayakshma'],
  N: ['Roga', 'Naga', 'Mukhya', 'Bhallata', 'Soma', 'Bhujaga', 'Aditi', 'Diti'],
};

export const ENTRANCE_PADAS: readonly EntrancePada[] = (['E', 'S', 'W', 'N'] as PadaSide[]).flatMap(
  (side) => SIDES[side].map((deity, i) => ({ code: `${side}${i + 1}`, side, index: i + 1, deity })),
);

export const findPada = (side: PadaSide, index: number): EntrancePada =>
  ENTRANCE_PADAS.find((p) => p.side === side && p.index === index)!;
