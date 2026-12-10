import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsLatitude, IsLongitude, IsOptional, Matches, ValidateIf } from 'class-validator';
import { KP_HOUSE_GROUPS } from '../knowledge/kp-house-groups.data';

const MATTERS = KP_HOUSE_GROUPS.map((g) => g.matter);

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
