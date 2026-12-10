import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { UserRole } from '../../../common/constants';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { NAKSHATRA_SPAN } from '../../astrology/constants';
import { signOf } from '../../astrology/engine/chart.utils';
import { grahaState } from '../../astrology/engine/ephemeris.engine';
import { AstrologyProfilesService } from '../../astrology/services/astrology-profiles.service';
import { PlacesService } from '../../astrology/services/places.service';
import { NEAREST_PLACE_MAX_DEGREES, REPEAT_QUESTION_HOURS } from '../constants';
import { AskPrashnaDto } from '../dto';
import { inputLagna } from '../engine/prashna-input.engine';
import { PrashnaQuestion } from '../entities/prashna-question.entity';
import { NatalContext, PrashnaAnswer } from '../interfaces/prashna.interface';
import { PrashnaCatalogService } from './prashna-catalog.service';
import { PrashnaReadingService } from './prashna-reading.service';

const HOUR_MS = 3_600_000;
const HISTORY_LIMIT = 50;

interface ResolvedPlace {
  latitude: number;
  longitude: number;
  name: string;
  timezone: string;
  source: 'device' | 'profile';
}

/** A fixed-offset zone from the longitude, for points far from any known place (at sea). */
const zoneFromLongitude = (lon: number) => {
  const h = Math.round(lon / 15);
  return h === 0 ? 'Etc/GMT' : `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}`;
};

/** Asking a question (stamping the moment and place) and reading back past ones. */
@Injectable()
export class PrashnaQuestionsService {
  constructor(
    @InjectRepository(PrashnaQuestion) private readonly questions: Repository<PrashnaQuestion>,
    private readonly catalog: PrashnaCatalogService,
    private readonly reader: PrashnaReadingService,
    private readonly places: PlacesService,
    private readonly profiles: AstrologyProfilesService,
  ) {}

  async ask(user: AuthUser, dto: AskPrashnaDto): Promise<PrashnaAnswer> {
    const askedAt = new Date();
    if (dto.number !== undefined && dto.firstLetter !== undefined) {
      throw new BadRequestException('Give either a number or a first letter for the lagna, not both.');
    }
    const category = this.catalog.category(dto.categoryId);
    this.catalog.assertAllowed(dto.question);
    await this.assertNotRepeated(user, dto.categoryId, askedAt);
    const place = await this.resolvePlace(user, dto);
    const natal = await this.natalContext(user);

    const reading = await this.reader.read(
      { utcMs: askedAt.getTime(), latitude: place.latitude, longitude: place.longitude, timeZone: place.timezone },
      category,
      natal,
      { aroodhaSign: dto.aroodhaSign, ashtamangala: dto.ashtamangala },
      inputLagna({ number: dto.number, firstLetter: dto.firstLetter }),
    );
    const saved = await this.questions.save(
      this.questions.create({
        userId: user.id,
        categoryId: category.id,
        question: dto.question.trim(),
        askedAt,
        latitude: place.latitude,
        longitude: place.longitude,
        placeName: place.name,
        timezone: place.timezone,
        locationSource: place.source,
        verdict: reading.verdict,
        confidence: reading.confidence,
        reading,
      }),
    );
    return this.toAnswer(saved);
  }

  async list(user: AuthUser): Promise<PrashnaAnswer[]> {
    const rows = await this.questions.find({
      where: { userId: user.id },
      order: { askedAt: 'DESC' },
      take: HISTORY_LIMIT,
    });
    return rows.map((r) => this.toAnswer(r));
  }

  async findOne(user: AuthUser, id: string): Promise<PrashnaAnswer> {
    const q = await this.questions.findOne({ where: { id } });
    const allowed = q && (q.userId === user.id || user.role === UserRole.ADMIN || user.role === UserRole.EXPERT);
    if (!allowed) throw new NotFoundException('Question not found');
    return this.toAnswer(q);
  }

  /** Both books: one sincere question; the same topic again within a day is not read. */
  private async assertNotRepeated(user: AuthUser, categoryId: string, now: Date): Promise<void> {
    const recent = await this.questions.exist({
      where: {
        userId: user.id,
        categoryId,
        askedAt: MoreThan(new Date(now.getTime() - REPEAT_QUESTION_HOURS * HOUR_MS)),
      },
    });
    if (recent) {
      throw new HttpException(
        'You asked about this topic today. Classical Prashna advises waiting before asking again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  /** The querent's birth (Moon) sign from their own profile — "self" first, else the first one. */
  private async natalContext(user: AuthUser): Promise<NatalContext> {
    const profiles = await this.profiles.list(user);
    const own =
      profiles.find((p) => p.isSelf) ?? profiles.find((p) => p.relation === 'self') ?? profiles[0];
    if (!own) return { moonSign: null, moonNakshatra: null };
    const profile = await this.profiles.findAccessible(user, own.id);
    const moon = grahaState('Mo', profile.birthUtc.getTime()).longitude;
    return { moonSign: signOf(moon), moonNakshatra: Math.floor(moon / NAKSHATRA_SPAN) };
  }

  /** Device location first (named after the nearest known place); else the first profile's city. */
  private async resolvePlace(user: AuthUser, dto: AskPrashnaDto): Promise<ResolvedPlace> {
    if (dto.latitude !== undefined && dto.longitude !== undefined) {
      const near = await this.places.nearest(dto.latitude, dto.longitude, NEAREST_PLACE_MAX_DEGREES);
      return {
        latitude: dto.latitude,
        longitude: dto.longitude,
        name: near ? [near.name, near.region].filter(Boolean).join(', ') : 'Your location',
        timezone: near?.timezone ?? zoneFromLongitude(dto.longitude),
        source: 'device',
      };
    }
    const [profile] = await this.profiles.list(user);
    if (!profile) {
      throw new BadRequestException(
        'We need your location to cast the chart. Allow location access, or add a birth profile with your city.',
      );
    }
    return {
      latitude: profile.latitude,
      longitude: profile.longitude,
      name: profile.place,
      timezone: profile.timezone,
      source: 'profile',
    };
  }

  private toAnswer(q: PrashnaQuestion): PrashnaAnswer {
    const category = this.catalog.category(q.categoryId);
    const { significators: _significators, ...reading } = q.reading;
    return {
      id: q.id,
      categoryId: q.categoryId,
      categoryTitle: category.title,
      categoryTitleHi: category.titleHi,
      question: q.question,
      askedAt: q.askedAt.toISOString(),
      location: q.placeName,
      locationSource: q.locationSource,
      status: 'ready',
      ...reading,
      aroodha: reading.aroodha ?? null,
      insight: reading.insight ?? null,
      weekCheck: reading.weekCheck ?? null,
      ashtamangala: reading.ashtamangala ?? null,
      horaVisitor: reading.horaVisitor ?? null,
      chart: { ...reading.chart, lagnaSource: reading.chart.lagnaSource ?? 'time', lagnaInput: reading.chart.lagnaInput ?? null },
    };
  }
}
