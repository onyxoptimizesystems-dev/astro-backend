import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import {
  AstroChatDto,
  CreateBirthProfileDto,
  KundaliReportLinkDto,
  KpRectifyQueryDto,
  KpTimelineQueryDto,
  TransitQueryDto,
  UpdateBirthProfileDto,
  LkCorrectionQueryDto,
  LkMakaanQueryDto,
  LkVarshphalQueryDto,
  VarshphalQueryDto,
} from '../dto';
import { AstrologyChatService } from '../services/astrology-chat.service';
import { AstrologyKpService } from '../services/astrology-kp.service';
import { AstrologyLalKitabService } from '../services/astrology-lal-kitab.service';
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
    private readonly lalKitab: AstrologyLalKitabService,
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

  @Patch(':profileId')
  @ApiOperation({
    summary:
      'Edit a birth profile (owner or admin). A new date, time or place changes the kundali, report and chat from the next request',
  })
  update(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Body() dto: UpdateBirthProfileDto,
  ) {
    return this.profiles.update(user, profileId, dto);
  }

  @Delete(':profileId')
  @ApiOperation({
    summary: 'Delete a birth profile permanently (owner or admin); its report links stop working',
  })
  remove(@CurrentUser() user: AuthUser, @Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.profiles.remove(user, profileId);
  }

  @Post(':profileId/self')
  @ApiOperation({ summary: 'Mark this profile as my own chart (shown on Home); one per user' })
  setSelf(@CurrentUser() user: AuthUser, @Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.profiles.setSelf(user, profileId);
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

  @Get(':profileId/kp/promises')
  @ApiOperation({
    summary:
      'KP promises: for marriage, job, children, property, foreign travel and wealth, whether the cusp sub lord promises it, with reasons',
  })
  getKpPromises(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.kp.promises(user, profileId);
  }

  @Get(':profileId/kp/timeline')
  @ApiOperation({
    summary:
      'KP timing: dasa › bhukti › antara windows for ?matter= (marriage, job, children, property, foreign, wealth), with Sun-transit dates',
  })
  getKpTimeline(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: KpTimelineQueryDto,
  ) {
    return this.kp.timeline(user, profileId, query.matter);
  }

  @Get(':profileId/kp/rectify')
  @ApiOperation({
    summary:
      'KP birth-time check: lagna times within ?windowMinutes= of the saved time whose lords fit the Ruling Planets now (at ?latitude=&longitude=, ?placeId= or the birthplace)',
  })
  getKpRectify(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: KpRectifyQueryDto,
  ) {
    return this.kp.rectify(user, profileId, query);
  }

  @Get(':profileId/lal-kitab')
  @ApiOperation({
    summary:
      'Lal Kitab chart: fixed houses, pakka ghar, uchch/neech, aspects and relations, sleeping houses, masnui, chart kinds, rin pitri, fortune planet',
  })
  getLalKitab(@CurrentUser() user: AuthUser, @Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.lalKitab.forProfile(user, profileId);
  }

  @Get(':profileId/lal-kitab/predictions')
  @ApiOperation({
    summary:
      'Lal Kitab readings: chart summary, planet-in-house and house readings, fortune, deceit, sleeping and aspect cards (EN/HI, page-cited)',
  })
  getLalKitabPredictions(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.lalKitab.predictions(user, profileId);
  }

  @Get(':profileId/lal-kitab/remedies')
  @ApiOperation({
    summary:
      "Lal Kitab remedies: up to 3 active in plan §C order with reasons, combinations, quick remedies, don'ts, ancestral-debt family remedies and marriage-time remedies (EN/HI, page-cited)",
  })
  getLalKitabRemedies(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.lalKitab.remedies(user, profileId);
  }

  @Get(':profileId/lal-kitab/life')
  @ApiOperation({
    summary:
      'Lal Kitab combinations and life areas: planets sharing a house (pair readings), marriage years and cautions, children (gentle), wealth sources and work areas, health care areas (EN/HI, page-cited)',
  })
  getLalKitabLife(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.lalKitab.life(user, profileId);
  }

  @Get(':profileId/lal-kitab/mind')
  @ApiOperation({
    summary:
      'Lal Kitab mind profile: the 42 brain houses tied to the chart houses your planets sit in, ★ where a brain house’s own planet is there (EN/HI, AS p353–355)',
  })
  getLalKitabMind(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
  ) {
    return this.lalKitab.mind(user, profileId);
  }

  @Get(':profileId/lal-kitab/correction')
  @ApiOperation({
    summary:
      'Lal Kitab chart check (palm and life): compares the chart and the lagna moved up to 3 signs with ?life=Ju:good,Sa:bad ?marks=fish,sword ?line=fish|crow (EN/HI, page-cited; never changes the chart)',
  })
  getLalKitabCorrection(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: LkCorrectionQueryDto,
  ) {
    return this.lalKitab.correction(user, profileId, query);
  }

  @Get(':profileId/lal-kitab/makaan')
  @ApiOperation({
    summary:
      'Lal Kitab makaan (house): Saturn and building, chart houses as rooms, house-sign checklist, and readings for ?door= ?corners= ?shape= ?beams= ?rooms=15x7,12x10 ?signs=su-east,… (EN/HI, page-cited)',
  })
  getLalKitabMakaan(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: LkMakaanQueryDto,
  ) {
    return this.lalKitab.makaan(user, profileId, query);
  }

  @Get(':profileId/lal-kitab/varshphal')
  @ApiOperation({
    summary:
      "Lal Kitab varshphal for ?age= (year of life 1–120, default: running now): year chart, ruling planet, peak month, deceit planet, mahadasha watch, travel, tithi caution and this year's remedies",
  })
  getLalKitabVarshphal(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: LkVarshphalQueryDto,
  ) {
    return this.lalKitab.varshphal(user, profileId, query.age);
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
    summary:
      'Signed 10-minute link to the Janam Kundali PDF in English or Hindi (?lang=hi); open it in a browser or share it',
  })
  createReportLink(
    @CurrentUser() user: AuthUser,
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query() query: KundaliReportLinkDto,
  ) {
    return this.reports.createLink(user, profileId, query.lang ?? 'en');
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
