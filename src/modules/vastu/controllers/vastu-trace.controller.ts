import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { RectifyPhotoDto, SuggestRoomsDto, TracePlanDto } from '../dto';
import { VastuTraceService } from '../services/vastu-trace.service';

/**
 * Trace over photo — for users who only have a photo/scan of their plan.
 * Flow: upload image → POST rectify (4 corners + plot size) → GET (corrected
 * image URL) → PUT trace (rooms in pixels) → POST /vastu/plans/:id/confirm.
 */
@ApiTags('Vastu — Trace over photo')
@ApiBearerAuth()
@Controller('vastu/plans/:planId/trace')
export class VastuTraceController {
  constructor(private readonly trace: VastuTraceService) {}

  @Post('rectify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Straighten the plan photo from the 4 tapped plot corners and the plot size',
    description:
      'Returns the corrected top-down image (signed URL), where the plot sits in it (plotRect) ' +
      'and units per pixel. Re-running it discards any earlier trace.',
  })
  rectify(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Body() dto: RectifyPhotoDto,
  ) {
    return this.trace.rectify(user, planId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get the corrected image (fresh signed URL), its mapping, and the last saved trace',
  })
  get(@CurrentUser() user: AuthUser, @Param('planId', ParseUUIDPipe) planId: string) {
    return this.trace.get(user, planId);
  }

  @Put()
  @ApiOperation({
    summary: 'Save what the user traced (pixels of the corrected image)',
    description:
      'Converted to real units and saved as the plan model (status model_draft). ' +
      'Then confirm the plan and request an analysis as usual.',
  })
  save(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Body() dto: TracePlanDto,
  ) {
    return this.trace.saveTrace(user, planId, dto);
  }

  @Post('suggest')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({
    summary: 'AI suggestions: Claude vision proposes rooms, fixtures, entrance and north',
    description:
      'Returns `suggestions` (with confidence per item, notes and warnings) and `draft`, the ' +
      'same data shaped as a PUT /trace body (pixels) for the editor. Nothing is saved to the ' +
      'plan model until the user reviews and PUTs the trace. Cached per corrected image; pass ' +
      '`refresh: true` to ask again. `draft.north` is null when no arrow was found — ask the ' +
      'user (arrow or compass).',
  })
  suggest(
    @CurrentUser() user: AuthUser,
    @Param('planId', ParseUUIDPipe) planId: string,
    @Body() dto: SuggestRoomsDto,
  ) {
    return this.trace.suggest(user, planId, dto.refresh ?? false);
  }
}
