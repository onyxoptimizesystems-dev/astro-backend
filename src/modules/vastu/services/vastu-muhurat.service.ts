import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DISCLAIMER_EN } from '../../../common/constants';
import { DEFAULT_MUHURAT_PLACE, RAHU_KAAL_PART } from '../constants';
import { MuhuratQueryDto } from '../dto';
import { evaluateMuhurat } from '../engine/muhurat.engine';
import { addDays, computePanchang, localDate } from '../engine/panchang.engine';
import type {
  MuhuratActivityInfo,
  MuhuratPlace,
  MuhuratResult,
  MuhuratVerdict,
} from '../interfaces/muhurat.interface';
import { MUHURAT_RULES, MuhuratActivity, MuhuratActivityRule } from '../knowledge/muhurat-rules.data';

const DEFAULT_DAYS = 30;

/** Vastu Muhurat: auspicious days for bhoomi pujan, foundation and griha pravesh. */
@Injectable()
export class VastuMuhuratService {
  listActivities(): MuhuratActivityInfo[] {
    return MUHURAT_RULES.map(toInfo);
  }

  find(q: MuhuratQueryDto, now = Date.now()): MuhuratResult {
    const rule = this.rule(q.activity);
    const place = this.place(q);
    const from = q.from ?? localDate(now, place.tzOffsetMinutes);
    if (Number.isNaN(Date.parse(`${from}T00:00:00Z`))) throw new BadRequestException('from is not a valid date');
    const count = q.days ?? DEFAULT_DAYS;

    const days = Array.from({ length: count }, (_, i) =>
      evaluateMuhurat(computePanchang(addDays(from, i), place, RAHU_KAAL_PART), rule),
    );
    const counts: Record<MuhuratVerdict, number> = { excellent: 0, good: 0, fair: 0, avoid: 0 };
    for (const d of days) counts[d.verdict] += 1;

    return {
      activity: toInfo(rule),
      place,
      from,
      to: addDays(from, count - 1),
      days,
      counts,
      disclaimer: `${DISCLAIMER_EN} Muhurat here follows general panchang rules; confirm the exact time (lagna) with a priest.`,
    };
  }

  private rule(activity: MuhuratActivity): MuhuratActivityRule {
    const rule = MUHURAT_RULES.find((r) => r.key === activity);
    if (!rule) throw new NotFoundException('Unknown Muhurat activity');
    return rule;
  }

  /** Lat and lon come together or not at all; otherwise use the default place. */
  private place(q: MuhuratQueryDto): MuhuratPlace {
    const hasLat = q.lat !== undefined;
    if (hasLat !== (q.lon !== undefined)) throw new BadRequestException('Send both lat and lon, or neither');
    if (!hasLat) {
      const d = DEFAULT_MUHURAT_PLACE;
      return { name: q.place ?? d.name, lat: d.lat, lon: d.lon, tzOffsetMinutes: q.tzOffsetMinutes ?? d.tzOffsetMinutes };
    }
    return {
      name: q.place ?? null,
      lat: q.lat!,
      lon: q.lon!,
      tzOffsetMinutes: q.tzOffsetMinutes ?? DEFAULT_MUHURAT_PLACE.tzOffsetMinutes,
    };
  }
}

const toInfo = (r: MuhuratActivityRule): MuhuratActivityInfo => ({
  key: r.key,
  title: r.title,
  titleHi: r.titleHi,
  summary: r.summary,
  summaryHi: r.summaryHi,
  tips: r.tips,
  tipsHi: r.tipsHi,
  source: r.source,
});
