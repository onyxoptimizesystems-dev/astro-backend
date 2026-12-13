import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

export class LkVarshphalQueryDto {
  @ApiPropertyOptional({
    example: 30,
    description:
      'Year of life, 1–120 (1 = birth to first birthday). Defaults to the one running now.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(120)
  age?: number;
}

const DOORS = ['east', 'west', 'north', 'south'] as const;
const SHAPES = ['regular', 'bulge', 'armless'] as const;
const split = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : value;

export class LkMakaanQueryDto {
  @ApiPropertyOptional({ enum: DOORS, description: 'Direction the main door faces.' })
  @IsOptional()
  @IsIn(DOORS)
  door?: (typeof DOORS)[number];

  @ApiPropertyOptional({ example: 4, description: 'Number of corners of the plot.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(3)
  @Max(40)
  corners?: number;

  @ApiPropertyOptional({ enum: SHAPES, description: 'Plot shape.' })
  @IsOptional()
  @IsIn(SHAPES)
  shape?: (typeof SHAPES)[number];

  @ApiPropertyOptional({ example: 9, description: 'Total number of roof beams.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  beams?: number;

  @ApiPropertyOptional({
    example: '15x7,12x10',
    description: 'Inner room sizes in your own hand-lengths, LxW, comma-separated (up to 12).',
  })
  @IsOptional()
  @Transform(split)
  @IsArray()
  @ArrayMaxSize(12)
  @Matches(/^([1-9]\d{0,2})x([1-9]\d{0,2})$/, { each: true })
  rooms?: string[];

  @ApiPropertyOptional({ example: 'su-east,sa-dark', description: 'Ticked house-sign codes.' })
  @IsOptional()
  @Transform(split)
  @IsArray()
  @ArrayMaxSize(40)
  @Matches(/^[a-z]{2,3}-[a-z]+$/, { each: true })
  signs?: string[];
}

const PALM_LINES = ['fish', 'crow'] as const;

export class LkCorrectionQueryDto {
  @ApiPropertyOptional({
    example: 'Ju:good,Sa:bad',
    description:
      "How life has gone for each planet's relatives and things: Planet:good|bad, comma-separated.",
  })
  @IsOptional()
  @Transform(split)
  @IsArray()
  @ArrayMaxSize(9)
  @Matches(/^(Su|Mo|Ma|Me|Ju|Ve|Sa|Ra|Ke):(good|bad)$/, { each: true })
  life?: string[];

  @ApiPropertyOptional({ example: 'fish,sword', description: 'Ticked special palm-mark codes.' })
  @IsOptional()
  @Transform(split)
  @IsArray()
  @ArrayMaxSize(40)
  @Matches(/^[a-z]+(-[a-z]+)?$/, { each: true })
  marks?: string[];

  @ApiPropertyOptional({ enum: PALM_LINES, description: 'Rahu/Ketu line on the palm.' })
  @IsOptional()
  @IsIn(PALM_LINES)
  line?: (typeof PALM_LINES)[number];
}
