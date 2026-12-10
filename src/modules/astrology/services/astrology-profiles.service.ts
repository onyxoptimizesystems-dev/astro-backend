import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../../common/constants';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { BirthProfileView, CreateBirthProfileDto, UpdateBirthProfileDto } from '../dto';
import { localToUtc } from '../engine/time.utils';
import { AstrologyBirthProfile } from '../entities/astrology-birth-profile.entity';
import { PlacesService } from './places.service';

/** Birth fields resolved from a place id and a local date-time. */
type BirthFields = Pick<
  AstrologyBirthProfile,
  'birthDateTime' | 'birthUtc' | 'place' | 'latitude' | 'longitude' | 'timezone'
>;

/**
 * Saved birth profiles. The kundali, report and chat context are computed from these on every
 * request (nothing is stored), so an edit takes effect on the next read and a report link signed
 * before the edit renders the edited chart.
 */
@Injectable()
export class AstrologyProfilesService {
  constructor(
    @InjectRepository(AstrologyBirthProfile)
    private readonly profiles: Repository<AstrologyBirthProfile>,
    private readonly places: PlacesService,
  ) {}

  async create(user: AuthUser, dto: CreateBirthProfileDto): Promise<BirthProfileView> {
    const birth = await this.resolveBirth(dto.birthDateTime, dto.placeId);
    // The first profile saved as "self" becomes the user's own chart for Home.
    const isSelf =
      dto.relation === 'self' &&
      !(await this.profiles.exist({ where: { userId: user.id, isSelf: true } }));
    const saved = await this.profiles.save(
      this.profiles.create({
        userId: user.id,
        name: dto.name.trim(),
        relation: dto.relation,
        gender: dto.gender,
        ...birth,
        isSelf,
      }),
    );
    return this.toView(saved);
  }

  async list(user: AuthUser): Promise<BirthProfileView[]> {
    const rows = await this.profiles.find({
      where: { userId: user.id },
      order: { createdAt: 'ASC' },
    });
    return rows.map((r) => this.toView(r));
  }

  /** Changes any field; a new date, time or place recomputes the birth instant. */
  async update(user: AuthUser, id: string, dto: UpdateBirthProfileDto): Promise<BirthProfileView> {
    const p = await this.findEditable(user, id);
    if (dto.name !== undefined) p.name = dto.name.trim();
    if (dto.relation !== undefined) p.relation = dto.relation;
    if (dto.gender !== undefined) p.gender = dto.gender;
    if (dto.birthDateTime !== undefined || dto.placeId !== undefined) {
      Object.assign(
        p,
        await this.resolveBirth(dto.birthDateTime ?? p.birthDateTime, dto.placeId, p),
      );
    }
    return this.toView(await this.profiles.save(p));
  }

  /**
   * Hard delete: nothing else stores a profile id (kundali, Milan, reports and chat are computed
   * per request), and birth details are personal data that should not linger after removal.
   * Signed report links for it stop working because render() re-checks access.
   */
  async remove(user: AuthUser, id: string): Promise<{ deleted: true }> {
    const p = await this.findEditable(user, id);
    await this.profiles.delete({ id: p.id });
    return { deleted: true };
  }

  /** Marks one of the user's own profiles as their chart; any previous one is unmarked. */
  async setSelf(user: AuthUser, id: string): Promise<BirthProfileView> {
    const p = await this.profiles.findOne({ where: { id, userId: user.id } });
    if (!p) throw new NotFoundException('Birth profile not found');
    await this.profiles.manager.transaction(async (tx) => {
      await tx.update(AstrologyBirthProfile, { userId: user.id, isSelf: true }, { isSelf: false });
      await tx.update(AstrologyBirthProfile, { id: p.id }, { isSelf: true });
    });
    return this.toView({ ...p, isSelf: true } as AstrologyBirthProfile);
  }

  /** The user's own chart, or null when none is marked. */
  async findSelf(user: AuthUser): Promise<AstrologyBirthProfile | null> {
    return this.profiles.findOne({ where: { userId: user.id, isSelf: true } });
  }

  /** Owner (or admin/expert) only. Others get 404 so ids are not leaked. */
  async findAccessible(user: AuthUser, id: string): Promise<AstrologyBirthProfile> {
    const profile = await this.profiles.findOne({ where: { id } });
    const allowed =
      profile &&
      (profile.userId === user.id || user.role === UserRole.ADMIN || user.role === UserRole.EXPERT);
    if (!allowed) throw new NotFoundException('Birth profile not found');
    return profile;
  }

  /** Edit and delete: the owner or an admin. Experts may read a chart but not change it. */
  private async findEditable(user: AuthUser, id: string): Promise<AstrologyBirthProfile> {
    const profile = await this.profiles.findOne({ where: { id } });
    if (!profile || (profile.userId !== user.id && user.role !== UserRole.ADMIN))
      throw new NotFoundException('Birth profile not found');
    return profile;
  }

  /** Place (new id, or the profile's current one) + local time → stored birth fields. */
  private async resolveBirth(
    dateTime: string,
    placeId: string | undefined,
    current?: AstrologyBirthProfile,
  ): Promise<BirthFields> {
    let where: Pick<BirthFields, 'place' | 'latitude' | 'longitude' | 'timezone'>;
    if (placeId !== undefined || !current) {
      const place = placeId ? await this.places.findById(placeId) : null;
      if (!place) throw new BadRequestException('Choose a birthplace from the list');
      where = {
        place: [place.name, place.region].filter(Boolean).join(', ').slice(0, 160),
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
      };
    } else {
      const { place, latitude, longitude, timezone } = current;
      where = { place, latitude, longitude, timezone };
    }
    const local = dateTime.length === 16 ? `${dateTime}:00` : dateTime;
    const birthUtc = new Date(localToUtc(local, where.timezone));
    if (Number.isNaN(birthUtc.getTime()) || birthUtc.getTime() > Date.now()) {
      throw new BadRequestException('Birth date and time must be a real moment in the past');
    }
    return { ...where, birthDateTime: local, birthUtc };
  }

  private toView(p: AstrologyBirthProfile): BirthProfileView {
    const { id, name, relation, gender, birthDateTime, place, latitude, longitude, timezone } = p;
    return {
      id,
      name,
      relation,
      gender,
      birthDateTime,
      place,
      latitude,
      longitude,
      timezone,
      isSelf: !!p.isSelf,
    };
  }
}
