import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SearchPlacesQueryDto {
  @ApiPropertyOptional({
    example: 'pathank',
    description: 'Start of a city, town or village name (typos tolerated)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}

/** A birthplace as the app sees it. */
export class PlaceView {
  @ApiProperty({ example: '1260341', description: 'GeoNames id; send it back as placeId' })
  id: string;

  @ApiProperty({ example: 'Pathānkot' })
  name: string;

  @ApiProperty({
    example: 'Pathankot, Punjab',
    description: 'District, state and (outside India) country',
  })
  region: string;

  @ApiProperty({ example: 32.27484 })
  latitude: number;

  @ApiProperty({ example: 75.65287 })
  longitude: number;

  @ApiProperty({ example: 'Asia/Kolkata' })
  timezone: string;

  @ApiProperty({
    example: 'Bombay',
    nullable: true,
    type: String,
    description:
      'The old / alternate name the search matched (e.g. Bombay for Mumbai); null otherwise',
  })
  alsoKnownAs: string | null;
}
