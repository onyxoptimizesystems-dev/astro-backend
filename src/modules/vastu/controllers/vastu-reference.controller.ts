import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { VastuReferenceService } from '../services/vastu-reference.service';

@ApiTags('Vastu — Reference')
@Public()
@Controller('vastu/reference')
export class VastuReferenceController {
  constructor(private readonly reference: VastuReferenceService) {}

  @Get('directions')
  @ApiOperation({ summary: '8 directions + Brahmasthan with deity, planet and element' })
  directions() {
    return this.reference.getDirections();
  }

  @Get('zones')
  @ApiOperation({ summary: '16 zones (22.5° each)' })
  zones() {
    return this.reference.getZones();
  }

  @Get('entrance-padas')
  @ApiOperation({ summary: '32 entrance padas of the Vastu Purusha Mandala' })
  entrancePadas() {
    return this.reference.getEntrancePadas();
  }

  @Get('plan-types')
  planTypes() {
    return this.reference.getPlanTypes();
  }

  @Get('room-types')
  roomTypes() {
    return this.reference.getRoomTypes();
  }

  @Get('fixture-types')
  fixtureTypes() {
    return this.reference.getFixtureTypes();
  }
}
