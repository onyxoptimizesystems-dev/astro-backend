import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { ASHTAMANGALA_MAX, LAGNA_LETTERS, NUMBER_LAGNA_MAX } from '../constants';
import { PRASHNA_CATEGORIES } from '../knowledge/prashna-categories.data';

export class AskPrashnaDto {
  @ApiProperty({ example: 'job', enum: PRASHNA_CATEGORIES.map((c) => c.id) })
  @IsIn(PRASHNA_CATEGORIES.map((c) => c.id))
  categoryId: string;

  @ApiProperty({ example: 'Will I get the job I interviewed for last week?' })
  @IsString()
  @Length(8, 500)
  question: string;

  @ApiPropertyOptional({
    example: 26.9124,
    description: 'Device location. Without it the first saved profile city is used.',
  })
  @ValidateIf((o: AskPrashnaDto) => o.longitude !== undefined)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ example: 75.7873 })
  @ValidateIf((o: AskPrashnaDto) => o.latitude !== undefined)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    example: 7,
    description: 'Aroodha: the sign (1 = Aries … 12 = Pisces) the querent chose. Without it the Moon sign is used.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  aroodhaSign?: number;

  @ApiPropertyOptional({
    example: 42,
    description: 'A number 1–108 that sets the lagna instead of the time (Uttara Kalamrita). Not with firstLetter.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(NUMBER_LAGNA_MAX)
  number?: number;

  @ApiPropertyOptional({
    example: 'क',
    enum: LAGNA_LETTERS,
    description: 'First letter of the question (Devanagari) that sets the lagna instead of the time. Not with number.',
  })
  @IsOptional()
  @IsIn(LAGNA_LETTERS)
  firstLetter?: string;

  @ApiPropertyOptional({
    example: [3, 5, 1],
    type: [Number],
    description: 'Ritual mode (ashtamangala): three numbers 1–8 for the left, middle and right heap. Never changes the verdict.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(ASHTAMANGALA_MAX, { each: true })
  ashtamangala?: number[];
}
