import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

export class TransitQueryDto {
  @ApiPropertyOptional({
    example: '2026-12-03',
    description: 'Day to read the transit for (noon at the birthplace). Defaults to now.',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date?: string;
}
