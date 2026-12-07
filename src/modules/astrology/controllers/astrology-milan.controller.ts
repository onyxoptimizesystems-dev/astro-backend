import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { MilanQueryDto } from '../dto';
import { AstrologyMilanService } from '../services/astrology-milan.service';

@ApiTags('Astrology — Kundli Milan')
@ApiBearerAuth()
@Controller('astrology/milan')
export class AstrologyMilanController {
  constructor(private readonly milan: AstrologyMilanService) {}

  @Get()
  @ApiOperation({
    summary:
      'Kundli Milan: Ashtakoota 36-guna score, Nadi / Bhakoot / Manglik checks for two profiles',
  })
  match(@CurrentUser() user: AuthUser, @Query() query: MilanQueryDto) {
    return this.milan.match(user, query.boyProfileId, query.girlProfileId);
  }
}
