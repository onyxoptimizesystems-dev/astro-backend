/**
 * Loads GeoNames populated places into the `places` table for birthplace search, with their
 * Latin-script alternate names (Bombay, Allahabad, Madras…) into `place_aliases`.
 * India is imported in full (villages included); other countries from cities500.
 * Idempotent (upserts by geonameId) — rerun every few months for updates:
 *
 *   npm run import:places                 downloads into a fresh temp folder
 *   npm run import:places -- /path/dir    reuses files already downloaded there
 *
 * Data © GeoNames (geonames.org), CC BY 4.0 — the app shows this credit.
 * Needs the `unzip` command (macOS / Linux have it).
 */
import 'reflect-metadata';
import { spawn } from 'child_process';
import { createWriteStream, existsSync, mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { createInterface } from 'readline';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { In } from 'typeorm';
import dataSource from '../src/database/data-source';
import { GEONAMES, PLACE_ALIASES, PLACE_RANKS } from '../src/modules/astrology/constants';
import { PlaceAlias } from '../src/modules/astrology/entities/place-alias.entity';
import { Place } from '../src/modules/astrology/entities/place.entity';
import { toSearchKey } from '../src/modules/astrology/services/places.service';

type PlaceRow = Omit<Place, 'id' | 'createdAt' | 'updatedAt'>;
type AliasRow = Pick<PlaceAlias, 'geonameId' | 'name' | 'searchName'>;

/** Latin-script alternate names worth searching, de-duplicated and without codes or the main name. */
function aliasesFor(geonameId: number, altNames: string, mainKey: string): AliasRow[] {
  const seen = new Set([mainKey]);
  const out: AliasRow[] = [];
  for (const raw of altNames.split(',')) {
    const name = raw.trim();
    const key = toSearchKey(name);
    if (out.length >= PLACE_ALIASES.maxPerPlace) break;
    if (name.length < PLACE_ALIASES.minLength || name.length > 200 || seen.has(key)) continue;
    if (
      PLACE_ALIASES.codePattern.test(name) ||
      name.includes(' - ') ||
      !PLACE_ALIASES.allowedKey.test(key)
    )
      continue;
    seen.add(key);
    out.push({ geonameId, name, searchName: key });
  }
  return out;
}

const dir = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), 'geonames-'));

async function download(file: string): Promise<string> {
  const path = join(dir, file);
  if (existsSync(path)) return path;
  const res = await fetch(`${GEONAMES.baseUrl}/${file}`);
  if (!res.ok || !res.body) throw new Error(`Download failed: ${file} (${res.status})`);
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(path));
  console.log(`downloaded ${file}`);
  return path;
}

/** "code<TAB>name…" lookup files (admin1CodesASCII, admin2Codes). */
const codeNames = (path: string) =>
  new Map(
    readFileSync(path, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => l.split('\t'))
      .map((c) => [c[0], c[1]] as const),
  );

const countryNames = (path: string) =>
  new Map(
    readFileSync(path, 'utf8')
      .split('\n')
      .filter((l) => l && !l.startsWith('#'))
      .map((l) => l.split('\t'))
      .map((c) => [c[0], c[4]] as const),
  );

/** Streams the .txt inside a GeoNames zip line by line (no shell; arguments passed as data). */
async function* zipLines(zipPath: string, entry: string): AsyncGenerator<string> {
  const child = spawn('unzip', ['-p', zipPath, entry], { stdio: ['ignore', 'pipe', 'inherit'] });
  // Listen before reading: 'close' can fire while the last lines are still being consumed.
  const closed = new Promise<number>((r) => child.on('close', r));
  yield* createInterface({ input: child.stdout, crlfDelay: Infinity });
  const code = await closed;
  if (code !== 0) throw new Error(`unzip failed for ${zipPath} (${code})`);
}

async function run(): Promise<void> {
  console.log(`working folder: ${dir}`);
  const admin1 = codeNames(await download('admin1CodesASCII.txt'));
  const admin2 = codeNames(await download('admin2Codes.txt'));
  const countries = countryNames(await download('countryInfo.txt'));
  const sources = [
    ...GEONAMES.fullCountries.map((cc) => ({
      zip: `${cc}.zip`,
      entry: `${cc}.txt`,
      skipFull: false,
    })),
    { zip: `${GEONAMES.worldFile}.zip`, entry: `${GEONAMES.worldFile}.txt`, skipFull: true },
  ];

  await dataSource.initialize();
  let total = 0;
  let totalAliases = 0;
  try {
    for (const src of sources) {
      const zip = await download(src.zip);
      let batch: PlaceRow[] = [];
      let aliases: AliasRow[] = [];
      let count = 0;
      // Places upserted and their aliases replaced together, so search never sees half a batch.
      const flush = async () => {
        if (!batch.length) return;
        const ids = batch.map((p) => p.geonameId);
        await dataSource.transaction(async (tx) => {
          await tx.getRepository(Place).upsert(batch, ['geonameId']);
          await tx.getRepository(PlaceAlias).delete({ geonameId: In(ids) });
          for (let i = 0; i < aliases.length; i += GEONAMES.batchSize * 2) {
            await tx.getRepository(PlaceAlias).insert(aliases.slice(i, i + GEONAMES.batchSize * 2));
          }
        });
        count += batch.length;
        totalAliases += aliases.length;
        batch = [];
        aliases = [];
      };
      for await (const line of zipLines(zip, src.entry)) {
        const c = line.split('\t');
        // 0 id, 1 name, 2 asciiname, 3 alternatenames, 4 lat, 5 lon, 6 class, 7 code, 8 country, 10 admin1, 11 admin2, 14 population, 17 timezone
        if (c[6] !== 'P' || GEONAMES.skipFeatureCodes.includes(c[7]) || !c[17]) continue;
        if (src.skipFull && GEONAMES.fullCountries.includes(c[8])) continue;
        const geonameId = Number(c[0]);
        const searchName = toSearchKey(c[2] || c[1]).slice(0, 200);
        aliases.push(...aliasesFor(geonameId, c[3], searchName));
        batch.push({
          geonameId,
          name: c[1].slice(0, 200),
          searchName,
          district: admin2.get(`${c[8]}.${c[10]}.${c[11]}`)?.slice(0, 120) ?? null,
          state: admin1.get(`${c[8]}.${c[10]}`)?.slice(0, 120) ?? null,
          countryCode: c[8],
          countryName: (countries.get(c[8]) ?? c[8]).slice(0, 80),
          latitude: Number(c[4]),
          longitude: Number(c[5]),
          timezone: c[17],
          population: Math.min(Number(c[14]) || 0, 2_147_483_647),
          rank: PLACE_RANKS[c[7]] ?? 0,
        });
        if (batch.length >= GEONAMES.batchSize) await flush();
      }
      await flush();
      console.log(`${src.entry}: ${count} places`);
      total += count;
    }
    console.log(`Imported ${total} places and ${totalAliases} alternate names.`);
  } finally {
    await dataSource.destroy();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
