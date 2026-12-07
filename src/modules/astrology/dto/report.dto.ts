import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class KundaliReportQueryDto {
  @ApiProperty({ description: 'Signed token from POST /astrology/profiles/:id/report-link' })
  @IsJWT()
  token: string;
}
