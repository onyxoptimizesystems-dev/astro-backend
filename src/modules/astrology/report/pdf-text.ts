/**
 * Text for the kundali PDF in English or Hindi. English goes straight to Helvetica, exactly as
 * before. Hindi text is split into script runs: Devanagari (and the digits and punctuation around
 * it) in Noto Sans Devanagari, Latin in Helvetica, since the Noto font has no Latin letters.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { DEVANAGARI_FONT } from '../constants';
import type { ReportLang } from './report-i18n';

export type Face = 'R' | 'B' | 'I';
type Doc = PDFKit.PDFDocument;
type Opts = PDFKit.Mixins.TextOptions;

const HELVETICA: Record<Face, string> = {
  R: 'Helvetica',
  B: 'Helvetica-Bold',
  I: 'Helvetica-Oblique',
};
export const DEVA_FONT_NAMES: Record<Face, string> = {
  R: 'NotoDeva',
  B: 'NotoDeva-Bold',
  I: 'NotoDeva',
};

/** Helvetica (WinAnsi) has no prime marks or IAST: 12°04′31″ → 12°04'31", Hrāṃ → Hram. */
export const ascii = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/′/g, "'").replace(/″/g, '"').replace(/−/g, '-');

const DEVA = /[ऀ-ॿ᳐-᳿꣠-ꣿ‌‍]/;
const LATIN = /[A-Za-zÀ-ɏḀ-ỿ]/;

let fontCache: { regular: Buffer; bold: Buffer } | null = null;
/** The bundled Noto files (assets/fonts, resolved from this file in src/ or dist/). */
export function devanagariFonts() {
  if (!fontCache) {
    const dir = join(__dirname, '..', '..', '..', '..', DEVANAGARI_FONT.dir);
    fontCache = {
      regular: readFileSync(join(dir, DEVANAGARI_FONT.regular)),
      bold: readFileSync(join(dir, DEVANAGARI_FONT.bold)),
    };
  }
  return fontCache;
}

export interface Run {
  deva: boolean;
  text: string;
}

/** Splits text into Devanagari / other runs; neutral characters stay with the run they sit in. */
export function scriptRuns(text: string, hasDeva: (cp: number) => boolean): Run[] {
  const chars = [...text];
  const runs: Run[] = [];
  const firstStrongDeva = (from: number) => {
    for (let j = from; j < chars.length; j++) {
      if (DEVA.test(chars[j])) return true;
      if (LATIN.test(chars[j])) return false;
    }
    return false;
  };
  chars.forEach((c, i) => {
    const cp = c.codePointAt(0)!;
    let deva: boolean;
    if (DEVA.test(c)) deva = true;
    else if (LATIN.test(c)) deva = false;
    else {
      const cur = runs.at(-1)?.deva ?? firstStrongDeva(i);
      deva = cur && hasDeva(cp);
    }
    const last = runs.at(-1);
    if (last && last.deva === deva) last.text += c;
    else runs.push({ deva, text: c });
  });
  return runs;
}

export interface PdfWriter {
  lang: ReportLang;
  /** Like doc.text(text, opts) or doc.text(text, x, y, opts), in a regular/bold/italic face. */
  text(face: Face, text: string, opts?: Opts): void;
  text(face: Face, text: string, x?: number, y?: number, opts?: Opts): void;
}

export function pdfWriter(doc: Doc, lang: ReportLang): PdfWriter {
  if (lang === 'en') {
    return {
      lang,
      text(face: Face, text: string, a?: number | Opts, y?: number, o?: Opts) {
        doc.font(HELVETICA[face]);
        if (typeof a === 'number') doc.text(text, a, y, o);
        else doc.text(text, a);
      },
    };
  }

  const f = devanagariFonts();
  doc.registerFont(DEVA_FONT_NAMES.R, f.regular);
  doc.registerFont(DEVA_FONT_NAMES.B, f.bold);
  // Glyph coverage of the Noto font, for neutral characters (digits, punctuation, spaces).
  doc.font(DEVA_FONT_NAMES.R);
  const noto = (
    doc as unknown as {
      _font: {
        font: { hasGlyphForCodePoint(cp: number): boolean; ascent: number; unitsPerEm: number };
      };
    }
  )._font.font;
  const hasDeva = (cp: number) => noto.hasGlyphForCodePoint(cp);
  // pdfkit puts each fragment's baseline one font-ascent below y (Helvetica 0.718 em, Noto 0.896):
  // Helvetica runs get Noto's ascent so mixed lines share one baseline.
  const notoAscent = noto.ascent / noto.unitsPerEm;
  const runOpts = (r: Run): Opts =>
    r.deva ? {} : { baseline: -notoAscent * (doc as unknown as { _fontSize: number })._fontSize };
  const fontOf = (face: Face, r: Run) => (r.deva ? DEVA_FONT_NAMES[face] : HELVETICA[face]);
  const textOf = (r: Run) => (r.deva ? r.text : ascii(r.text));

  return {
    lang,
    text(face: Face, text: string, a?: number | Opts, b?: number, c?: Opts) {
      const x = typeof a === 'number' ? a : undefined;
      const y = typeof a === 'number' ? b : undefined;
      const opts: Opts = (typeof a === 'number' ? c : a) ?? {};
      const runs = scriptRuns(text, hasDeva);
      if (runs.length <= 1) {
        const r = runs[0] ?? { deva: false, text: '' };
        doc.font(fontOf(face, r));
        if (x !== undefined) doc.text(textOf(r), x, y, { ...opts, ...runOpts(r) });
        else doc.text(textOf(r), { ...opts, ...runOpts(r) });
        return;
      }
      // One line placed by hand (table cells, right/centred tags and footers).
      if (opts.lineBreak === false || opts.align === 'right' || opts.align === 'center') {
        const x0 = x ?? doc.x;
        const y0 = y ?? doc.y;
        const widths = runs.map((r) => doc.font(fontOf(face, r)).widthOfString(textOf(r)));
        const total = widths.reduce((s, w) => s + w, 0);
        const room = opts.width ?? total;
        let cx =
          opts.align === 'right'
            ? x0 + room - total
            : opts.align === 'center'
              ? x0 + (room - total) / 2
              : x0;
        runs.forEach((r, i) => {
          doc.font(fontOf(face, r)).text(textOf(r), cx, y0, { lineBreak: false, ...runOpts(r) });
          cx += widths[i];
        });
        doc.x = x0;
        doc.y = y0 + doc.currentLineHeight(true);
        return;
      }
      // Wrapped paragraph: the runs continue one another.
      runs.forEach((r, i) => {
        const last = i === runs.length - 1;
        const o: Opts = {
          ...(i === 0 ? opts : {}),
          ...runOpts(r),
          continued: last ? !!opts.continued : true,
        };
        doc.font(fontOf(face, r));
        if (i === 0 && x !== undefined) doc.text(textOf(r), x, y, o);
        else doc.text(textOf(r), o);
      });
    },
  };
}
