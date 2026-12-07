import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { ListAnalysesQueryDto, PlanModelDto, ReparsePlanDto } from '../dto';
import { VastuAnalysesService } from '../services/vastu-analyses.service';
import { VastuPlansService } from '../services/vastu-plans.service';

@ApiTags('Vastu — Plans')
@ApiBearerAuth()
@Controller('vastu/plans')
export class VastuPlansController {
  constructor(
    private readonly plans: VastuPlansService,
    private readonly analyses: VastuAnalysesService,
  ) {}

  @Get(':planId')
  @ApiOperation({ summary: 'Get a plan (with a signed download URL for its file)' })
  findOne(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.plans.getWithFileUrl(user, planId);
  }

  @Post(':planId/upload-complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Mark the direct-to-S3 upload as finished',
    description:
      'DXF and vector PDF files are then parsed automatically (status → parsing → parsed, with ' +
      'planModel pre-filled and parseReport listing what to check). Scanned PDFs fail with a ' +
      'clear message; photos and DWG: draw the model manually.',
  })
  uploadComplete(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.plans.markUploaded(user, planId);
  }

  @Post(':planId/parse')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Re-run automatic parsing of the uploaded file',
    description:
      'Replaces the current (unconfirmed) model with a fresh parser proposal. For a multi-page ' +
      'PDF, pass `page` to choose the floor-plan page.',
  })
  reparse(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Body() dto: ReparsePlanDto,
  ) {
    return this.plans.reparse(user, planId, dto.page);
  }

  @Put(':planId/model')
  @ApiOperation({
    summary: 'Save the corrected plan model (correction screen)',
    description: 'Plot boundary, rooms, true north, main entrance, fixtures and plot details.',
  })
  saveModel(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Body() dto: PlanModelDto,
  ) {
    return this.plans.saveModel(user, planId, dto);
  }

  @Post(':planId/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm the plan model — required before analysis' })
  confirm(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.plans.confirm(user, planId);
  }

  @Delete(':planId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.plans.remove(user, planId);
  }

  @Post(':planId/analyses')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Queue a Vastu analysis of the confirmed plan (poll GET /vastu/analyses/:id)',
  })
  requestAnalysis(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.analyses.request(user, planId);
  }

  @Get(':planId/analyses')
  @ApiOperation({ summary: 'Analysis history for a plan' })
  listAnalyses(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Query() query: ListAnalysesQueryDto,
  ) {
    return this.analyses.listForPlan(user, planId, query);
  }
}
