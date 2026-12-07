import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { AstrologyBirthProfile } from '../entities/astrology-birth-profile.entity';
import { buildKundali } from '../engine/kundali.builder';
import { kundliMilan, MilanSide } from '../engine/milan.engine';
import { Milan } from '../interfaces/milan.interface';
import { AstrologyProfilesService } from './astrology-profiles.service';

/** Kundli Milan between two saved profiles the user can see. Computed on demand, not stored. */
@Injectable()
export class AstrologyMilanService {
  constructor(private readonly profiles: AstrologyProfilesService) {}

  async match(user: AuthUser, boyProfileId: string, girlProfileId: string): Promise<Milan> {
    if (boyProfileId === girlProfileId) {
      throw new BadRequestException('Choose two different profiles');
    }
    const [boy, girl] = await Promise.all([
      this.profiles.findAccessible(user, boyProfileId),
      this.profiles.findAccessible(user, girlProfileId),
    ]);
    return kundliMilan(this.side(boy), this.side(girl));
  }

  private side(p: AstrologyBirthProfile): MilanSide {
    const k = buildKundali({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
    });
    const manglik = k.doshas.find((d) => d.name === 'Manglik');
    return {
      profileId: p.id,
      name: p.name,
      moonLongitude: k.planets.find((x) => x.code === 'Mo')!.longitude,
      manglik: manglik?.present ?? false,
      manglikNote: manglik?.note ?? '',
    };
  }
}
