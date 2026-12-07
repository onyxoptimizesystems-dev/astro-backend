import { Global, Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';

/** Claude access for any feature module (astrology chat today). */
@Global()
@Module({
  providers: [ClaudeService],
  exports: [ClaudeService],
})
export class AiModule {}
