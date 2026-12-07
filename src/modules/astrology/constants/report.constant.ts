/** Signed, short-lived links that open a kundali PDF without a bearer header (e.g. in Safari). */
export const KUNDALI_REPORT_LINK = {
  /** Lifetime of a link, seconds. */
  ttlSeconds: 10 * 60,
  /** Added to the access-token secret so report and access tokens never verify as each other. */
  secretSuffix: ':kundali-report',
  /** Path under the API prefix that serves the PDF; the token goes in ?token=. */
  path: '/astrology/reports/kundali',
};
