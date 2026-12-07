import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AstrologyModule } from '../astrology/astrology.module';
import { RulesModule } from '../rules/rules.module';
import { PrashnaCatalogController } from './controllers/prashna-catalog.controller';
import { PrashnaQuestionsController } from './controllers/prashna-questions.controller';
import { PrashnaQuestion } from './entities/prashna-question.entity';
import { PrashnaCatalogService } from './services/prashna-catalog.service';
import { PrashnaQuestionsService } from './services/prashna-questions.service';
import { PrashnaReadingService } from './services/prashna-reading.service';

@Module({
  imports: [TypeOrmModule.forFeature([PrashnaQuestion]), RulesModule, AstrologyModule],
  controllers: [PrashnaCatalogController, PrashnaQuestionsController],
  providers: [PrashnaCatalogService, PrashnaReadingService, PrashnaQuestionsService],
})
export class PrashnaModule {}
