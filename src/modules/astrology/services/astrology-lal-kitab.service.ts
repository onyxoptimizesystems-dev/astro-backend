import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { LkCorrectionQueryDto, LkMakaanQueryDto } from '../dto';
import { GrahaCode } from '../constants';
import { lalKitabLife } from '../engine/lal-kitab-life.engine';
import { lalKitabCorrection } from '../engine/lal-kitab-correction.engine';
import { lalKitabMakaan } from '../engine/lal-kitab-makaan.engine';
import { lalKitabMind } from '../engine/lal-kitab-mind.engine';
import { lalKitabPredictions } from '../engine/lal-kitab-predictions.engine';
import { lalKitabRemedies } from '../engine/lal-kitab-remedies.engine';
import { lalKitabVarshphal } from '../engine/lal-kitab-varshphal.engine';
import { lalKitabChart } from '../engine/lal-kitab.engine';
import {
  LkChart,
  LkLife,
  LkCorrection,
  LkLifeAnswer,
  LkMakaan,
  LkMind,
  LkPredictions,
  LkRemedies,
  LkVarshphal,
} from '../interfaces/lal-kitab.interface';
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
      timeZone: p.timezone,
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

  /** P4 varshphal for a year of life (default: the one running now). */
  async varshphal(user: AuthUser, profileId: string, age?: number): Promise<LkVarshphal> {
    const p = await this.profiles.findAccessible(user, profileId);
    return lalKitabVarshphal({
      birth: await this.forProfile(user, profileId),
      birthDateTime: p.birthDateTime,
      today: new Date(),
      age,
    });
  }

  /** P5 combinations (planets sharing a house) and life areas. */
  async life(user: AuthUser, profileId: string): Promise<LkLife> {
    const p = await this.profiles.findAccessible(user, profileId);
    return lalKitabLife(await this.forProfile(user, profileId), p.gender ?? undefined);
  }

  /** P6 makaan: what the chart says about the home, read with the person's house answers. */
  async makaan(user: AuthUser, profileId: string, q: LkMakaanQueryDto): Promise<LkMakaan> {
    return lalKitabMakaan(await this.forProfile(user, profileId), {
      door: q.door,
      corners: q.corners,
      shape: q.shape,
      beams: q.beams,
      rooms: q.rooms?.map((r) => {
        const [length, width] = r.split('x').map(Number);
        return { length, width };
      }),
      signs: q.signs,
    });
  }

  /** P8 mind profile: the brain houses the chart's occupied houses bring out. */
  async mind(user: AuthUser, profileId: string): Promise<LkMind> {
    return lalKitabMind(await this.forProfile(user, profileId));
  }

  /** P7 chart correction: checks the chart (and the lagna moved ±3 signs) against life and palm answers. */
  async correction(
    user: AuthUser,
    profileId: string,
    q: LkCorrectionQueryDto,
  ): Promise<LkCorrection> {
    const life = Object.fromEntries(
      (q.life ?? []).map((x) => x.split(':') as [GrahaCode, LkLifeAnswer]),
    ) as Partial<Record<GrahaCode, LkLifeAnswer>>;
    return lalKitabCorrection(await this.forProfile(user, profileId), {
      life,
      marks: q.marks,
      line: q.line,
    });
  }
}
