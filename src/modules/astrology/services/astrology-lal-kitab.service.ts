import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { lalKitabChart } from '../engine/lal-kitab.engine';
import { LkChart } from '../interfaces/lal-kitab.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Lal Kitab chart and grammar facts for a saved profile. Pure maths, nothing stored. */
@Injectable()
export class AstrologyLalKitabService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async forProfile(user: AuthUser, profileId: string): Promise<LkChart> {
    const p = await this.profiles.findAccessible(user, profileId);
    return lalKitabChart({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      birthDateTime: p.birthDateTime,
    });
  }
}
