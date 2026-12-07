import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

export class PanchangQueryDto {
  @ApiPropertyOptional({
    example: '2026-12-03',
    description: 'Calendar day at the place. Defaults to today there.',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date?: string;

  @ApiPropertyOptional({
    example: '1269515',
    description: 'GeoNames id from GET /places. Defaults to Jaipur.',
  })
  @IsOptional()
  @Matches(/^\d{1,10}$/, { message: 'placeId must be a GeoNames id' })
  placeId?: string;
}
