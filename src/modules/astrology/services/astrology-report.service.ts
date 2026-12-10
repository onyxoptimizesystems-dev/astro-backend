import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../../../common/constants';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { jwtConfig } from '../../../config';
import { KUNDALI_REPORT_LINK } from '../constants';
import { buildKundali } from '../engine/kundali.builder';
import { ReportLink } from '../interfaces/report.interface';
import { buildKundaliReportPdf } from '../report/kundali-report.pdf';
import { REPORT_LANGS, type ReportLang } from '../report/report-i18n';
import { AstrologyProfilesService } from './astrology-profiles.service';

interface ReportTokenPayload {
  /** Birth profile id. */
  sub: string;
  uid: string;
  role: UserRole;
  /** Report language (absent on links signed before Hindi reports: English). */
  lang?: ReportLang;
}

export interface KundaliPdf {
  fileName: string;
  pdf: Buffer;
}

/** Kundali PDF: issues signed links for a profile and renders the PDF behind one. */
@Injectable()
export class AstrologyReportService {
  private readonly secret: string;

  constructor(
    private readonly profiles: AstrologyProfilesService,
    private readonly jwt: JwtService,
    @Inject(jwtConfig.KEY) jwtCfg: ConfigType<typeof jwtConfig>,
  ) {
    this.secret = jwtCfg.accessSecret + KUNDALI_REPORT_LINK.secretSuffix;
  }

  async createLink(
    user: AuthUser,
    profileId: string,
    lang: ReportLang = 'en',
  ): Promise<ReportLink> {
    await this.profiles.findAccessible(user, profileId);
    const payload: ReportTokenPayload = { sub: profileId, uid: user.id, role: user.role, lang };
    const token = await this.jwt.signAsync(payload, {
      secret: this.secret,
      expiresIn: KUNDALI_REPORT_LINK.ttlSeconds,
    });
    return {
      path: `${KUNDALI_REPORT_LINK.path}?token=${encodeURIComponent(token)}`,
      expiresAt: new Date(Date.now() + KUNDALI_REPORT_LINK.ttlSeconds * 1000).toISOString(),
    };
  }

  async render(token: string): Promise<KundaliPdf> {
    let claims: ReportTokenPayload;
    try {
      claims = await this.jwt.verifyAsync<ReportTokenPayload>(token, { secret: this.secret });
    } catch {
      throw new UnauthorizedException('This report link is invalid or has expired');
    }
    // Access is re-checked, so a link stops working if the profile is removed or shared access ends.
    // The chart is built from the profile as it is now, so an edited profile prints its new chart.
    const p = await this.profiles.findAccessible({ id: claims.uid, role: claims.role }, claims.sub);
    const kundali = buildKundali({
      profileId: p.id,
      name: p.name,
      utcMs: p.birthUtc.getTime(),
      latitude: p.latitude,
      longitude: p.longitude,
      timeZone: p.timezone,
    });
    const pdf = await buildKundaliReportPdf(kundali, {
      birthDateTime: p.birthDateTime,
      place: p.place,
      timezone: p.timezone,
      generatedAt: new Date(),
      lang: REPORT_LANGS.includes(claims.lang as ReportLang) ? claims.lang : 'en',
    });
    const slug =
      p.name
        .replace(/[^\w]+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase() || 'kundali';
    const suffix = claims.lang === 'hi' ? '-hi' : '';
    return { fileName: `kundali-${slug}${suffix}.pdf`, pdf };
  }
}
