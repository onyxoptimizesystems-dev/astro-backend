import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { SearchPlacesQueryDto } from '../dto';
import { PlacesService } from '../services/places.service';

@ApiTags('Astrology — Places')
@Public()
@Controller('places')
export class PlacesController {
  constructor(private readonly places: PlacesService) {}

  @Get()
  @ApiOperation({ summary: 'Search birthplaces (coordinates + IANA timezone)' })
  search(@Query() query: SearchPlacesQueryDto) {
    return this.places.search(query.q);
  }
}
