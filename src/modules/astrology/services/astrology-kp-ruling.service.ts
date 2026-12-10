import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DAILY_PANCHANG } from '../constants';
import { kpRulingPlanets } from '../engine/kp-ruling.engine';
import { localToUtc } from '../engine/time.utils';
import { KpRulingPlanets } from '../interfaces/kp.interface';
import { PlacesService } from './places.service';

/** KP Ruling Planets at a place and moment (default: now at Jaipur). Pure maths, nothing stored. */
@Injectable()
export class AstrologyKpRulingService {
  constructor(private readonly places: PlacesService) {}

  async at(placeId?: string, at?: string): Promise<KpRulingPlanets> {
    const id = placeId ?? DAILY_PANCHANG.defaultPlaceId;
    const place = await this.places.findById(id);
    if (!place) throw new NotFoundException(`Place ${id} not found`);
    const utcMs = at ? localToUtc(at, place.timezone) : Date.now();
    if (Number.isNaN(utcMs)) throw new BadRequestException(`Invalid time: ${at}`);
    return kpRulingPlanets({
      utcMs,
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone,
      place: { id: place.id, name: [place.name, place.region].filter(Boolean).join(', ') },
    });
  }
}
