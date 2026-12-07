import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QUEUES } from '../../common/constants';
import { RulesModule } from '../rules/rules.module';
import { VastuAnalysesController } from './controllers/vastu-analyses.controller';
import { VastuPlansController } from './controllers/vastu-plans.controller';
import { VastuProjectsController } from './controllers/vastu-projects.controller';
import { VastuReferenceController } from './controllers/vastu-reference.controller';
import { VastuTraceController } from './controllers/vastu-trace.controller';
import { VastuKnowledgeController } from './controllers/vastu-knowledge.controller';
import { VastuMuhuratController } from './controllers/vastu-muhurat.controller';
import { VastuFactsBuilder } from './engine/vastu-facts.builder';
import { VastuGeometryEngine } from './engine/vastu-geometry.engine';
import { VastuAnalysis } from './entities/vastu-analysis.entity';
import { VastuPlan } from './entities/vastu-plan.entity';
import { VastuProject } from './entities/vastu-project.entity';
import { VastuAnalysisProcessor } from './processors/vastu-analysis.processor';
import { VastuParseProcessor } from './processors/vastu-parse.processor';
import { VastuAnalysesService } from './services/vastu-analyses.service';
import { VastuAnalyzerService } from './services/vastu-analyzer.service';
import { VastuEngineClient } from './services/vastu-engine.client';
import { VastuParsingService } from './services/vastu-parsing.service';
import { VastuPlansService } from './services/vastu-plans.service';
import { VastuMuhuratService } from './services/vastu-muhurat.service';
import { VastuProjectsService } from './services/vastu-projects.service';
import { VastuReferenceService } from './services/vastu-reference.service';
import { VastuTraceService } from './services/vastu-trace.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([VastuProject, VastuPlan, VastuAnalysis]),
    BullModule.registerQueue({ name: QUEUES.VASTU_ANALYSIS }, { name: QUEUES.VASTU_PARSE }),
    RulesModule,
  ],
  controllers: [
    VastuReferenceController,
    VastuKnowledgeController,
    VastuMuhuratController,
    VastuProjectsController,
    VastuPlansController,
    VastuTraceController,
    VastuAnalysesController,
  ],
  providers: [
    VastuGeometryEngine,
    VastuFactsBuilder,
    VastuReferenceService,
    VastuProjectsService,
    VastuPlansService,
    VastuAnalyzerService,
    VastuAnalysesService,
    VastuAnalysisProcessor,
    VastuEngineClient,
    VastuParsingService,
    VastuParseProcessor,
    VastuTraceService,
    VastuMuhuratService,
  ],
  exports: [VastuAnalyzerService],
})
export class VastuModule {}
