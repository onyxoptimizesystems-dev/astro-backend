import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { PrashnaCatalogService } from '../services/prashna-catalog.service';

@ApiTags('Prashna — Catalog')
@Public()
@Controller('prashna')
export class PrashnaCatalogController {
  constructor(private readonly catalog: PrashnaCatalogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Question categories, each with the house it is judged from' })
  categories() {
    return this.catalog.categories();
  }

  @Get('excluded-topics')
  @ApiOperation({ summary: "Topics we don't answer, with the reason and where to ask instead" })
  excludedTopics() {
    return this.catalog.excludedTopics();
  }
}
