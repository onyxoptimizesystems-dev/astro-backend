import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DAILY_PANCHANG, KP_RULING } from '../constants';
import { KpRulingQueryDto } from '../dto';
import { kpRulingPlanets } from '../engine/kp-ruling.engine';
import { localToUtc, zoneFromLongitude } from '../engine/time.utils';
import { KpRulingPlanets } from '../interfaces/kp.interface';
import { PlacesService } from './places.service';

interface JudgedPlace {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * KP Ruling Planets where and when the question is judged: the device location if sent (named
 * after the nearest known place), else a place id, else Jaipur; now unless a time is given.
 * Pure maths, nothing stored.
 */
@Injectable()
export class AstrologyKpRulingService {
  constructor(private readonly places: PlacesService) {}

  async at(query: KpRulingQueryDto): Promise<KpRulingPlanets> {
    const place = await this.resolvePlace(query);
    const utcMs = query.at ? localToUtc(query.at, place.timezone) : Date.now();
    if (Number.isNaN(utcMs)) throw new BadRequestException(`Invalid time: ${query.at}`);
    return kpRulingPlanets({
      utcMs,
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone,
      place: { id: place.id, name: place.name },
    });
  }

  private async resolvePlace(q: KpRulingQueryDto): Promise<JudgedPlace> {
    const label = (p: { name: string; region?: string | null }) =>
      [p.name, p.region].filter(Boolean).join(', ');
    if (q.latitude !== undefined && q.longitude !== undefined) {
      const near = await this.places.nearest(
        q.latitude,
        q.longitude,
        KP_RULING.nearestPlaceDegrees,
      );
      return {
        id: near?.id ?? '',
        name: near ? label(near) : 'Your location',
        latitude: q.latitude,
        longitude: q.longitude,
        timezone: near?.timezone ?? zoneFromLongitude(q.longitude),
      };
    }
    const id = q.placeId ?? DAILY_PANCHANG.defaultPlaceId;
    const place = await this.places.findById(id);
    if (!place) throw new NotFoundException(`Place ${id} not found`);
    return { ...place, name: label(place) };
  }
}
