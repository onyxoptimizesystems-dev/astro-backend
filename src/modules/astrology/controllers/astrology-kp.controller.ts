import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { KpHoraryQueryDto, KpRulingQueryDto } from '../dto';
import { AstrologyKpHoraryService } from '../services/astrology-kp-horary.service';
import { AstrologyKpRulingService } from '../services/astrology-kp-ruling.service';

@ApiTags('Astrology — KP')
@Public()
@Controller('astrology/kp')
export class AstrologyKpController {
  constructor(
    private readonly ruling: AstrologyKpRulingService,
    private readonly horary: AstrologyKpHoraryService,
  ) {}

  @Get('ruling-planets')
  @ApiOperation({
    summary:
      'KP Ruling Planets at a place and moment, with the coming days and lagna times they point to',
  })
  rulingPlanets(@Query() query: KpRulingQueryDto) {
    return this.ruling.at(query);
  }

  @Get('horary')
  @ApiOperation({
    summary:
      'KP horary: answer one question from a number 1–249, judged at the device location (or place) and now',
  })
  horaryJudge(@Query() query: KpHoraryQueryDto) {
    return this.horary.judge(query);
  }
}
