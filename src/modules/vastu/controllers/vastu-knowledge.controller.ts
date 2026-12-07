import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { KNOWLEDGE_CATEGORIES, VASTU_KNOWLEDGE } from '../knowledge/vastu-knowledge.data';

@ApiTags('Vastu — Knowledge')
@Public()
@Controller('vastu/knowledge')
export class VastuKnowledgeController {
  @Get()
  @ApiOperation({ summary: 'Vastu knowledge articles (from Saral Vastu Shastra), optionally by category' })
  @ApiQuery({ name: 'category', required: false, enum: KNOWLEDGE_CATEGORIES })
  list(@Query('category') category?: string) {
    return category ? VASTU_KNOWLEDGE.filter((a) => a.category === category) : VASTU_KNOWLEDGE;
  }

  @Get(':id')
  @ApiOperation({ summary: 'One Vastu knowledge article' })
  get(@Param('id') id: string) {
    const article = VASTU_KNOWLEDGE.find((a) => a.id === id);
    if (!article) throw new NotFoundException('Article not found');
    return article;
  }
}
