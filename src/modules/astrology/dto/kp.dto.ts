import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { KP_HORARY, KP_RECTIFY } from '../constants';
import { KP_HORARY_RELATIONS, KP_HORARY_TOPICS } from '../knowledge/kp-horary.data';
import { KP_HOUSE_GROUPS } from '../knowledge/kp-house-groups.data';

const MATTERS = KP_HOUSE_GROUPS.map((g) => g.matter);
const HORARY_TOPICS = KP_HORARY_TOPICS.map((t) => t.matter);
const HORARY_RELATIONS = KP_HORARY_RELATIONS.map((r) => r.key);

export class KpTimelineQueryDto {
  @ApiProperty({ enum: MATTERS, example: 'marriage', description: 'Life matter to time.' })
  @IsIn(MATTERS)
  matter!: string;
}

export class KpRulingQueryDto {
  @ApiPropertyOptional({
    example: '1269515',
    description: 'GeoNames id from GET /places, where the question is judged. Defaults to Jaipur.',
  })
  @IsOptional()
  @Matches(/^\d{1,10}$/, { message: 'placeId must be a GeoNames id' })
  placeId?: string;

  @ApiPropertyOptional({
    example: 26.9124,
    description: 'Device location; wins over placeId. Send it with longitude.',
  })
  @ValidateIf((o: KpRulingQueryDto) => o.longitude !== undefined)
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ example: 75.7873 })
  @ValidateIf((o: KpRulingQueryDto) => o.latitude !== undefined)
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    example: '2026-12-08T10:30',
    description: 'Local date and time at the place (YYYY-MM-DDTHH:mm). Defaults to now.',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, { message: 'at must be YYYY-MM-DDTHH:mm' })
  at?: string;
}

/** Birth-time check: where and when it is judged (as for Ruling Planets) and how wide to search. */
export class KpRectifyQueryDto extends KpRulingQueryDto {
  @ApiPropertyOptional({
    example: KP_RECTIFY.windowMinutes,
    minimum: KP_RECTIFY.minWindowMinutes,
    maximum: KP_RECTIFY.maxWindowMinutes,
    description: 'Minutes either side of the saved birth time to search.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(KP_RECTIFY.minWindowMinutes)
  @Max(KP_RECTIFY.maxWindowMinutes)
  windowMinutes?: number;
}

/** KP horary: the querent's number, the question and whose it is; judged where and when as for Ruling Planets. */
export class KpHoraryQueryDto extends KpRulingQueryDto {
  @ApiProperty({
    example: 108,
    minimum: 1,
    maximum: KP_HORARY.count,
    description: 'Number 1–249 given by the querent.',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(KP_HORARY.count)
  number!: number;

  @ApiProperty({ enum: HORARY_TOPICS, example: 'job', description: 'What the question is about.' })
  @IsIn(HORARY_TOPICS)
  topic!: string;

  @ApiPropertyOptional({
    enum: HORARY_RELATIONS,
    example: 'self',
    description: 'Whose question it is. Defaults to self.',
  })
  @IsOptional()
  @IsIn(HORARY_RELATIONS)
  relation?: string;
}
