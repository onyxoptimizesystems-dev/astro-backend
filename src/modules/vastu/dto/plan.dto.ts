import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_FLOOR_NUMBER } from '../constants';
import { PlanFileType } from '../entities/vastu-plan.entity';

export class ReparsePlanDto {
  @ApiPropertyOptional({
    example: 2,
    description: 'PDF only: 1-based page to parse. Omit to use the page with the most linework.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  page?: number;
}

export const ALLOWED_CONTENT_TYPES: Record<PlanFileType, string[]> = {
  [PlanFileType.DXF]: ['application/dxf', 'image/vnd.dxf', 'application/octet-stream'],
  [PlanFileType.DWG]: ['image/vnd.dwg', 'application/acad', 'application/octet-stream'],
  [PlanFileType.PDF]: ['application/pdf'],
  [PlanFileType.IMAGE]: ['image/jpeg', 'image/png'],
};

export class CreateVastuPlanDto {
  @ApiPropertyOptional({
    example: 'Ground floor',
    description: 'Defaults to the standard name for floorNumber (e.g. "First floor")',
  })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  floorLabel?: string;

  @ApiPropertyOptional({
    example: 0,
    default: 0,
    minimum: 0,
    maximum: MAX_FLOOR_NUMBER,
    description: '0 = ground floor … 3 = third floor. One plan per floor.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_FLOOR_NUMBER)
  floorNumber?: number;

  @ApiPropertyOptional({
    enum: PlanFileType,
    description: 'Omit to enter the plan manually (no file upload)',
  })
  @IsOptional()
  @IsEnum(PlanFileType)
  fileType?: PlanFileType;

  @ApiPropertyOptional({ example: 'ground-floor.dxf' })
  @ValidateIf((o: CreateVastuPlanDto) => !!o.fileType)
  @IsString()
  @MaxLength(255)
  @Matches(/^[^/\\]+$/, { message: 'fileName must not contain path separators' })
  fileName?: string;

  @ApiPropertyOptional({ example: 'application/dxf' })
  @ValidateIf((o: CreateVastuPlanDto) => !!o.fileType)
  @IsString()
  contentType?: string;
}
