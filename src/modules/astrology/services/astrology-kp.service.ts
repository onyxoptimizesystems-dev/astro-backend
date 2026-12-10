import { BadRequestException, Injectable } from '@nestjs/common';
import { KP_RECTIFY } from '../constants';
import { KpRectifyQueryDto } from '../dto';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { kpChart } from '../engine/kp.engine';
import { kpPromise, kpPromises } from '../engine/kp-promise.engine';
import { kpTimeline } from '../engine/kp-timeline.engine';
import { kpRectify } from '../engine/kp-rectify.engine';
import { KpChart, KpPromises, KpRectification, KpTimeline } from '../interfaces/kp.interface';
import { KP_HOUSE_GROUPS } from '../knowledge/kp-house-groups.data';
import { AstrologyKpRulingService } from './astrology-kp-ruling.service';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Krishnamurti Paddhati chart, promises, timing and birth-time check for a saved profile. Pure maths, nothing stored. */
@Injectable()
export class AstrologyKpService {
  constructor(
    private readonly profiles: AstrologyProfilesService,
    private readonly ruling: AstrologyKpRulingService,
  ) {}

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

  /**
   * Birth-time check by Ruling Planets at the moment of asking: judged at the device location
   * (or a place id), else at the birthplace. Suggests times only; the profile is not changed.
   */
  async rectify(
    user: AuthUser,
    profileId: string,
    query: KpRectifyQueryDto,
  ): Promise<KpRectification> {
    const p = await this.profiles.findAccessible(user, profileId);
    const judgement = await this.ruling.at(query, {
      id: '',
      name: p.place,
      latitude: p.latitude,
      longitude: p.longitude,
      timezone: p.timezone,
    });
    return kpRectify({
      profileId: p.id,
      name: p.name,
      birthDateTime: p.birthDateTime,
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
      windowMinutes: query.windowMinutes ?? KP_RECTIFY.windowMinutes,
      judgement,
    });
  }
}
