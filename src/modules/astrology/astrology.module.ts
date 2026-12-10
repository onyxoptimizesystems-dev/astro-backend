import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AstrologyKpController } from './controllers/astrology-kp.controller';
import { AstrologyPanchangController } from './controllers/astrology-panchang.controller';
import { AstrologyProfilesController } from './controllers/astrology-profiles.controller';
import { AstrologyMilanController } from './controllers/astrology-milan.controller';
import { AstrologyReportsController } from './controllers/astrology-reports.controller';
import { PlacesController } from './controllers/places.controller';
import { AstrologyBirthProfile } from './entities/astrology-birth-profile.entity';
import { PlaceAlias } from './entities/place-alias.entity';
import { Place } from './entities/place.entity';
import { AstrologyKundaliService } from './services/astrology-kundali.service';
import { AstrologyPanchangService } from './services/astrology-panchang.service';
import { AstrologyProfilesService } from './services/astrology-profiles.service';
import { AstrologyKpService } from './services/astrology-kp.service';
import { AstrologyLalKitabService } from './services/astrology-lal-kitab.service';
import { AstrologyKpHoraryService } from './services/astrology-kp-horary.service';
import { AstrologyKpRulingService } from './services/astrology-kp-ruling.service';
import { AstrologyTransitService } from './services/astrology-transit.service';
import { AstrologyVarshphalService } from './services/astrology-varshphal.service';
import { AstrologyChatService } from './services/astrology-chat.service';
import { AstrologyMilanService } from './services/astrology-milan.service';
import { AstrologyReportService } from './services/astrology-report.service';
import { PlacesService } from './services/places.service';

@Module({
  imports: [TypeOrmModule.forFeature([AstrologyBirthProfile, Place, PlaceAlias])],
  controllers: [
    PlacesController,
    AstrologyProfilesController,
    AstrologyPanchangController,
    AstrologyReportsController,
    AstrologyMilanController,
    AstrologyKpController,
  ],
  providers: [
    PlacesService,
    AstrologyProfilesService,
    AstrologyKundaliService,
    AstrologyTransitService,
    AstrologyKpService,
    AstrologyKpRulingService,
    AstrologyKpHoraryService,
    AstrologyLalKitabService,
    AstrologyVarshphalService,
    AstrologyPanchangService,
    AstrologyReportService,
    AstrologyChatService,
    AstrologyMilanService,
  ],
  exports: [PlacesService, AstrologyProfilesService],
})
export class AstrologyModule {}
