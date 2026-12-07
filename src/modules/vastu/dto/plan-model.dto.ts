import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  BuildingDetails,
  CARDINALS,
  Cardinal,
  DIRECTIONS_8,
  Direction8,
  EXCAVATION_FINDS,
  ExcavationFind,
  FixtureType,
  InteriorItemType,
  PIT_REFILL,
  PLOT_CORNERS,
  PLOT_SHAPES,
  PlotCorner,
  PlotShape,
  RoomType,
  SiteDetails,
  SOIL_COLOURS,
  STAIR_CLIMBS,
  STAIR_TURNS,
  StairDetails,
  SURROUNDINGS,
  UNDER_STAIRS,
  WATER_PIT,
  ZoneCode8,
} from '../constants';

export class PointDto {
  @ApiProperty({ example: 0 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  x: number;

  @ApiProperty({ example: 0 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  y: number;
}

export class InteriorRectDto {
  @ApiProperty({ example: 2 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  x: number;

  @ApiProperty({ example: 2 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  y: number;

  @ApiProperty({ example: 6 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0.1)
  w: number;

  @ApiProperty({ example: 6.5 })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0.1)
  h: number;
}

export class InteriorItemDto {
  @ApiProperty({ example: 'bed-1' })
  @IsString()
  @MaxLength(64)
  id: string;

  @ApiProperty({ enum: InteriorItemType })
  @IsEnum(InteriorItemType)
  type: InteriorItemType;

  @ApiPropertyOptional({ example: 'King bed' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiProperty({ type: InteriorRectDto })
  @ValidateNested()
  @Type(() => InteriorRectDto)
  rect: InteriorRectDto;

  @ApiPropertyOptional({
    nullable: true,
    example: 135,
    description:
      'Rotation of the item on the drawing, 0–359° clockwise from up. Its front points this way ' +
      '(bed: head, locker: door, others: the person using it). null = not set.',
  })
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(360)
  facingDeg?: number | null;
}

export class RoomInteriorDto {
  @ApiProperty({ type: [InteriorItemDto] })
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => InteriorItemDto)
  items: InteriorItemDto[];
}

export class PlanRoomDto {
  @ApiProperty({ example: 'kitchen-1' })
  @IsString()
  @MaxLength(64)
  id: string;

  @ApiProperty({ enum: RoomType })
  @IsEnum(RoomType)
  type: RoomType;

  @ApiPropertyOptional({ example: 'Kitchen' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiProperty({ type: [PointDto] })
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  polygon: PointDto[];

  @ApiPropertyOptional({
    type: RoomInteriorDto,
    description: 'Furniture and fittings inside the room',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => RoomInteriorDto)
  interior?: RoomInteriorDto;
}

export class PlanFixtureDto {
  @ApiProperty({ example: 'borewell-1' })
  @IsString()
  @MaxLength(64)
  id: string;

  @ApiProperty({ enum: FixtureType })
  @IsEnum(FixtureType)
  type: FixtureType;

  @ApiProperty({ type: PointDto })
  @ValidateNested()
  @Type(() => PointDto)
  point: PointDto;
}

export class PlanEntranceDto {
  @ApiProperty({ type: PointDto })
  @ValidateNested()
  @Type(() => PointDto)
  point: PointDto;

  @ApiPropertyOptional({ example: 'Main door' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;
}

export class PlotBoundaryDto {
  @ApiProperty({
    type: [PointDto],
    description: 'Plot outline, ≥ 3 points, in drawing coordinates',
  })
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  boundary: PointDto[];
}


/** Land tests and surroundings (book ch. 2, 6). */
export class SiteDetailsDto implements SiteDetails {
  @ApiPropertyOptional({ enum: SOIL_COLOURS })
  @IsOptional()
  @IsIn(SOIL_COLOURS)
  soilColour?: (typeof SOIL_COLOURS)[number] | null;

  @ApiPropertyOptional({ enum: PIT_REFILL })
  @IsOptional()
  @IsIn(PIT_REFILL)
  pitRefill?: (typeof PIT_REFILL)[number] | null;

  @ApiPropertyOptional({ enum: WATER_PIT })
  @IsOptional()
  @IsIn(WATER_PIT)
  waterPit?: (typeof WATER_PIT)[number] | null;

  @ApiPropertyOptional({ enum: EXCAVATION_FINDS, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(EXCAVATION_FINDS, { each: true })
  finds?: ExcavationFind[];

  @ApiPropertyOptional({ enum: SURROUNDINGS, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(SURROUNDINGS, { each: true })
  surroundings?: (typeof SURROUNDINGS)[number][];
}

export class StairDetailsDto implements StairDetails {
  @ApiPropertyOptional({ enum: STAIR_CLIMBS })
  @IsOptional()
  @IsIn(STAIR_CLIMBS)
  climb?: (typeof STAIR_CLIMBS)[number] | null;

  @ApiPropertyOptional({ enum: STAIR_TURNS })
  @IsOptional()
  @IsIn(STAIR_TURNS)
  turn?: (typeof STAIR_TURNS)[number] | null;

  @ApiPropertyOptional({ example: 17 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(200)
  steps?: number | null;

  @ApiPropertyOptional({ enum: UNDER_STAIRS })
  @IsOptional()
  @IsIn(UNDER_STAIRS)
  under?: (typeof UNDER_STAIRS)[number] | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  spiral?: boolean | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  visibleFromEntrance?: boolean | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  overMainDoor?: boolean | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  pillarBelow?: boolean | null;
}

/** Doors, windows, stairs and shop shutters (book ch. 3, 5). */
export class BuildingDetailsDto implements BuildingDetails {
  @ApiPropertyOptional({ enum: CARDINALS, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(CARDINALS, { each: true })
  doorSides?: Cardinal[];

  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(500)
  doorCount?: number | null;

  @ApiPropertyOptional({ example: 11 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(500)
  windowCount?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bigWindowsSouthWest?: boolean | null;

  @ApiPropertyOptional({ type: StairDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => StairDetailsDto)
  stairs?: StairDetailsDto;

  @ApiPropertyOptional({ enum: DIRECTIONS_8, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(DIRECTIONS_8, { each: true })
  shuttersOpen?: Direction8[];

  @ApiPropertyOptional({ enum: DIRECTIONS_8, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(DIRECTIONS_8, { each: true })
  shuttersClosed?: Direction8[];
}

export class PlotDetailsDto {
  @ApiPropertyOptional({ enum: DIRECTIONS_8, isArray: true, example: ['N', 'E'] })
  @IsOptional()
  @IsArray()
  @IsIn(DIRECTIONS_8, { each: true })
  roadSides?: Direction8[];

  @ApiPropertyOptional({ enum: DIRECTIONS_8, nullable: true })
  @IsOptional()
  @IsIn(DIRECTIONS_8)
  slopeTowards?: Direction8 | null;

  @ApiPropertyOptional({ enum: [...DIRECTIONS_8, 'C'], isArray: true, example: ['SW', 'S'] })
  @IsOptional()
  @IsArray()
  @IsIn([...DIRECTIONS_8, 'C'], { each: true })
  highSides?: ZoneCode8[];

  @ApiPropertyOptional({ enum: DIRECTIONS_8, isArray: true, example: ['NE'] })
  @IsOptional()
  @IsArray()
  @IsIn(DIRECTIONS_8, { each: true })
  lowSides?: Direction8[];

  @ApiPropertyOptional({ enum: PLOT_SHAPES })
  @IsOptional()
  @IsIn(PLOT_SHAPES)
  declaredShape?: PlotShape | null;

  @ApiPropertyOptional({ enum: PLOT_CORNERS, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(PLOT_CORNERS, { each: true })
  extendedCorners?: PlotCorner[];

  @ApiPropertyOptional({ enum: PLOT_CORNERS, isArray: true })
  @IsOptional()
  @IsArray()
  @IsIn(PLOT_CORNERS, { each: true })
  cutCorners?: PlotCorner[];

  @ApiPropertyOptional({ type: () => SiteDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => SiteDetailsDto)
  site?: SiteDetailsDto;

  @ApiPropertyOptional({ type: () => BuildingDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => BuildingDetailsDto)
  building?: BuildingDetailsDto;
}

/** Body of the user-correction screen: the vector model of one floor. */
export class PlanModelDto {
  @ApiProperty({ enum: ['ft', 'm'], example: 'ft' })
  @IsIn(['ft', 'm'])
  unit: 'ft' | 'm';

  @ApiProperty({
    example: 0,
    description: "Angle of true north, degrees clockwise from the drawing's up (+Y) axis",
  })
  @IsNumber()
  @Min(0)
  @Max(360)
  northAngleDeg: number;

  @ApiProperty({ type: PlotBoundaryDto })
  @ValidateNested()
  @Type(() => PlotBoundaryDto)
  plot: PlotBoundaryDto;

  @ApiProperty({ type: [PlanRoomDto] })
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

  @ApiPropertyOptional({ type: PlotDetailsDto, default: {} })
  @IsOptional()
  @ValidateNested()
  @Type(() => PlotDetailsDto)
  plotDetails: PlotDetailsDto = {};
}
