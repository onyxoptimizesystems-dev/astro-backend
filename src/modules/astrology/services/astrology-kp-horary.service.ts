import { BadRequestException, Injectable } from '@nestjs/common';
import { KpHoraryQueryDto } from '../dto';
import { kpHorary } from '../engine/kp-horary.engine';
import { KpHorary } from '../interfaces/kp.interface';
import { KP_HORARY_RELATIONS, KP_HORARY_TOPICS } from '../knowledge/kp-horary.data';
import { AstrologyKpRulingService } from './astrology-kp-ruling.service';

/** KP horary by number 1–249, judged at the device location (or a place id) and now. Pure maths, nothing stored. */
@Injectable()
export class AstrologyKpHoraryService {
  constructor(private readonly ruling: AstrologyKpRulingService) {}

  async judge(query: KpHoraryQueryDto): Promise<KpHorary> {
    const topic = KP_HORARY_TOPICS.find((t) => t.matter === query.topic);
    const relation = KP_HORARY_RELATIONS.find((r) => r.key === (query.relation ?? 'self'));
    if (!topic || !relation) throw new BadRequestException('Unknown topic or relation');
    const { place, utcMs } = await this.ruling.judgement(query);
    const horary = kpHorary({
      number: query.number,
      topic,
      relation,
      utcMs,
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone,
      place: { id: place.id, name: place.name },
    });
    if (!horary)
      throw new BadRequestException(
        'This number’s lagna does not rise at this latitude; try another number.',
      );
    return horary;
  }
}
