import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { AskPrashnaDto } from '../dto';
import { PrashnaQuestionsService } from '../services/prashna-questions.service';

@ApiTags('Prashna — Questions')
@ApiBearerAuth()
@Controller('prashna/questions')
export class PrashnaQuestionsController {
  constructor(private readonly questions: PrashnaQuestionsService) {}

  @Post()
  @ApiOperation({
    summary: 'Ask a question: casts the chart for this exact moment and place and reads it',
  })
  ask(@CurrentUser() user: AuthUser, @Body() dto: AskPrashnaDto) {
    return this.questions.ask(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Questions asked before, newest first' })
  list(@CurrentUser() user: AuthUser) {
    return this.questions.list(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One answered question with its chart, yogas and reasons' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.questions.findOne(user, id);
  }
}
