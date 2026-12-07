/** A short-lived link to a kundali PDF. */
export interface ReportLink {
  /** Path under the API base URL, with its signed token, e.g. /astrology/reports/kundali?token=… */
  path: string;
  /** ISO time after which the link stops working. */
  expiresAt: string;
}
