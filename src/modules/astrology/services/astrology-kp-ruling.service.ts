import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DAILY_PANCHANG, KP_RULING } from '../constants';
import { KpRulingQueryDto } from '../dto';
import { kpRulingPlanets } from '../engine/kp-ruling.engine';
import { localToUtc, zoneFromLongitude } from '../engine/time.utils';
import { KpRulingPlanets } from '../interfaces/kp.interface';
import { PlacesService } from './places.service';

export interface JudgedPlace {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * KP Ruling Planets where and when the question is judged: the device location if sent (named
 * after the nearest known place), else a place id, else the caller's fallback or Jaipur; now
 * unless a time is given.
 * Pure maths, nothing stored.
 */
@Injectable()
export class AstrologyKpRulingService {
  constructor(private readonly places: PlacesService) {}

  /** `fallback` replaces Jaipur when neither a location nor a place id is sent. */
  async at(query: KpRulingQueryDto, fallback?: JudgedPlace): Promise<KpRulingPlanets> {
    const { place, utcMs } = await this.judgement(query, fallback);
    return kpRulingPlanets({
      utcMs,
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone,
      place: { id: place.id, name: place.name },
    });
  }

  /** Where and when a question is judged: the resolved place and the UTC moment. */
  async judgement(
    query: KpRulingQueryDto,
    fallback?: JudgedPlace,
  ): Promise<{ place: JudgedPlace; utcMs: number }> {
    const place = await this.resolvePlace(query, fallback);
    const utcMs = query.at ? localToUtc(query.at, place.timezone) : Date.now();
    if (Number.isNaN(utcMs)) throw new BadRequestException(`Invalid time: ${query.at}`);
    return { place, utcMs };
  }

  private async resolvePlace(q: KpRulingQueryDto, fallback?: JudgedPlace): Promise<JudgedPlace> {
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
    if (!q.placeId && fallback) return fallback;
    const id = q.placeId ?? DAILY_PANCHANG.defaultPlaceId;
    const place = await this.places.findById(id);
    if (!place) throw new NotFoundException(`Place ${id} not found`);
    return { ...place, name: label(place) };
  }
}
