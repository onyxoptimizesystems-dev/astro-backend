import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { lalKitabPredictions } from '../engine/lal-kitab-predictions.engine';
import { lalKitabRemedies } from '../engine/lal-kitab-remedies.engine';
import { lalKitabChart } from '../engine/lal-kitab.engine';
import { LkChart, LkPredictions, LkRemedies } from '../interfaces/lal-kitab.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Lal Kitab chart, grammar facts and readings for a saved profile. Pure maths, nothing stored. */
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

  /** P2 readings, composed from the chart facts. */
  async predictions(user: AuthUser, profileId: string): Promise<LkPredictions> {
    return lalKitabPredictions(await this.forProfile(user, profileId));
  }

  /** P3 remedies chosen from the catalogue for this chart. */
  async remedies(user: AuthUser, profileId: string): Promise<LkRemedies> {
    return lalKitabRemedies(await this.forProfile(user, profileId));
  }
}
