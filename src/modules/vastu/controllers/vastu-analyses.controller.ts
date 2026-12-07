import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { PreviewAnalysisDto } from '../dto';
import { VastuAnalysesService } from '../services/vastu-analyses.service';

@ApiTags('Vastu — Analyses')
@ApiBearerAuth()
@Controller('vastu/analyses')
export class VastuAnalysesController {
  constructor(private readonly analyses: VastuAnalysesService) {}

  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Free score preview of a plan model (not saved, no details)' })
  preview(@Body() dto: PreviewAnalysisDto) {
    return this.analyses.preview(dto);
  }

  @Get(':analysisId')
  @ApiOperation({
    summary: 'Get an analysis: status, score, defects with remedies, geometry for the map overlay',
  })
  findOne(@CurrentUser() user: AuthUser, @Param('analysisId', ParseUUIDPipe) analysisId: string) {
    return this.analyses.findAccessible(user, analysisId);
  }
}
