/**
 * Writes the astrology data the app's mocks use, computed by the real engine, as JSON into
 * astroapp/src/data/astrology. Needs the places table (run `npm run import:places` first).
 * Rerun after changing the engine, the places or the Kundali / KP / Varshphal / Milan shape:
 *   npm run export:astrology-app
 */
import 'reflect-metadata';
import { mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { In, Not } from 'typeorm';
import dataSource from '../src/database/data-source';
import { PLACE_SEARCH } from '../src/modules/astrology/constants';
import { dailyPanchang } from '../src/modules/astrology/engine/daily-panchang.engine';
import { kpChart } from '../src/modules/astrology/engine/kp.engine';
import { kpPromise, kpPromises } from '../src/modules/astrology/engine/kp-promise.engine';
import { kpTimeline } from '../src/modules/astrology/engine/kp-timeline.engine';
import { kpRulingPlanets } from '../src/modules/astrology/engine/kp-ruling.engine';
import { KP_HOUSE_GROUPS } from '../src/modules/astrology/knowledge/kp-house-groups.data';
import { buildKundali } from '../src/modules/astrology/engine/kundali.builder';
import { kundliMilan, MilanSide } from '../src/modules/astrology/engine/milan.engine';
import { localToUtc, zoneDate } from '../src/modules/astrology/engine/time.utils';
import { transitAt } from '../src/modules/astrology/engine/transit.engine';
import { currentVarshaYear, varshphal } from '../src/modules/astrology/engine/varshphal.engine';
import { PlaceAlias } from '../src/modules/astrology/entities/place-alias.entity';
import { Place } from '../src/modules/astrology/entities/place.entity';
import { PlacesService } from '../src/modules/astrology/services/places.service';

/** How many of the biggest places the offline mock can search. */
const MOCK_HOME_PLACES = 700;
const MOCK_WORLD_PLACES = 100;
/** Varshphal years exported either side of the running one. */
const MOCK_VARSHPHAL_SPAN = 2;

/** The mock's saved profile; keep in sync with astroapp/src/services/mocks/astrology.ts. */
const SAMPLE = {
  id: 'bp_self',
  name: 'Aarav Sharma',
  relation: 'self',
  gender: 'male',
  birthDateTime: '1994-08-17T06:40:00',
  /** GeoNames id of Jaipur. */
  placeId: '1269515',
};

/** A second mock profile, so Kundli Milan can be tried offline (girl, matched with SAMPLE). */
const PARTNER = {
  id: 'bp_partner',
  name: 'Diya Verma',
  relation: 'spouse',
  gender: 'female',
  birthDateTime: '1996-03-02T19:15:00',
  /** GeoNames id of Delhi. */
  placeId: '1273294',
};

const out = resolve(process.argv[2] ?? join(__dirname, '../../astroapp/src/data/astrology'));

const write = (name: string, data: unknown) => {
  writeFileSync(join(out, name), JSON.stringify(data, null, 1) + '\n');
  console.log(`wrote ${join(out, name)}`);
};

async function run(): Promise<void> {
  await dataSource.initialize();
  try {
    const repo = dataSource.getRepository(Place);
    const places = new PlacesService(repo);
    // Mostly home-country places (district HQs and up), plus the biggest cities abroad.
    const byRank = { rank: 'DESC', population: 'DESC' } as const;
    const top = [
      ...(await repo.find({
        where: { countryCode: PLACE_SEARCH.homeCountry },
        order: byRank,
        take: MOCK_HOME_PLACES,
      })),
      ...(await repo.find({
        where: { countryCode: Not(PLACE_SEARCH.homeCountry) },
        order: byRank,
        take: MOCK_WORLD_PLACES,
      })),
    ];
    if (!top.length) throw new Error('places table is empty: run `npm run import:places` first');
    const place = await places.findById(SAMPLE.placeId);
    if (!place) throw new Error(`Sample place ${SAMPLE.placeId} not found`);

    const profile = {
      id: SAMPLE.id,
      name: SAMPLE.name,
      relation: SAMPLE.relation,
      gender: SAMPLE.gender,
      birthDateTime: SAMPLE.birthDateTime,
      place: [place.name, place.region].filter(Boolean).join(', '),
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
      isSelf: true,
    };

    mkdirSync(out, { recursive: true });
    write(
      'places.json',
      top.map((p) => places.toView(p)),
    );
    // Old / alternate names of those places, so the mock can find Mumbai from "Bombay" too.
    const aliases = await dataSource.getRepository(PlaceAlias).find({
      where: { geonameId: In(top.map((p) => p.geonameId)) },
      order: { geonameId: 'ASC', createdAt: 'ASC' },
    });
    const byPlace: Record<string, string[]> = {};
    for (const a of aliases) (byPlace[String(a.geonameId)] ??= []).push(a.name);
    write('place-aliases.json', byPlace);
    write('sample-profile.json', profile);
    const birthUtcMs = localToUtc(profile.birthDateTime, profile.timezone);
    write(
      'sample-kundali.json',
      buildKundali({
        profileId: profile.id,
        name: profile.name,
        utcMs: birthUtcMs,
        latitude: profile.latitude,
        longitude: profile.longitude,
        timeZone: profile.timezone,
      }),
    );
    // Gochar on the export day; the mock serves it for any date.
    write(
      'sample-transit.json',
      transitAt({
        profileId: profile.id,
        birthUtcMs,
        latitude: profile.latitude,
        longitude: profile.longitude,
        timeZone: profile.timezone,
        atMs: Date.now(),
      }),
    );
    const birth = {
      profileId: profile.id,
      name: profile.name,
      birthUtcMs,
      latitude: profile.latitude,
      longitude: profile.longitude,
      timeZone: profile.timezone,
    };
    const kp = kpChart({ ...birth, utcMs: birthUtcMs });
    write('sample-kp.json', kp);
    write('sample-kp-promises.json', kpPromises(kp, KP_HOUSE_GROUPS));
    // One timeline per matter, keyed by matter; the mock serves the one asked for.
    write(
      'sample-kp-timelines.json',
      Object.fromEntries(
        KP_HOUSE_GROUPS.map((group) => [
          group.matter,
          kpTimeline({
            chart: kp,
            group,
            status: kpPromise(kp, group).status,
            birthMs: birthUtcMs,
            nowMs: Date.now(),
            timeZone: profile.timezone,
          }),
        ]),
      ),
    );
    // Ruling Planets now at the sample place; the mock serves this for any place.
    write(
      'sample-kp-ruling.json',
      kpRulingPlanets({
        utcMs: Date.now(),
        latitude: place.latitude,
        longitude: place.longitude,
        timeZone: place.timezone,
        place: { id: place.id, name: [place.name, place.region].filter(Boolean).join(', ') },
      }),
    );
    // A few annual charts around the running varsha; the mock serves only these years.
    const running = currentVarshaYear(birthUtcMs, Date.now());
    write(
      'sample-varshphal.json',
      Array.from({ length: 2 * MOCK_VARSHPHAL_SPAN + 1 }, (_, i) =>
        varshphal(birth, running - MOCK_VARSHPHAL_SPAN + i),
      ),
    );
    // Kundli Milan of the sample (boy) with the partner profile (girl).
    const partnerPlace = await places.findById(PARTNER.placeId);
    if (!partnerPlace) throw new Error(`Partner place ${PARTNER.placeId} not found`);
    const partner = {
      id: PARTNER.id,
      name: PARTNER.name,
      relation: PARTNER.relation,
      gender: PARTNER.gender,
      birthDateTime: PARTNER.birthDateTime,
      place: [partnerPlace.name, partnerPlace.region].filter(Boolean).join(', '),
      latitude: partnerPlace.latitude,
      longitude: partnerPlace.longitude,
      timezone: partnerPlace.timezone,
      isSelf: false,
    };
    const milanSide = (p: typeof profile): MilanSide => {
      const k = buildKundali({
        profileId: p.id,
        name: p.name,
        utcMs: localToUtc(p.birthDateTime, p.timezone),
        latitude: p.latitude,
        longitude: p.longitude,
        timeZone: p.timezone,
      });
      const manglik = k.doshas.find((d) => d.name === 'Manglik')!;
      return {
        profileId: p.id,
        name: p.name,
        moonLongitude: k.planets.find((x) => x.code === 'Mo')!.longitude,
        manglik: manglik.present,
        manglikNote: manglik.note,
      };
    };
    write('sample-milan.json', {
      partner,
      milan: kundliMilan(milanSide(profile), milanSide(partner)),
    });
    // Today's panchang at the sample place; the mock serves it for any date and place.
    write(
      'sample-panchang.json',
      dailyPanchang({
        date: zoneDate(Date.now(), profile.timezone),
        placeId: place.id,
        location: profile.place,
        latitude: profile.latitude,
        longitude: profile.longitude,
        timeZone: profile.timezone,
      }),
    );
  } finally {
    await dataSource.destroy();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
