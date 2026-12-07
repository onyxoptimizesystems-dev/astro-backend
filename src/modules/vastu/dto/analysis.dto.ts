import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, ValidateNested } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto';
import { PlanType } from '../constants';
import { PlanModelDto } from './plan-model.dto';

/** Free "score preview": analyse a model without saving it. */
export class PreviewAnalysisDto {
  @ApiProperty({ enum: PlanType })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiProperty({ type: PlanModelDto })
  @ValidateNested()
  @Type(() => PlanModelDto)
  model: PlanModelDto;
}

export class ListAnalysesQueryDto extends PaginationQueryDto {}
