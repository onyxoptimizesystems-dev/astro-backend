import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { KpRulingQueryDto } from '../dto';
import { AstrologyKpRulingService } from '../services/astrology-kp-ruling.service';

@ApiTags('Astrology — KP')
@Public()
@Controller('astrology/kp')
export class AstrologyKpController {
  constructor(private readonly ruling: AstrologyKpRulingService) {}

  @Get('ruling-planets')
  @ApiOperation({
    summary:
      'KP Ruling Planets at a place and moment, with the coming days and lagna times they point to',
  })
  rulingPlanets(@Query() query: KpRulingQueryDto) {
    return this.ruling.at(query.placeId, query.at);
  }
}
