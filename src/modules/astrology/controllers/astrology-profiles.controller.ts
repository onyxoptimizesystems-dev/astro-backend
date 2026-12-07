import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { AstroChatDto, CreateBirthProfileDto, TransitQueryDto, VarshphalQueryDto } from '../dto';
import { AstrologyChatService } from '../services/astrology-chat.service';
import { AstrologyKpService } from '../services/astrology-kp.service';
import { AstrologyKundaliService } from '../services/astrology-kundali.service';
import { AstrologyProfilesService } from '../services/astrology-profiles.service';
import { AstrologyReportService } from '../services/astrology-report.service';
import { AstrologyTransitService } from '../services/astrology-transit.service';
import { AstrologyVarshphalService } from '../services/astrology-varshphal.service';

@ApiTags('Astrology — Profiles')
@ApiBearerAuth()
@Controller('astrology/profiles')
export class AstrologyProfilesController {
  constructor(
    private readonly profiles: AstrologyProfilesService,
    private readonly kundali: AstrologyKundaliService,
    private readonly transit: AstrologyTransitService,
    private readonly kp: AstrologyKpService,
    private readonly varshphal: AstrologyVarshphalService,
    private readonly reports: AstrologyReportService,
    private readonly chat: AstrologyChatService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Save birth details (self or family)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateBirthProfileDto) {
    return this.profiles.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List my saved birth profiles' })
  list(@CurrentUser() user: AuthUser) {
    return this.profiles.list(user);
  }

  @Get(':profileId/kundali')
  @ApiOperation({
    summary:
      'Janam kundali: lagna, planets, D1 / Chandra / D9 charts, Vimshottari dasha, doshas, panchang, avakhada, ghatak, friendship',
  })
  getKundali(@CurrentUser() user: AuthUser, @Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.kundali.forProfile(user, profileId);
  }

  @Get(':profileId/transit')
  @ApiOperation({
    summary: 'Gochar: grahas today (or on ?date=) in houses from the natal lagna and Moon',
  })
  getTransit(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: TransitQueryDto,
  ) {
    return this.transit.forProfile(user, profileId, query.date);
  }

  @Get(':profileId/kp')
  @ApiOperation({
    summary:
      'KP (Krishnamurti Paddhati): Placidus cusps, sign / star / sub / sub-sub lords, significators',
  })
  getKp(@CurrentUser() user: AuthUser, @Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.kp.forProfile(user, profileId);
  }

  @Get(':profileId/varshphal')
  @ApiOperation({
    summary:
      'Varshphal: Tajika annual chart for ?year= (default: the running year), Muntha, office-bearers',
  })
  getVarshphal(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: VarshphalQueryDto,
  ) {
    return this.varshphal.forProfile(user, profileId, query.year);
  }

  @Post(':profileId/report-link')
  @ApiOperation({
    summary: 'Signed 10-minute link to the Janam Kundali PDF (open it in a browser or share it)',
  })
  createReportLink(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.reports.createLink(user, profileId);
  }

  @Post(':profileId/chat')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary:
      'AI chat about this chart (Claude, grounded in the computed kundali). 503 if no API key is set',
  })
  askChat(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Body() dto: AstroChatDto,
  ) {
    return this.chat.ask(user, profileId, dto);
  }
}
