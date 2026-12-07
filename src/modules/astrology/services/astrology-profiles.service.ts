import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../../common/constants';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { BirthProfileView, CreateBirthProfileDto } from '../dto';
import { localToUtc } from '../engine/time.utils';
import { AstrologyBirthProfile } from '../entities/astrology-birth-profile.entity';
import { PlacesService } from './places.service';

@Injectable()
export class AstrologyProfilesService {
  constructor(
    @InjectRepository(AstrologyBirthProfile)
    private readonly profiles: Repository<AstrologyBirthProfile>,
    private readonly places: PlacesService,
  ) {}

  async create(user: AuthUser, dto: CreateBirthProfileDto): Promise<BirthProfileView> {
    const place = await this.places.findById(dto.placeId);
    if (!place) throw new BadRequestException('Choose a birthplace from the list');
    const local = dto.birthDateTime.length === 16 ? `${dto.birthDateTime}:00` : dto.birthDateTime;
    const birthUtc = new Date(localToUtc(local, place.timezone));
    if (Number.isNaN(birthUtc.getTime()) || birthUtc.getTime() > Date.now()) {
      throw new BadRequestException('Birth date and time must be a real moment in the past');
    }
    const saved = await this.profiles.save(
      this.profiles.create({
        userId: user.id,
        name: dto.name.trim(),
        relation: dto.relation,
        gender: dto.gender,
        birthDateTime: local,
        birthUtc,
        place: [place.name, place.region].filter(Boolean).join(', ').slice(0, 160),
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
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

  /** Owner (or admin/expert) only. Others get 404 so ids are not leaked. */
  async findAccessible(user: AuthUser, id: string): Promise<AstrologyBirthProfile> {
    const profile = await this.profiles.findOne({ where: { id } });
    const allowed =
      profile &&
      (profile.userId === user.id || user.role === UserRole.ADMIN || user.role === UserRole.EXPERT);
    if (!allowed) throw new NotFoundException('Birth profile not found');
    return profile;
  }

  private toView(p: AstrologyBirthProfile): BirthProfileView {
    const { id, name, relation, gender, birthDateTime, place, latitude, longitude, timezone } = p;
    return { id, name, relation, gender, birthDateTime, place, latitude, longitude, timezone };
  }
}
