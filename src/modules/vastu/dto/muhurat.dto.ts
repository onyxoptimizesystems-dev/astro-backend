import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { MUHURAT_ACTIVITIES, MuhuratActivity } from '../knowledge/muhurat-rules.data';

/** Longest range one request may scan. */
export const MUHURAT_MAX_DAYS = 90;

/** GET /vastu/muhurat — find auspicious days for one Vastu activity. */
export class MuhuratQueryDto {
  @ApiProperty({ enum: MUHURAT_ACTIVITIES, example: 'griha_pravesh' })
  @IsIn(MUHURAT_ACTIVITIES)
  activity: MuhuratActivity;

  @ApiPropertyOptional({ example: '2026-12-01', description: 'First day (YYYY-MM-DD, local). Defaults to today.' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({ example: 30, minimum: 1, maximum: MUHURAT_MAX_DAYS, default: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MUHURAT_MAX_DAYS)
  days?: number;

  @ApiPropertyOptional({ example: 26.9124, description: 'Latitude. Defaults to Jaipur.' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-66)
  @Max(66)
  lat?: number;

  @ApiPropertyOptional({ example: 75.7873, description: 'Longitude (east positive).' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lon?: number;

  @ApiPropertyOptional({ example: 330, description: 'Minutes east of UTC (IST = 330).' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-720)
  @Max(840)
  tzOffsetMinutes?: number;

  @ApiPropertyOptional({ example: 'Jaipur, Rajasthan', description: 'Place name to echo back.' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  place?: string;
}
