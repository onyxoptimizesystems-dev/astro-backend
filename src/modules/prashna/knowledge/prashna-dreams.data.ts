/**
 * Dreams, good signs only (PKV p.435-440). The book's disease and death dreams are left out on
 * purpose: we read only pleasant dreams, and say that dreams born of worry carry no message.
 * Static content — the app bundles it (npm run export:prashna-app). Wording paraphrased.
 */
import { PKV_BOOK } from '../constants';

export interface DreamSymbol {
  code: string;
  title: string;
  titleHi: string;
  meaning: string;
  meaningHi: string;
}

export interface DreamWatch {
  code: string;
  title: string;
  titleHi: string;
  /** When the book says such a dream bears fruit. */
  when: string;
  whenHi: string;
}

export const DREAM_SOURCE = { book: PKV_BOOK, page: 437, chapter: 'Swapna' };

export const DREAM_SYMBOLS: DreamSymbol[] = [
  { code: 'DEITY', title: 'A deity, temple or holy person', titleHi: 'देवता, मंदिर या संत',
    meaning: 'Blessings and protection; a worry eases.', meaningHi: 'आशीर्वाद और रक्षा; कोई चिंता दूर होती है।' },
  { code: 'COW', title: 'A cow or calf', titleHi: 'गाय या बछड़ा',
    meaning: 'Prosperity and calm at home.', meaningHi: 'घर में समृद्धि और शांति।' },
  { code: 'KING', title: 'A king, leader or official', titleHi: 'राजा, नेता या अधिकारी',
    meaning: 'Recognition or help from someone in authority.', meaningHi: 'किसी अधिकारी से मान या सहायता।' },
  { code: 'FIRE', title: 'A bright lamp or steady fire', titleHi: 'जलता दीपक या स्थिर अग्नि',
    meaning: 'Energy, success and good health.', meaningHi: 'ऊर्जा, सफलता और अच्छा स्वास्थ्य।' },
  { code: 'WATER', title: 'Clear water, a river or the sea', titleHi: 'स्वच्छ जल, नदी या समुद्र',
    meaning: 'Gain and a clear mind.', meaningHi: 'लाभ और साफ़ मन।' },
  { code: 'WHITE_CLOTHES', title: 'White clothes or white flowers', titleHi: 'सफ़ेद वस्त्र या सफ़ेद फूल',
    meaning: 'Good news and peace of mind.', meaningHi: 'शुभ समाचार और मन की शांति।' },
  { code: 'FRUIT_FLOWERS', title: 'Fruit or flowers', titleHi: 'फल या फूल',
    meaning: 'A wish bears fruit; happiness in the family.', meaningHi: 'कोई इच्छा पूरी होती है; परिवार में प्रसन्नता।' },
  { code: 'MIRROR', title: 'A mirror', titleHi: 'दर्पण',
    meaning: 'Clarity about a matter that was unclear.', meaningHi: 'किसी उलझे मामले में स्पष्टता।' },
  { code: 'MILK_CURD', title: 'Milk, curd or rice', titleHi: 'दूध, दही या चावल',
    meaning: 'Wealth and nourishment; a comfortable time.', meaningHi: 'धन और पोषण; सुखद समय।' },
  { code: 'FLYING', title: 'Flying', titleHi: 'उड़ना',
    meaning: 'Rising above a problem; progress.', meaningHi: 'किसी समस्या से ऊपर उठना; प्रगति।' },
  { code: 'RELATIVES', title: 'Meeting family or relatives', titleHi: 'परिवार या संबंधियों से मिलना',
    meaning: 'Support from family; a reunion.', meaningHi: 'परिवार का साथ; किसी से मिलन।' },
  { code: 'CLIMBING', title: 'Climbing a hill, tree or stairs', titleHi: 'पहाड़, पेड़ या सीढ़ी चढ़ना',
    meaning: 'Rise in position through effort.', meaningHi: 'मेहनत से पद में उन्नति।' },
];

/** The night in four watches (prahar), and when a dream in each bears fruit (PKV p.438). */
export const DREAM_WATCHES: DreamWatch[] = [
  { code: 'FIRST', title: 'Late evening (1st watch)', titleHi: 'रात का पहला प्रहर',
    when: 'within about a year', whenHi: 'लगभग एक वर्ष में' },
  { code: 'SECOND', title: 'Around midnight (2nd watch)', titleHi: 'दूसरा प्रहर (आधी रात के आसपास)',
    when: 'within about six months', whenHi: 'लगभग छह महीने में' },
  { code: 'THIRD', title: 'After midnight (3rd watch)', titleHi: 'तीसरा प्रहर (आधी रात के बाद)',
    when: 'within about three months', whenHi: 'लगभग तीन महीने में' },
  { code: 'DAWN', title: 'Near dawn (last watch)', titleHi: 'भोर (अंतिम प्रहर)',
    when: 'within days to a month', whenHi: 'कुछ दिनों से एक महीने में' },
];

export const DREAM_NOTE = {
  text:
    'Only pleasant dreams are read here. The books say dreams that come from worry, illness, a heavy meal ' +
    'or a daytime nap carry no message. A disturbing dream is usually the mind sorting the day — if it ' +
    'troubles you, talk to someone you trust.',
  textHi:
    'यहाँ केवल सुखद स्वप्नों का विचार होता है। शास्त्र कहते हैं कि चिंता, बीमारी, भारी भोजन या दिन की नींद से ' +
    'आए स्वप्न कोई संदेश नहीं देते। डरावना स्वप्न अक्सर मन का दिन भर की बातें सुलझाना होता है — परेशान करे तो ' +
    'किसी भरोसेमंद व्यक्ति से बात करें।',
};
