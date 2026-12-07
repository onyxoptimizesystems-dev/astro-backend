import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsObject } from 'class-validator';
import { UserRole } from '../../common/constants';
import { CurrentUser, Roles } from '../../common/decorators';
import { CreateRuleDto, ListRulesQueryDto, ReviewRuleDto, UpdateRuleDto } from './dto/rule.dto';
import { RulesService } from './rules.service';

class TestRuleDto {
  @IsObject()
  condition: Record<string, unknown>;

  @IsObject()
  facts: Record<string, unknown>;
}

/** Rule review queue and editor (admin panel / domain expert). */
@ApiTags('Rules (admin)')
@ApiBearerAuth()
@Roles(UserRole.ADMIN, UserRole.EXPERT)
@Controller('rules')
export class RulesController {
  constructor(private readonly rulesService: RulesService) {}

  @Get()
  @ApiOperation({ summary: 'List rules (filter by module, status, scope)' })
  list(@Query() query: ListRulesQueryDto) {
    return this.rulesService.list(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rulesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a rule (starts as draft)' })
  create(@Body() dto: CreateRuleDto) {
    return this.rulesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit a rule (approved rules get a new draft version)' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRuleDto) {
    return this.rulesService.update(id, dto);
  }

  @Post(':id/review')
  @ApiOperation({ summary: 'Approve, reject or archive a rule' })
  review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewRuleDto,
    @CurrentUser('id') reviewerId: string,
  ) {
    return this.rulesService.review(id, dto, reviewerId);
  }

  @Post('test')
  @ApiOperation({ summary: 'Test a JSON-Logic condition against sample facts' })
  test(@Body() dto: TestRuleDto) {
    return this.rulesService.testRule(dto.condition, dto.facts);
  }
}
