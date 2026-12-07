import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { kpChart } from '../engine/kp.engine';
import { KpChart } from '../interfaces/kp.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Krishnamurti Paddhati chart for a saved profile. Pure maths, nothing stored. */
@Injectable()
export class AstrologyKpService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async forProfile(user: AuthUser, profileId: string): Promise<KpChart> {
    const p = await this.profiles.findAccessible(user, profileId);
    return kpChart({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
    });
  }
}
