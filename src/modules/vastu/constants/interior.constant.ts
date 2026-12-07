/**
 * Furniture and fittings the user places inside a room ("room interior").
 * Each is an axis-aligned rectangle in drawing coordinates; some also have a
 * facing direction (see INTERIOR_FACING).
 */
export enum InteriorItemType {
  BED = 'bed',
  WARDROBE = 'wardrobe',
  DRESSING_MIRROR = 'dressing_mirror',
  STUDY_DESK = 'study_desk',
  SOFA = 'sofa',
  TV_UNIT = 'tv_unit',
  DINING_TABLE = 'dining_table',
  COOKING_STOVE = 'cooking_stove',
  KITCHEN_SINK = 'kitchen_sink',
  REFRIGERATOR = 'refrigerator',
  WATER_PURIFIER = 'water_purifier',
  TOILET_SEAT = 'toilet_seat',
  SHOWER = 'shower',
  WASH_BASIN = 'wash_basin',
  GEYSER = 'geyser',
  WASHING_MACHINE = 'washing_machine',
  MANDIR = 'mandir',
  CASH_LOCKER = 'cash_locker',
  OFFICE_DESK = 'office_desk',
  CASH_COUNTER = 'cash_counter',
  WALL_CLOCK = 'wall_clock',
  ANCESTOR_PHOTO = 'ancestor_photo',
  SHOWCASE = 'showcase',
  WEIGHING_SCALE = 'weighing_scale',
}

/**
 * Items whose facing matters, and what "facing" means for each. The stored
 * direction is: bed → where the head points; locker → where its door opens;
 * everything else → the way the person using it faces.
 */
export const INTERIOR_FACING: Partial<Record<InteriorItemType, 'head' | 'person' | 'door'>> = {
  [InteriorItemType.BED]: 'head',
  [InteriorItemType.STUDY_DESK]: 'person',
  [InteriorItemType.SOFA]: 'person',
  [InteriorItemType.COOKING_STOVE]: 'person',
  [InteriorItemType.TOILET_SEAT]: 'person',
  [InteriorItemType.SHOWER]: 'person',
  [InteriorItemType.MANDIR]: 'person',
  [InteriorItemType.OFFICE_DESK]: 'person',
  [InteriorItemType.CASH_COUNTER]: 'person',
  [InteriorItemType.CASH_LOCKER]: 'door',
};

/** Score weight of one interior item next to a whole room (1). */
export const INTERIOR_IMPORTANCE = 0.5;
