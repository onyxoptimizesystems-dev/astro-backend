import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { PanchangQueryDto } from '../dto';
import { AstrologyPanchangService } from '../services/astrology-panchang.service';

@ApiTags('Astrology — Panchang')
@Public()
@Controller('astrology/panchang')
export class AstrologyPanchangController {
  constructor(private readonly panchang: AstrologyPanchangService) {}

  @Get()
  @ApiOperation({
    summary:
      "Day's panchang at a place (at sunrise): tithi, nakshatra, yoga, karana, vara, sunrise, sunset, Rahu Kaal",
  })
  get(@Query() query: PanchangQueryDto) {
    return this.panchang.forDay(query.date, query.placeId);
  }
}
