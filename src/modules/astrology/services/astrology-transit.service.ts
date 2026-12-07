import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { transitAt } from '../engine/transit.engine';
import { localToUtc, zoneDate } from '../engine/time.utils';
import { Transit } from '../interfaces/birth-details.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Gochar for a saved profile: today's (or a given day's) grahas in the native's houses. */
@Injectable()
export class AstrologyTransitService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async forProfile(user: AuthUser, profileId: string, date?: string): Promise<Transit> {
    const p = await this.profiles.findAccessible(user, profileId);
    return transitAt({
      profileId: p.id,
      birthUtcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
      atMs: date ? this.noonAt(date, p.timezone) : Date.now(),
    });
  }

  private noonAt(date: string, timeZone: string): number {
    const ms = localToUtc(`${date}T12:00`, timeZone);
    // Date.UTC rolls 2026-02-31 over to March; reject anything that does not round-trip.
    if (Number.isNaN(ms) || zoneDate(ms, timeZone) !== date) {
      throw new BadRequestException(`Invalid date: ${date}`);
    }
    return ms;
  }
}
