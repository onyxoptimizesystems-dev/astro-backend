import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto';
import { PlanType } from '../constants';

/** Length of each side of the plot as the owner measured it (e.g. north 30 ft, west 40 ft). */
export class PlotDimensionsDto {
  @ApiProperty({ enum: ['ft', 'm'], example: 'ft' })
  @IsIn(['ft', 'm'])
  unit: 'ft' | 'm';

  @ApiPropertyOptional({ example: 30, description: 'North side length' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(10000)
  north?: number;

  @ApiPropertyOptional({ example: 30, description: 'South side length' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(10000)
  south?: number;

  @ApiPropertyOptional({ example: 40, description: 'East side length' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(10000)
  east?: number;

  @ApiPropertyOptional({ example: 40, description: 'West side length' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(10000)
  west?: number;
}

export class CreateVastuProjectDto {
  @ApiProperty({ example: 'My home — Jaipur' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiProperty({ enum: PlanType, example: PlanType.HOUSE })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiPropertyOptional({ example: 'C-Scheme, Jaipur' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @ApiPropertyOptional({ type: PlotDimensionsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => PlotDimensionsDto)
  plotDimensions?: PlotDimensionsDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class UpdateVastuProjectDto extends PartialType(CreateVastuProjectDto) {}

export class ListVastuProjectsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: PlanType })
  @IsOptional()
  @IsEnum(PlanType)
  planType?: PlanType;
}
