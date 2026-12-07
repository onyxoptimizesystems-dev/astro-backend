import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { AppModuleName } from '../../../common/constants';
import { PaginationQueryDto } from '../../../common/dto';
import { RuleConfidence, RuleStatus } from '../entities/rule.entity';

export class RuleSourceDto {
  @ApiProperty({ example: 'Vastu book title' })
  @IsString()
  @MaxLength(200)
  book: string;

  @ApiPropertyOptional({ example: 87 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chapter?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateRuleDto {
  @ApiProperty({ example: 'VASTU-KITCHEN-003' })
  @Matches(/^[A-Z0-9]+(-[A-Z0-9]+)+$/, { message: 'code must look like VASTU-KITCHEN-003' })
  code: string;

  @ApiProperty({ enum: AppModuleName })
  @IsEnum(AppModuleName)
  module: AppModuleName;

  @ApiProperty({ example: 'room' })
  @IsString()
  @MaxLength(32)
  scope: string;

  @ApiProperty({
    description: 'JSON-Logic condition evaluated against subject facts',
    example: { and: [{ '==': [{ var: 'type' }, 'kitchen'] }, { in: [{ var: 'zone8' }, ['NE']] }] },
  })
  @IsObject()
  condition: Record<string, unknown>;

  @ApiProperty({ enum: ['dosha', 'shubh', 'neutral'] })
  @IsIn(['dosha', 'shubh', 'neutral'])
  effect: 'dosha' | 'shubh' | 'neutral';

  @ApiProperty({ minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  severity: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  priority?: number;

  @ApiPropertyOptional({ example: 'kitchen-placement' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  conflictKey?: string;

  @ApiProperty()
  @IsString()
  resultEn: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resultHi?: string;

  @ApiPropertyOptional({ type: [String], example: ['REM-012'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  remedyCodes?: string[];

  @ApiProperty({ type: RuleSourceDto })
  @ValidateNested()
  @Type(() => RuleSourceDto)
  source: RuleSourceDto;

  @ApiPropertyOptional({ enum: RuleConfidence })
  @IsOptional()
  @IsEnum(RuleConfidence)
  confidence?: RuleConfidence;
}

export class UpdateRuleDto extends PartialType(CreateRuleDto) {}

export class ListRulesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: AppModuleName })
  @IsOptional()
  @IsEnum(AppModuleName)
  module?: AppModuleName;

  @ApiPropertyOptional({ enum: RuleStatus })
  @IsOptional()
  @IsEnum(RuleStatus)
  status?: RuleStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scope?: string;
}

export class ReviewRuleDto {
  @ApiProperty({ enum: [RuleStatus.APPROVED, RuleStatus.REJECTED, RuleStatus.ARCHIVED] })
  @IsIn([RuleStatus.APPROVED, RuleStatus.REJECTED, RuleStatus.ARCHIVED])
  status: RuleStatus.APPROVED | RuleStatus.REJECTED | RuleStatus.ARCHIVED;
}
