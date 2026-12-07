import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class VarshphalQueryDto {
  @ApiPropertyOptional({
    example: 2026,
    description: 'Year of the solar return. Defaults to the varsha running now.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1800)
  @Max(2200)
  year?: number;
}
