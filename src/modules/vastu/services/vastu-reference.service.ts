import { Injectable } from '@nestjs/common';
import {
  DIRECTIONS,
  ENTRANCE_PADAS,
  FixtureType,
  PLAN_TYPE_INFO,
  RoomType,
  ZONES,
} from '../constants';

/** Static Vastu reference data for the app (directions, zones, padas, enums). */
@Injectable()
export class VastuReferenceService {
  getDirections() {
    return DIRECTIONS;
  }

  getZones() {
    return ZONES;
  }

  getEntrancePadas() {
    return ENTRANCE_PADAS;
  }

  getPlanTypes() {
    return Object.entries(PLAN_TYPE_INFO).map(([code, description]) => ({ code, description }));
  }

  getRoomTypes() {
    return Object.values(RoomType);
  }

  getFixtureTypes() {
    return Object.values(FixtureType);
  }
}
