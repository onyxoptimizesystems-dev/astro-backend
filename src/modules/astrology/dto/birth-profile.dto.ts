import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsIn, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { BirthGender, BirthRelation } from '../entities/astrology-birth-profile.entity';

export const RELATIONS: BirthRelation[] = ['self', 'spouse', 'child', 'parent', 'other'];
export const GENDERS: BirthGender[] = ['male', 'female', 'other'];

export class CreateBirthProfileDto {
  @ApiProperty({ example: 'Aarav Sharma' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiProperty({ enum: RELATIONS, example: 'self' })
  @IsIn(RELATIONS)
  relation: BirthRelation;

  @ApiProperty({ enum: GENDERS, example: 'male' })
  @IsIn(GENDERS)
  gender: BirthGender;

  @ApiProperty({
    example: '1994-08-17T06:40:00',
    description:
      'Local wall-clock time at the birthplace, no offset. The offset comes from the place timezone on that date.',
  })
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, {
    message: 'birthDateTime must be YYYY-MM-DDTHH:mm[:ss]',
  })
  birthDateTime: string;

  @ApiProperty({ example: '1269515', description: 'Id from GET /places (a GeoNames id)' })
  @IsString()
  @MaxLength(80)
  placeId: string;
}

/** PATCH body: any field of the create body. A new date, time or place recomputes the birth instant. */
export class UpdateBirthProfileDto extends PartialType(CreateBirthProfileDto) {}

/** What the app sees for a saved profile. */
export class BirthProfileView {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ enum: RELATIONS }) relation: BirthRelation;
  @ApiProperty({ enum: GENDERS }) gender: BirthGender;
  @ApiProperty({ example: '1994-08-17T06:40:00' }) birthDateTime: string;
  @ApiProperty({ example: 'Jaipur, Rajasthan' }) place: string;
  @ApiProperty() latitude: number;
  @ApiProperty() longitude: number;
  @ApiProperty({ example: 'Asia/Kolkata' }) timezone: string;
  @ApiProperty({ description: "The user's own chart, shown on Home (one per user)" })
  isSelf: boolean;
}
