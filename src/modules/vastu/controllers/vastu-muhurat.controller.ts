import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { MuhuratQueryDto } from '../dto';
import { VastuMuhuratService } from '../services/vastu-muhurat.service';

@ApiTags('Vastu — Muhurat')
@Public()
@Controller('vastu/muhurat')
export class VastuMuhuratController {
  constructor(private readonly muhurat: VastuMuhuratService) {}

  @Get('activities')
  @ApiOperation({ summary: 'Activities a Vastu Muhurat can be found for (bhoomi pujan, foundation, griha pravesh)' })
  activities() {
    return this.muhurat.listActivities();
  }

  @Get()
  @ApiOperation({ summary: 'Day-by-day Muhurat verdicts for one activity, place and date range (max 90 days)' })
  find(@Query() query: MuhuratQueryDto) {
    return this.muhurat.find(query);
  }
}
