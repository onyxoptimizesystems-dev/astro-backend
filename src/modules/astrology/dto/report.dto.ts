import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsJWT, IsOptional } from 'class-validator';
import { REPORT_LANGS, type ReportLang } from '../report/report-i18n';

export class KundaliReportLinkDto {
  @ApiPropertyOptional({ enum: REPORT_LANGS, default: 'en', description: 'Report language' })
  @IsOptional()
  @IsIn(REPORT_LANGS)
  lang?: ReportLang;
}

export class KundaliReportQueryDto {
  @ApiProperty({ description: 'Signed token from POST /astrology/profiles/:id/report-link' })
  @IsJWT()
  token: string;
}
