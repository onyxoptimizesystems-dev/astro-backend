import { Controller, Get, Query, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { KundaliReportQueryDto } from '../dto';
import { AstrologyReportService } from '../services/astrology-report.service';

@ApiTags('Astrology — Reports')
@Controller('astrology/reports')
export class AstrologyReportsController {
  constructor(private readonly reports: AstrologyReportService) {}

  /** Public by design: the signed, 10-minute token is the credential (opened outside the app). */
  @Public()
  @Get('kundali')
  @ApiProduces('application/pdf')
  @ApiOperation({ summary: 'Janam kundali PDF behind a signed link from POST …/report-link' })
  async kundali(
    @Query() query: KundaliReportQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { fileName, pdf } = await this.reports.render(query.token);
    // Helmet's API-wide CSP (object-src 'none', upgrade-insecure-requests) leaves the browser's
    // built-in PDF viewer blank; a PDF runs no scripts, so it gets its own narrow policy.
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; object-src 'self'; img-src 'self' data:",
    );
    // The URL carries a token: never cache it.
    res.setHeader('Cache-Control', 'no-store');
    return new StreamableFile(pdf, {
      type: 'application/pdf',
      disposition: `inline; filename="${fileName}"`,
    });
  }
}
