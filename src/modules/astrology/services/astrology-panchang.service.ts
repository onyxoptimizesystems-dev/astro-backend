import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DAILY_PANCHANG } from '../constants';
import { dailyPanchang } from '../engine/daily-panchang.engine';
import { localToUtc, zoneDate } from '../engine/time.utils';
import { DailyPanchang } from '../interfaces/birth-details.interface';
import { PlacesService } from './places.service';

/** Today's (or a given day's) panchang and Rahu Kaal at a place. */
@Injectable()
export class AstrologyPanchangService {
  constructor(private readonly places: PlacesService) {}

  async forDay(date?: string, placeId?: string): Promise<DailyPanchang> {
    const id = placeId ?? DAILY_PANCHANG.defaultPlaceId;
    const place = await this.places.findById(id);
    if (!place) throw new NotFoundException(`Place ${id} not found`);
    const day = date ?? zoneDate(Date.now(), place.timezone);
    this.assertDate(day, place.timezone);
    return dailyPanchang({
      date: day,
      placeId: place.id,
      location: [place.name, place.region].filter(Boolean).join(', '),
      latitude: place.latitude,
      longitude: place.longitude,
      timeZone: place.timezone,
    });
  }

  /** Date.UTC rolls 2026-02-31 over to March; reject anything that does not round-trip. */
  private assertDate(date: string, timeZone: string): void {
    const ms = localToUtc(`${date}T12:00`, timeZone);
    if (Number.isNaN(ms) || zoneDate(ms, timeZone) !== date) {
      throw new BadRequestException(`Invalid date: ${date}`);
    }
  }
}
