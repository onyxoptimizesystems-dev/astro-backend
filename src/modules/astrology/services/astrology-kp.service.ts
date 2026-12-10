import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { kpChart } from '../engine/kp.engine';
import { kpPromise, kpPromises } from '../engine/kp-promise.engine';
import { kpTimeline } from '../engine/kp-timeline.engine';
import { KpChart, KpPromises, KpTimeline } from '../interfaces/kp.interface';
import { KP_HOUSE_GROUPS } from '../knowledge/kp-house-groups.data';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Krishnamurti Paddhati chart and promises for a saved profile. Pure maths, nothing stored. */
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

  /** Promise of each life matter from its cusp sub lord. */
  async promises(user: AuthUser, profileId: string): Promise<KpPromises> {
    return kpPromises(await this.forProfile(user, profileId), KP_HOUSE_GROUPS);
  }

  /** Dasa › bhukti › antara windows for one matter, from now on. */
  async timeline(user: AuthUser, profileId: string, matter: string): Promise<KpTimeline> {
    const p = await this.profiles.findAccessible(user, profileId);
    const group = KP_HOUSE_GROUPS.find((g) => g.matter === matter);
    if (!group) throw new BadRequestException(`Unknown matter: ${matter}`);
    const chart = await this.forProfile(user, profileId);
    return kpTimeline({
      chart,
      group,
      status: kpPromise(chart, group).status,
      birthMs: p.birthUtc.getTime(),
      nowMs: Date.now(),
      timeZone: p.timezone,
    });
  }
}
