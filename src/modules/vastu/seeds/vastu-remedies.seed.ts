import { AppModuleName } from '../../../common/constants';
import { Remedy, RemedyType } from '../../rules/entities/remedy.entity';
import { BOOK } from './vastu-rules.seed';

/**
 * Vastu remedy library. Most remedies come from chapter 7 of Saral Vastu Shastra,
 * "बिना तोड़-फोड़ के वास्तु दोष शमन" (p.80–87). `page` = book page; 'general' = not in
 * the book, kept for expert review. Feng Shui remedies the book lists are labelled.
 */
type SeedRemedy = Pick<Remedy, 'code' | 'type' | 'titleEn' | 'descriptionEn' | 'sortOrder'> & {
  titleHi: string;
  descriptionHi: string;
  page: number | 'general';
};

const remedies: SeedRemedy[] = [
  // ── Placement (R1, R11, R15) ───────────────────────────────────────────────
  {
    code: 'REM-CORRECT-PLACEMENT',
    type: RemedyType.PLACEMENT,
    titleEn: 'Move it to the right direction',
    titleHi: 'वस्तु को सही दिशा में रखें',
    descriptionEn:
      'The simplest remedy in the book: shift the item or activity to the direction Vastu gives for it — the stove to the south-east, the bed so you sleep with your head to the south, heavy storage to the south-west.',
    descriptionHi:
      'पुस्तक का सबसे सरल उपाय: वस्तु या कार्य को उसकी सही दिशा में ले जाएं — चूल्हा आग्नेय में, सोते समय सिर दक्षिण में, भारी सामान नैऋत्य में।',
    sortOrder: 5,
    page: 80,
  },
  {
    code: 'REM-ELECTRICAL-PLACEMENT',
    type: RemedyType.PLACEMENT,
    titleEn: 'Put heavy electrical equipment in the right zone',
    titleHi: 'भारी विद्युत उपकरण सही दिशा में',
    descriptionEn:
      'Generators, boilers, motors, transformers, the fridge, washing machine and TV belong to the fire zone (south-east) or, for heavy machines, the south / west. Keep them out of the north-east and the centre.',
    descriptionHi:
      'जनरेटर, बॉयलर, मोटर, ट्रांसफार्मर, फ्रिज, वॉशिंग मशीन व टीवी अग्नि कोण (आग्नेय) में, भारी मशीनें दक्षिण / पश्चिम में रखें। ईशान व मध्य भाग में न रखें।',
    sortOrder: 10,
    page: 86,
  },
  {
    code: 'REM-SOFA-GAP',
    type: RemedyType.PLACEMENT,
    titleEn: 'Keep the sofa 6 inches off the east / north wall',
    titleHi: 'सोफा पूर्वी / उत्तरी दीवार से 6 इंच दूर',
    descriptionEn:
      'Heavy seating on the east or north wall should stand about 6 inches away from the wall so that side stays light.',
    descriptionHi: 'पूर्वी या उत्तरी दीवार के साथ रखा सोफा दीवार से लगभग 6 इंच दूर रखें, ताकि वह दिशा हल्की रहे।',
    sortOrder: 5,
    page: 49,
  },
  {
    code: 'REM-BORE-OUTLET',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Take the first water outlet to the north-east',
    titleHi: 'पानी का पहला निकास ईशान / पूर्व में',
    descriptionEn:
      'If the borewell or tank is in a wrong direction, fit a motor and pipe so the water first comes out in the north-east or east of the house.',
    descriptionHi:
      'बोरिंग या टंकी गलत दिशा में हो तो मोटर लगा कर पाइप द्वारा पानी का पहला निकास ईशान या पूर्व में करें।',
    sortOrder: 15,
    page: 80,
  },
  {
    code: 'REM-KITCHEN-STOVE',
    type: RemedyType.PLACEMENT,
    titleEn: 'Move the stove to the south-east of the kitchen',
    titleHi: 'चूल्हा रसोई के आग्नेय कोण में',
    descriptionEn:
      'Place the stove in the south-east part of the kitchen so the person cooking faces east.',
    descriptionHi: 'चूल्हा रसोई के आग्नेय भाग में रखें, ताकि खाना बनाते समय मुख पूर्व की ओर हो।',
    sortOrder: 15,
    page: 37,
  },
  {
    code: 'REM-COOK-FACE-EAST',
    type: RemedyType.PLACEMENT,
    titleEn: 'Cook facing east',
    titleHi: 'पूर्व की ओर मुख करके भोजन बनाएं',
    descriptionEn: 'Rearrange the stove so the person cooking faces east.',
    descriptionHi: 'चूल्हा ऐसे रखें कि भोजन बनाने वाले का मुख पूर्व की ओर हो।',
    sortOrder: 5,
    page: 37,
  },
  {
    code: 'REM-STOVE-SINK-GAP',
    type: RemedyType.PLACEMENT,
    titleEn: 'Keep the stove and the sink apart',
    titleHi: 'चूल्हा व सिंक अलग रखें',
    descriptionEn:
      'Fire and water should not sit side by side. Keep the stove and the sink apart; if they must share a platform, keep a gap between them.',
    descriptionHi: 'अग्नि व जल साथ-साथ न हों। चूल्हा व सिंक अलग रखें; एक ही स्लैब पर हों तो बीच में दूरी रखें।',
    sortOrder: 10,
    page: 37,
  },
  {
    code: 'REM-SLEEP-DIRECTION',
    type: RemedyType.PLACEMENT,
    titleEn: 'Sleep with your head to the south',
    titleHi: 'सोते समय सिर दक्षिण में',
    descriptionEn:
      'Turn the bed so you sleep with your head to the south (east is the next best). Do not sleep with your head to the north.',
    descriptionHi: 'पलंग ऐसे रखें कि सोते समय सिर दक्षिण में हो (पूर्व भी ठीक)। उत्तर में सिर करके न सोएं।',
    sortOrder: 5,
    page: 4,
  },
  {
    code: 'REM-MANDIR-NE',
    type: RemedyType.PLACEMENT,
    titleEn: 'Mandir in the north-east',
    titleHi: 'पूजा स्थान ईशान में',
    descriptionEn:
      'Move the mandir to the north-east so you face east or north while praying.',
    descriptionHi: 'पूजा स्थान ईशान कोण में रखें, ताकि पूजा करते समय मुख पूर्व या उत्तर की ओर हो।',
    sortOrder: 10,
    page: 34,
  },
  {
    code: 'REM-LOCKER-NORTH',
    type: RemedyType.PLACEMENT,
    titleEn: 'Locker on the south wall, opening north',
    titleHi: 'तिजोरी दक्षिण दीवार पर, उत्तर की ओर खुले',
    descriptionEn:
      'Keep the locker against the south (or west) wall so its door opens towards the north — the direction of Kuber.',
    descriptionHi: 'तिजोरी दक्षिण (या पश्चिम) दीवार से सटा कर रखें, ताकि उसका द्वार उत्तर (कुबेर की दिशा) में खुले।',
    sortOrder: 10,
    page: 50,
  },
  {
    code: 'REM-TOILET-AXIS',
    type: RemedyType.PLACEMENT,
    titleEn: 'Toilet seat on the north–south axis',
    titleHi: 'शौच के समय मुख उत्तर या दक्षिण',
    descriptionEn:
      'When the seat is next replaced, fit it so the user faces north or south. Keep the north-east of the bathroom free.',
    descriptionHi: 'शौच का स्थान ऐसा हो कि मुख उत्तर या दक्षिण की ओर रहे। स्नानागार का ईशान भाग खाली रखें।',
    sortOrder: 10,
    page: 39,
  },
  {
    code: 'REM-MOVE-INTERIOR',
    type: RemedyType.PLACEMENT,
    titleEn: 'Shift it within the room',
    titleHi: 'कमरे में ही स्थान बदलें',
    descriptionEn: 'Move this item to the suggested part of the room — no construction needed.',
    descriptionHi: 'इस वस्तु को कमरे के सुझाए गए भाग में ले जाएं — कोई तोड़-फोड़ नहीं।',
    sortOrder: 5,
    page: 47,
  },
  {
    code: 'REM-CHANGE-USE',
    type: RemedyType.PLACEMENT,
    titleEn: 'Change how the room is used',
    titleHi: 'कमरे का उपयोग बदलें',
    descriptionEn: 'Where possible, swap this room’s use with a room in a better direction.',
    descriptionHi: 'संभव हो तो इस कमरे का उपयोग किसी उचित दिशा वाले कमरे से बदल लें।',
    sortOrder: 40,
    page: 80,
  },
  {
    code: 'REM-DESK-NORTH-EAST',
    type: RemedyType.PLACEMENT,
    titleEn: 'Sit facing north or east',
    titleHi: 'उत्तर या पूर्व की ओर मुख करके बैठें',
    descriptionEn: 'Turn the desk or chair so the person sitting faces north or east.',
    descriptionHi: 'मेज या कुर्सी ऐसे रखें कि बैठने वाले का मुख उत्तर या पूर्व की ओर हो।',
    sortOrder: 10,
    page: 63,
  },
  {
    code: 'REM-MIRROR-NE',
    type: RemedyType.PLACEMENT,
    titleEn: 'Mirror on a north or east wall',
    titleHi: 'दर्पण उत्तर या पूर्व दीवार पर',
    descriptionEn: 'Hang mirrors on the north or east wall. Do not place a mirror facing the bed.',
    descriptionHi: 'दर्पण उत्तर या पूर्व की दीवार पर लगाएं। पलंग के सामने दर्पण न हो।',
    sortOrder: 10,
    page: 52,
  },

  // ── Open, light, heavy (p.4, 80) ───────────────────────────────────────────
  {
    code: 'REM-BRAHMASTHAN-OPEN',
    type: RemedyType.PLACEMENT,
    titleEn: 'Keep the centre open',
    titleHi: 'ब्रह्मस्थान खुला रखें',
    descriptionEn:
      'Keep the centre of the home light, clean and free of heavy furniture, pillars, toilets and clutter.',
    descriptionHi: 'घर का मध्य भाग (ब्रह्मस्थान) हल्का, स्वच्छ व खुला रखें — भारी फर्नीचर, खंभे, शौचालय या कबाड़ न हो।',
    sortOrder: 10,
    page: 4,
  },
  {
    code: 'REM-NE-LIGHT',
    type: RemedyType.PLACEMENT,
    titleEn: 'Keep the north-east light and clean',
    titleHi: 'ईशान कोण हल्का व स्वच्छ रखें',
    descriptionEn:
      'No heavy storage or construction in the north-east. Keep it open, clean and well lit.',
    descriptionHi: 'ईशान कोण में भारी सामान या निर्माण न हो। इसे खुला, स्वच्छ व प्रकाशमान रखें।',
    sortOrder: 10,
    page: 4,
  },
  {
    code: 'REM-SW-HEAVY',
    type: RemedyType.PLACEMENT,
    titleEn: 'Keep the south-west heavy',
    titleHi: 'नैऋत्य कोण भारी रखें',
    descriptionEn: 'Place heavy furniture, storage and machines in the south-west.',
    descriptionHi: 'भारी फर्नीचर, सामान व मशीनें नैऋत्य कोण में रखें।',
    sortOrder: 10,
    page: 4,
  },
  {
    code: 'REM-HEAVY-STONES',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Heavy stones or statues to weigh down a side',
    titleHi: 'भारी पत्थर एवं मूर्तियां',
    descriptionEn:
      'Where a direction that should be heavy (south, west, south-west) is light or low, place heavy stones, statues or planters there to weigh it down.',
    descriptionHi:
      'जो दिशा भारी होनी चाहिए (दक्षिण, पश्चिम, नैऋत्य) वह हल्की या नीची हो, तो वहां भारी पत्थर, मूर्तियां या गमले रख कर उसे भारी करें।',
    sortOrder: 20,
    page: 86,
  },
  {
    code: 'REM-NE-BALANCE-WALL',
    type: RemedyType.STRUCTURAL,
    titleEn: 'Balance an extension with a north-east wall',
    titleHi: 'ईशान में दीवार से संतुलन',
    descriptionEn:
      'If a room (for example under the stairs) makes a corner stick out, build a small wall on the opposite north-east side to balance it.',
    descriptionHi: 'सीढ़ी के नीचे कमरे आदि से कोई कोना बढ़ जाए तो सामने ईशान की ओर दीवार बना कर संतुलन करें।',
    sortOrder: 60,
    page: 43,
  },
  {
    code: 'REM-FLOODLIGHT',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Bright light to complete a missing corner',
    titleHi: 'तेज रोशनी के बल्ब',
    descriptionEn:
      'A bright light fixed at the missing corner of an L-shaped or cut plot “completes” the square. Keep a constant light burning in the east / north-east.',
    descriptionHi:
      'L-आकार या कटे कोने वाले भवन के कटे भाग पर तेज रोशनी का बल्ब लगाने से वह चौकोर माना जाता है। पूर्व / ईशान में सदैव रोशनी रखें।',
    sortOrder: 20,
    page: 83,
  },

  // ── Entrance and vedh (R2, R5, R6, R9) ─────────────────────────────────────
  {
    code: 'REM-ENTRANCE-THRESHOLD',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Strengthen the main entrance',
    titleHi: 'मुख्य द्वार को शुभ बनाएं',
    descriptionEn:
      'Keep a threshold at the main door, auspicious symbols (Swastik, Om, toran) on it, and the entrance well lit and uncluttered.',
    descriptionHi: 'मुख्य द्वार पर देहली, स्वस्तिक, ॐ या तोरण लगाएं; प्रवेश स्थान प्रकाशमान व साफ रखें।',
    sortOrder: 20,
    page: 30,
  },
  {
    code: 'REM-MIRROR',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Mirror against a vedh',
    titleHi: 'कांच (दर्पण) से वेध निवारण',
    descriptionEn:
      'If a road, a pole, a tree or another building’s door points straight at your door or window, fix a mirror outside facing it. Mirrors also open up small, narrow rooms; use hexagonal mirrors on round pillars.',
    descriptionHi:
      'राजमार्ग, खंभा, वृक्ष या दूसरे भवन का द्वार सीधा आपके द्वार / खिड़की के सामने हो तो बाहर की ओर कांच लगाएं। छोटे-संकरे कमरों में भी कांच शुभ है; गोल खंभों पर षट्कोण कांच लगाएं।',
    sortOrder: 20,
    page: 82,
  },
  {
    code: 'REM-WIND-CHIME',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Wind chime or bell near the entrance (Feng Shui)',
    titleHi: 'मधुर स्वरलहरी / घंटी (फेंगशुई)',
    descriptionEn:
      'Hang a wind chime or small bell near the entrance; its sound is said to break negative energy coming in.',
    descriptionHi: 'प्रवेश द्वार के पास विंड चाइम या घंटी लगाएं; इसकी मधुर ध्वनि नकारात्मक ऊर्जा को रोकती है।',
    sortOrder: 25,
    page: 83,
  },
  {
    code: 'REM-PLANTS',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Plants and flowers',
    titleHi: 'वृक्ष और पुष्प गुच्छ',
    descriptionEn:
      'Keep fragrant flowering plants near the entrance and in the north / east. Artificial plants also work where real ones cannot grow. Avoid thorny plants (except the rose) inside.',
    descriptionHi:
      'प्रवेश द्वार व उत्तर / पूर्व में सुगंधित फूलों वाले पौधे रखें। जहां असली पौधे न हो सकें वहां नकली पौधे भी चलेंगे। घर में कांटेदार पौधे (गुलाब को छोड़कर) न रखें।',
    sortOrder: 25,
    page: 84,
  },
  {
    code: 'REM-WINDMILL',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Windmill or weathervane against a vedh (Feng Shui)',
    titleHi: 'पवन चक्की / दिशासूचक यंत्र (फेंगशुई)',
    descriptionEn:
      'Where a neighbouring building or a road points at the house, a small windmill or weathervane on the roof facing it softens the effect.',
    descriptionHi: 'पड़ोसी भवन या सड़क का वेध हो तो उस ओर छत पर छोटी पवन चक्की या दिशासूचक यंत्र लगाएं।',
    sortOrder: 30,
    page: 85,
  },

  // ── Water and light (R3, R7, R8, R12) ──────────────────────────────────────
  {
    code: 'REM-CRYSTAL-BALL',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Crystal ball (Feng Shui)',
    titleHi: 'क्रिस्टल बॉल (फेंगशुई)',
    descriptionEn:
      'A faceted crystal ball hung in a window or a dark corner spreads light in every direction; useful in the reception, dining area and dark rooms.',
    descriptionHi: 'खिड़की या अंधेरे कोने में लटकी क्रिस्टल बॉल प्रकाश को चारों ओर फैलाती है; स्वागत कक्ष, भोजन कक्ष व अंधेरे कमरों में उपयोगी।',
    sortOrder: 30,
    page: 83,
  },
  {
    code: 'REM-AQUARIUM',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Aquarium in the north / east (Feng Shui)',
    titleHi: 'मछली घर (फेंगशुई)',
    descriptionEn:
      'Where a fountain is not possible, keep an aquarium in the north or east of the home, office or shop.',
    descriptionHi: 'जहां फव्वारा संभव न हो, वहां घर, कार्यालय या दुकान के उत्तर या पूर्व में मछली घर रखें।',
    sortOrder: 30,
    page: 84,
  },
  {
    code: 'REM-FOUNTAIN',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Fountain or water body in the north-east (Feng Shui)',
    titleHi: 'जलाशय एवं फव्वारे (फेंगशुई)',
    descriptionEn:
      'A small fountain or water feature in the north, east or north-east, with the water flowing towards the house and draining correctly.',
    descriptionHi: 'उत्तर, पूर्व या ईशान में छोटा फव्वारा या जलाशय रखें; पानी का बहाव घर की ओर व निकास सही हो।',
    sortOrder: 30,
    page: 85,
  },
  {
    code: 'REM-BAMBOO-FLUTES',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Two bamboo flutes under a beam (Feng Shui)',
    titleHi: 'बांस और बांसुरी (फेंगशुई)',
    descriptionEn:
      'If a beam runs over a bed, desk or seat, hang two bamboo flutes wrapped in red cloth under it, at an angle like a triangle, mouthpieces down.',
    descriptionHi: 'पलंग, मेज या बैठने के स्थान के ऊपर बीम हो तो उसके नीचे लाल कपड़े में लिपटी दो बांसुरियां त्रिकोण आकार में, मुंह नीचे करके लटकाएं।',
    sortOrder: 30,
    page: 86,
  },

  // ── Colour, yantras, rituals (R13, R14, ch.8) ──────────────────────────────
  {
    code: 'REM-PLANET-COLOUR',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Colour by the ruling planet of the direction',
    titleHi: 'ग्रह अनुसार रंग-निदान',
    descriptionEn:
      'Paint the area in the colour of its ruling planet: east (Sun) light red / saffron, south-east (Venus) silver-white, south (Mars) red, south-west (Rahu) grey, west (Saturn) blue, north-west (Moon) white, north (Mercury) green, north-east (Jupiter) yellow.',
    descriptionHi:
      'हर दिशा को उसके स्वामी ग्रह के रंग में रंगें: पूर्व (सूर्य) हल्का लाल / केसरिया, आग्नेय (शुक्र) चमकीला सफेद, दक्षिण (मंगल) लाल, नैऋत्य (राहु) स्लेटी, पश्चिम (शनि) नीला, वायव्य (चंद्र) सफेद, उत्तर (बुध) हरा, ईशान (गुरु) पीला।',
    sortOrder: 20,
    page: 58,
  },
  {
    code: 'REM-ZONE-COLOUR',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Balance the zone with colour',
    titleHi: 'रंग से दिशा का संतुलन',
    descriptionEn: 'Use the colour of the zone’s ruling planet on walls, curtains or décor of that area.',
    descriptionHi: 'उस दिशा के ग्रह के रंग का प्रयोग दीवारों, पर्दों या सजावट में करें।',
    sortOrder: 20,
    page: 58,
  },
  {
    code: 'REM-PYRAMID-YANTRA',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Vastu pyramid or Shri Yantra',
    titleHi: 'पिरामिड / श्री यंत्र',
    descriptionEn:
      'Place an energised Vastu pyramid or Shri Yantra in the affected area to reduce the dosha without construction.',
    descriptionHi: 'दोष वाले भाग में प्राण-प्रतिष्ठित वास्तु पिरामिड या श्री यंत्र स्थापित करें — बिना तोड़-फोड़ के दोष शमन।',
    sortOrder: 20,
    page: 87,
  },
  {
    code: 'REM-VASTU-PYRAMID',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Vastu pyramid in the affected zone',
    titleHi: 'दोष वाले भाग में वास्तु पिरामिड',
    descriptionEn: 'Place a copper or brass Vastu pyramid in the affected zone.',
    descriptionHi: 'दोष वाले भाग में तांबे या पीतल का वास्तु पिरामिड रखें।',
    sortOrder: 20,
    page: 87,
  },
  {
    code: 'REM-KUBER-YANTRA',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Kuber or Lakshmi Yantra for wealth',
    titleHi: 'कुबेर यंत्र / लक्ष्मी यंत्र',
    descriptionEn:
      'Keep a Kuber Yantra or Lakshmi Yantra in the locker, cash box or the north of the shop / home.',
    descriptionHi: 'तिजोरी, गल्ले या घर / दुकान के उत्तर भाग में कुबेर यंत्र या लक्ष्मी यंत्र रखें।',
    sortOrder: 20,
    page: 87,
  },
  {
    code: 'REM-BHOOMI-PUJAN',
    type: RemedyType.RITUAL,
    titleEn: 'Bhoomi pujan and Vastu shanti',
    titleHi: 'भूमि पूजन / वास्तु शांति',
    descriptionEn:
      'Perform Bhoomi pujan before digging and Vastu shanti puja before moving in, at an auspicious muhurat, to cleanse the land.',
    descriptionHi: 'नींव खोदने से पहले भूमि पूजन और गृह प्रवेश से पहले शुभ मुहूर्त में वास्तु शांति पूजा कराएं।',
    sortOrder: 40,
    page: 13,
  },

  // ── Upkeep and last resort ─────────────────────────────────────────────────
  {
    code: 'REM-TOILET-UPKEEP',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Keep the toilet closed, dry and clean',
    titleHi: 'शौचालय बंद, सूखा व स्वच्छ रखें',
    descriptionEn:
      'Keep the toilet door closed and the space dry and clean; a bowl of sea salt, changed weekly, is a common traditional remedy.',
    descriptionHi: 'शौचालय का द्वार बंद व स्थान सूखा-स्वच्छ रखें; कटोरी में समुद्री नमक रख कर हर सप्ताह बदलना भी प्रचलित उपाय है।',
    sortOrder: 20,
    page: 'general',
  },
  {
    code: 'REM-METAL-STRIP',
    type: RemedyType.NON_DEMOLITION,
    titleEn: 'Metal strip correction',
    titleHi: 'धातु पट्टी',
    descriptionEn:
      'Fix a metal strip (copper, brass or aluminium as prescribed) along the threshold or boundary of the affected zone.',
    descriptionHi: 'दोष वाले भाग की देहली या सीमा पर निर्देशानुसार तांबे, पीतल या एल्युमिनियम की पट्टी लगाएं।',
    sortOrder: 30,
    page: 'general',
  },
  {
    code: 'REM-ARCHITECT',
    type: RemedyType.STRUCTURAL,
    titleEn: 'Structural correction (ask an architect)',
    titleHi: 'संरचनात्मक सुधार (वास्तुविद् से परामर्श)',
    descriptionEn:
      'A lasting fix needs a change to the building. Consult a qualified architect before making any change.',
    descriptionHi: 'स्थायी सुधार के लिए भवन में बदलाव आवश्यक है। कोई भी बदलाव करने से पहले योग्य वास्तुविद् से परामर्श लें।',
    sortOrder: 90,
    page: 'general',
  },
];

export const VASTU_REMEDY_SEEDS: Partial<Remedy>[] = remedies.map(({ page, ...r }) => ({
  ...r,
  module: AppModuleName.VASTU,
  source:
    page === 'general'
      ? { book: 'General Vastu practice', note: 'Not in the book — kept for expert review' }
      : { book: BOOK, page },
  isActive: true,
}));
