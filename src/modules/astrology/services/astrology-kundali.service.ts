import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { buildKundali } from '../engine/kundali.builder';
import { Kundali } from '../interfaces/kundali.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Computes the kundali for a saved profile. The maths is pure and fast, so nothing is stored. */
@Injectable()
export class AstrologyKundaliService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async forProfile(user: AuthUser, profileId: string): Promise<Kundali> {
    const p = await this.profiles.findAccessible(user, profileId);
    return buildKundali({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
    });
  }
}
