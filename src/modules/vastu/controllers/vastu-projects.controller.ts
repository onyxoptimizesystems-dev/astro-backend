import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import {
  CreateVastuPlanDto,
  CreateVastuProjectDto,
  ListVastuProjectsQueryDto,
  UpdateVastuProjectDto,
} from '../dto';
import { VastuPlansService } from '../services/vastu-plans.service';
import { VastuProjectsService } from '../services/vastu-projects.service';

@ApiTags('Vastu — Projects')
@ApiBearerAuth()
@Controller('vastu/projects')
export class VastuProjectsController {
  constructor(
    private readonly projects: VastuProjectsService,
    private readonly plans: VastuPlansService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a Vastu project (a property)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateVastuProjectDto) {
    return this.projects.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List my Vastu projects' })
  list(@CurrentUser() user: AuthUser, @Query() query: ListVastuProjectsQueryDto) {
    return this.projects.list(user, query);
  }

  @Get(':projectId')
  @ApiOperation({ summary: 'Get a project with its plans' })
  findOne(@CurrentUser() user: AuthUser, @Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.projects.findAccessible(user, projectId, true);
  }

  @Patch(':projectId')
  update(
    @CurrentUser() user: AuthUser,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: UpdateVastuProjectDto,
  ) {
    return this.projects.update(user, projectId, dto);
  }

  @Delete(':projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.projects.remove(user, projectId);
  }

  @Post(':projectId/plans')
  @ApiOperation({
    summary: 'Add a floor plan',
    description:
      'With fileType/fileName/contentType: returns a signed URL — PUT the file there, then call ' +
      'POST /vastu/plans/:planId/upload-complete. Without a file: the plan starts as a manual model draft.',
  })
  createPlan(
    @CurrentUser() user: AuthUser,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateVastuPlanDto,
  ) {
    return this.plans.create(user, projectId, dto);
  }
}
