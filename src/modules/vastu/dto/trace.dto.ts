import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  PlanEntranceDto,
  PlanFixtureDto,
  PlanRoomDto,
  PlotDetailsDto,
  PointDto,
} from './plan-model.dto';

/** Step 1: the user taps the 4 plot corners on the photo and enters the plot size. */
export class RectifyPhotoDto {
  @ApiProperty({
    example: 1080,
    description: 'Width of the image the user tapped on (as displayed, after EXIF rotation)',
  })
  @IsNumber()
  @Min(1)
  @Max(100000)
  imageWidth: number;

  @ApiProperty({ example: 1440 })
  @IsNumber()
  @Min(1)
  @Max(100000)
  imageHeight: number;

  @ApiProperty({
    type: [PointDto],
    description:
      'Plot corners in that image, in order: top-left, top-right, bottom-right, bottom-left',
  })
  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  corners: PointDto[];

  @ApiProperty({ enum: ['ft', 'm'], example: 'ft' })
  @IsIn(['ft', 'm'])
  unit: 'ft' | 'm';

  @ApiProperty({ example: 30, description: 'Real length of the top edge (top-left → top-right)' })
  @IsNumber()
  @Min(1)
  @Max(10000)
  plotWidth: number;

  @ApiProperty({
    example: 40,
    description: 'Real length of the side edge (top-left → bottom-left)',
  })
  @IsNumber()
  @Min(1)
  @Max(10000)
  plotDepth: number;
}

export class TraceNorthDto {
  @ApiProperty({
    enum: ['drawing', 'compass'],
    description:
      'drawing: angle read from the north arrow on the plan. compass: phone heading while ' +
      'pointing along the plan\'s "up" direction inside the building.',
  })
  @IsIn(['drawing', 'compass'])
  source: 'drawing' | 'compass';

  @ApiPropertyOptional({
    example: 0,
    description: 'drawing only: angle of north, degrees clockwise from the image "up"',
  })
  @ValidateIf((o: TraceNorthDto) => o.source === 'drawing')
  @IsNumber()
  @Min(0)
  @Max(360)
  northAngleDeg?: number;

  @ApiPropertyOptional({
    example: 75,
    description: 'compass only: compass heading (0 = north) the phone pointed at',
  })
  @ValidateIf((o: TraceNorthDto) => o.source === 'compass')
  @IsNumber()
  @Min(0)
  @Max(360)
  headingDeg?: number;

  @ApiPropertyOptional({
    example: 0.5,
    description: 'compass only: magnetic declination to add (India is roughly −1° to +1°)',
  })
  @IsOptional()
  @IsNumber()
  @Min(-30)
  @Max(30)
  declinationDeg?: number;
}

/**
 * Step 2: what the user traced on the corrected image. All coordinates are
 * pixels of that image (origin top-left, y down); the server converts them.
 */
export class TracePlanDto {
  @ApiProperty({ type: [PlanRoomDto], description: 'Room polygons in pixels' })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => PlanRoomDto)
  rooms: PlanRoomDto[];

  @ApiPropertyOptional({ type: [PlanFixtureDto], default: [] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => PlanFixtureDto)
  fixtures: PlanFixtureDto[] = [];

  @ApiPropertyOptional({ type: PlanEntranceDto, nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => PlanEntranceDto)
  entrance: PlanEntranceDto | null = null;

  @ApiPropertyOptional({
    type: [PointDto],
    description:
      'Only for irregular plots: the outline in pixels. Default: the corrected rectangle.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  plotBoundary?: PointDto[];

  @ApiProperty({ type: TraceNorthDto })
  @ValidateNested()
  @Type(() => TraceNorthDto)
  north: TraceNorthDto;

  @ApiPropertyOptional({ type: PlotDetailsDto, default: {} })
  @IsOptional()
  @ValidateNested()
  @Type(() => PlotDetailsDto)
  plotDetails: PlotDetailsDto = {};
}

export class SuggestRoomsDto {
  @ApiPropertyOptional({
    default: false,
    description: 'Ask the AI again instead of returning the cached suggestions (costs a call)',
  })
  @IsOptional()
  @IsBoolean()
  refresh?: boolean;
}
