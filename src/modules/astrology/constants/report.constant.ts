/** Signed, short-lived links that open a kundali PDF without a bearer header (e.g. in Safari). */
export const KUNDALI_REPORT_LINK = {
  /** Lifetime of a link, seconds. */
  ttlSeconds: 10 * 60,
  /** Added to the access-token secret so report and access tokens never verify as each other. */
  secretSuffix: ':kundali-report',
  /** Path under the API prefix that serves the PDF; the token goes in ?token=. */
  path: '/astrology/reports/kundali',
};

/**
 * Noto Sans Devanagari (SIL Open Font License 1.1, see assets/fonts/OFL.txt), embedded in the
 * Hindi kundali PDF. Static TTFs from github.com/notofonts; it has no Latin letters, so Latin
 * runs stay in Helvetica.
 */
export const DEVANAGARI_FONT = {
  dir: 'assets/fonts',
  regular: 'NotoSansDevanagari-Regular.ttf',
  bold: 'NotoSansDevanagari-Bold.ttf',
};
