import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { VARSHPHAL } from '../constants';
import { currentVarshaYear, varshphal } from '../engine/varshphal.engine';
import { Varshphal } from '../interfaces/varshphal.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Tajika annual chart for a saved profile. Pure maths, nothing stored. */
@Injectable()
export class AstrologyVarshphalService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async forProfile(user: AuthUser, profileId: string, year?: number): Promise<Varshphal> {
    const p = await this.profiles.findAccessible(user, profileId);
    const birthUtcMs = p.birthUtc.getTime();
    const first = p.birthUtc.getUTCFullYear();
    const y = year ?? currentVarshaYear(birthUtcMs, Date.now());
    if (y < first || y > first + VARSHPHAL.maxAge) {
      throw new BadRequestException(
        `year must be between ${first} and ${first + VARSHPHAL.maxAge}`,
      );
    }
    return varshphal(
      {
        profileId: p.id,
        name: p.name,
        birthUtcMs,
        latitude: p.latitude,
        longitude: p.longitude,
        timeZone: p.timezone,
      },
      y,
    );
  }
}
