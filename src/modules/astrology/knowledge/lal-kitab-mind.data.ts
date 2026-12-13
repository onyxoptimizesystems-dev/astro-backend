/**
 * Lal Kitab mind profile (P8): the 42 brain houses (dimaghi khane) of AS p353–355. Each brain
 * house belongs to a chart house and a planet; the houses a person's planets sit in show which
 * qualities they carry (AS p353). Paraphrased and softened: harsh traits (revenge, theft,
 * fraud, foolishness, ruin) become cautions or are dropped, and body-shape lines are left out.
 * Brain house 37 is not given in the book. Houses 27–42 are results of houses 1–26 (AS p355).
 */
import type { GrahaCode } from '../constants';
import type { LkText } from '../interfaces/lal-kitab.interface';

export interface LkBrainHouse {
  no: number;
  /** Chart house the brain house belongs to. */
  house: number;
  planets: GrahaCode[];
  quality: LkText;
  text: LkText;
}

export const LK_MIND_SOURCE = 'AS p353–355';
/** Brain houses from this number on are results of houses 1–26 (AS p355). */
export const LK_MIND_RESULT_FROM = 27;

export const LK_BRAIN_HOUSES: LkBrainHouse[] = [
  {
    no: 1,
    house: 1,
    planets: ['Ve', 'Sa'],
    quality: { en: 'Warmth and attraction', hi: 'प्रेम और आकर्षण' },
    text: {
      en: 'Feelings of love and attraction, strongest between 16 and 36.',
      hi: 'प्रेम और आकर्षण की भावना, 16 से 36 की उम्र में सबसे तेज़।',
    },
  },
  {
    no: 2,
    house: 2,
    planets: ['Ju'],
    quality: { en: 'Wish to marry', hi: 'शादी की इच्छा' },
    text: { en: 'Thoughts of settling down in marriage.', hi: 'गृहस्थी बसाने के विचार।' },
  },
  {
    no: 3,
    house: 3,
    planets: ['Ve', 'Ma'],
    quality: { en: 'Love for children and parents', hi: 'संतान और माता-पिता का प्यार' },
    text: {
      en: 'Affection for children and parents; the first affection comes by about 15.',
      hi: 'संतान और माता-पिता के लिए प्यार; पहला लगाव लगभग 15 साल तक।',
    },
  },
  {
    no: 4,
    house: 4,
    planets: ['Mo', 'Ma'],
    quality: { en: 'Friendship', hi: 'दोस्ती या मुलाक़ात' },
    text: {
      en: 'Covers others’ faults and notices their good points. With a troubled Mars, guard home life from quarrels.',
      hi: 'दूसरों के ऐब पर पर्दा और ख़ूबी पर नज़र। मंगल बद हो तो घर को झगड़ों से बचाएँ।',
    },
  },
  {
    no: 5,
    house: 5,
    planets: ['Ju'],
    quality: { en: 'Love of home and country', hi: 'घर और देश का प्रेम' },
    text: { en: 'Deep attachment to home and homeland.', hi: 'घर और वतन से गहरा लगाव।' },
  },
  {
    no: 6,
    house: 6,
    planets: ['Ke', 'Ve'],
    quality: { en: 'Steady interest', hi: 'दिलचस्पी या पक्का प्यार' },
    text: {
      en: 'Ready for any task and does not leave work unfinished.',
      hi: 'हर काम को तैयार, काम अधूरा नहीं छोड़ता।',
    },
  },
  {
    no: 7,
    house: 7,
    planets: ['Ve'],
    quality: { en: 'Ambition', hi: 'तमन्ना' },
    text: { en: 'The wish to grow and rise in life.', hi: 'ज़िन्दगी में बढ़ने और ऊँचा उठने की चाह।' },
  },
  {
    no: 8,
    house: 8,
    planets: ['Ma', 'Su'],
    quality: { en: 'Firmness', hi: 'मज़बूती' },
    text: {
      en: 'Does not give up work however hard it gets; stands up to pressure.',
      hi: 'कितनी भी मुसीबत हो, काम नहीं छोड़ता; दबाव झेल लेता है।',
    },
  },
  {
    no: 9,
    house: 9,
    planets: ['Sa'],
    quality: { en: 'Long memory of wrongs', hi: 'पुरानी बातें याद रखना' },
    text: {
      en: 'Remembers wrongs for a long time; letting them go helps.',
      hi: 'पुरानी बातें देर तक याद रखता है; माफ़ करना फ़ायदेमंद।',
    },
  },
  {
    no: 10,
    house: 3,
    planets: ['Me'],
    quality: { en: 'Taste', hi: 'स्वाद' },
    text: { en: 'Good digestion and a sturdy body.', hi: 'पक्का हाज़मा, मज़बूत शरीर।' },
  },
  {
    no: 11,
    house: 11,
    planets: ['Sa'],
    quality: { en: 'Saving and building', hi: 'जमा करना और इमारत बनाना' },
    text: {
      en: 'Saves steadily and wishes to build; gathers wisdom for later years.',
      hi: 'लगातार जमा करता है, इमारत बनाने की चाह; बुढ़ापे के लिए अक़्ल जोड़ता है।',
    },
  },
  {
    no: 12,
    house: 12,
    planets: ['Ra'],
    quality: { en: 'Keeping counsel', hi: 'छुपाने की शक्ति' },
    text: {
      en: 'Keeps plans private until ready to act.',
      hi: 'फ़ैसला पक्का होने तक विचार छुपाकर रखता है।',
    },
  },
  {
    no: 13,
    house: 10,
    planets: ['Sa'],
    quality: { en: 'Shrewdness', hi: 'होशियारी' },
    text: { en: 'Thinks far ahead and finishes work early.', hi: 'लंबी सोच, काम समय से पहले पूरा।' },
  },
  {
    no: 14,
    house: 8,
    planets: ['Ma'],
    quality: { en: 'Self-regard', hi: 'ख़ुद-पसंदी' },
    text: {
      en: 'Holds a high opinion of oneself; humility balances it.',
      hi: 'अपने को सबसे अच्छा मानना; विनम्रता से संतुलन।',
    },
  },
  {
    no: 15,
    house: 5,
    planets: ['Ju'],
    quality: { en: 'Self-respect', hi: 'ख़ुद्दारी' },
    text: {
      en: 'Keeps their own dignity and does not insult others.',
      hi: 'अपना मान रखता है, दूसरों का अपमान नहीं करता।',
    },
  },
  {
    no: 16,
    house: 6,
    planets: ['Ke'],
    quality: { en: 'Perseverance', hi: 'इस्तकलाल' },
    text: {
      en: 'Stays steady at work through good days and bad.',
      hi: 'अच्छे-बुरे दिनों में भी काम में लगा रहता है।',
    },
  },
  {
    no: 17,
    house: 3,
    planets: ['Ma'],
    quality: { en: 'Fairness', hi: 'न्यायप्रियता' },
    text: {
      en: 'Wants good for others and cannot bear injustice.',
      hi: 'दूसरों का भला चाहता है, ज़्यादती बर्दाश्त नहीं करता।',
    },
  },
  {
    no: 18,
    house: 6,
    planets: ['Me', 'Ke'],
    quality: { en: 'Hope and trust', hi: 'भरोसा या उम्मीद' },
    text: {
      en: 'Hope for the future backed by courage, not empty wishes.',
      hi: 'आने वाले समय की उम्मीद, हौसले के साथ, खोखली आशा नहीं।',
    },
  },
  {
    no: 19,
    house: 9,
    planets: ['Ju'],
    quality: { en: 'Inner faith', hi: 'धार्मिक या अंदरूनी शक्ति' },
    text: { en: 'Firm conduct and spiritual principles.', hi: 'पक्का चालचलन और रूहानी उसूल।' },
  },
  {
    no: 20,
    house: 5,
    planets: ['Su'],
    quality: { en: 'Honour', hi: 'मान या बड़प्पन' },
    text: {
      en: 'Respects others and fulfils their duty.',
      hi: 'दूसरों का मान और अपने फ़र्ज़ को पूरा करना।',
    },
  },
  {
    no: 21,
    house: 4,
    planets: ['Mo'],
    quality: { en: 'Sympathy', hi: 'हमदर्दी या रहम' },
    text: { en: 'Kindness and compassion for others.', hi: 'दूसरों के लिए दया और हमदर्दी।' },
  },
  {
    no: 22,
    house: 5,
    planets: ['Ju'],
    quality: { en: 'Own judgement', hi: 'अपनी अक़्ल' },
    text: { en: 'Thinks things through for oneself.', hi: 'अपनी समझ से सोचता है।' },
  },
  {
    no: 23,
    house: 6,
    planets: ['Ke'],
    quality: { en: 'Love of beauty', hi: 'पसंदगी' },
    text: {
      en: 'Likes beauty, style and good looks in things.',
      hi: 'ख़ूबसूरती, बनाव-श्रृंगार और सुंदर चीज़ें पसंद।',
    },
  },
  {
    no: 24,
    house: 7,
    planets: ['Me'],
    quality: { en: 'Courage', hi: 'हौसला' },
    text: { en: 'High spirit in everything.', hi: 'हर बात में ऊँचा हौसला।' },
  },
  {
    no: 25,
    house: 8,
    planets: ['Sa', 'Ra', 'Ke'],
    quality: { en: 'Power to imitate', hi: 'नकल करने की शक्ति' },
    text: {
      en: 'Picks things up by copying; when the sinful planets are weak, avoid quarrels.',
      hi: 'हर चीज़ की नकल की शक्ति; पापी ग्रह मंदे हों तो झगड़ों से बचें।',
    },
  },
  {
    no: 26,
    house: 9,
    planets: ['Ju', 'Me'],
    quality: { en: 'Humour', hi: 'मसख़रापन' },
    text: {
      en: 'Wit and good humour; can be too easy-going.',
      hi: 'हाज़िरजवाबी और हँसमुख स्वभाव; कभी ज़्यादा भोलापन।',
    },
  },
  {
    no: 27,
    house: 3,
    planets: ['Ma'],
    quality: { en: 'Attention', hi: 'ग़ौर की शक्ति' },
    text: { en: 'Gets to the bottom of things.', hi: 'बात की तह तक पहुँचना।' },
  },
  {
    no: 28,
    house: 4,
    planets: ['Mo'],
    quality: { en: 'Memory', hi: 'पुरानी स्मृति' },
    text: { en: 'Remembers past events long and clearly.', hi: 'गुज़री घटनाएँ देर तक ताज़ा याद।' },
  },
  {
    no: 29,
    house: 5,
    planets: ['Su'],
    quality: { en: 'Business sense', hi: 'कारोबार की शक्ति' },
    text: {
      en: 'A grasp of size and measure; skill in business.',
      hi: 'नाप-तौल की समझ और कारोबार की शक्ति।',
    },
  },
  {
    no: 30,
    house: 6,
    planets: ['Ke'],
    quality: { en: 'Weighing up', hi: 'तौलने की शक्ति' },
    text: {
      en: 'Checks how things compare before accepting them.',
      hi: 'चीज़ों को तौलने और जाँचने की शक्ति।',
    },
  },
  {
    no: 31,
    house: 7,
    planets: ['Ve'],
    quality: { en: 'Sense of colour and form', hi: 'रंग-रूप में फ़र्क' },
    text: { en: 'Tells shapes and colours apart.', hi: 'शक्ल और रंग में फ़र्क करने की शक्ति।' },
  },
  {
    no: 32,
    house: 8,
    planets: ['Sa'],
    quality: { en: 'Order and tidiness', hi: 'सफ़ाई और तरतीब' },
    text: { en: 'Keeps things in order and tidy.', hi: 'हर चीज़ की तरतीब और दुरुस्त इंतज़ाम।' },
  },
  {
    no: 33,
    house: 9,
    planets: ['Me'],
    quality: { en: 'Head for numbers', hi: 'गणित के नियम' },
    text: { en: 'Plans by rule in heart and mind.', hi: 'दिल और दिमाग़ में नियम से हिसाब।' },
  },
  {
    no: 34,
    house: 10,
    planets: ['Ma'],
    quality: { en: 'Sense of place', hi: 'जगह की याद' },
    text: { en: 'Remembers places and routes.', hi: 'जगहों और रास्तों की याद।' },
  },
  {
    no: 35,
    house: 11,
    planets: ['Ju'],
    quality: { en: 'Memory of events', hi: 'बीते समय की याद' },
    text: {
      en: 'Remembers events and follows history and current affairs.',
      hi: 'घटनाओं की याद, इतिहास और हालात पर ग़ौर।',
    },
  },
  {
    no: 36,
    house: 12,
    planets: ['Ra'],
    quality: { en: 'Sense of time', hi: 'समय की याद' },
    text: { en: 'Feels how much time has passed.', hi: 'गुज़रे समय का अंदाज़ा।' },
  },
  {
    no: 38,
    house: 2,
    planets: ['Ju'],
    quality: { en: 'Languages', hi: 'ज़ुबानदानी' },
    text: {
      en: 'Picks up languages and loves to find things out.',
      hi: 'भाषाएँ सीखने और खोज की शक्ति।',
    },
  },
  {
    no: 39,
    house: 3,
    planets: ['Ma'],
    quality: { en: 'Knowing causes', hi: 'कारण जानने की शक्ति' },
    text: { en: 'Sees why things happen and how they work.', hi: 'हर काम की वजह जानने की शक्ति।' },
  },
  {
    no: 40,
    house: 4,
    planets: ['Mo'],
    quality: { en: 'Comparing', hi: 'मुक़ाबला करने की शक्ति' },
    text: {
      en: 'Compares one thing with another on its merits.',
      hi: 'चीज़ की असलियत पर दूसरी से मुक़ाबला।',
    },
  },
  {
    no: 41,
    house: 5,
    planets: ['Su'],
    quality: { en: 'Insight into people', hi: 'फ़ितरत' },
    text: { en: 'Sees people’s true nature.', hi: 'इंसान की असलियत पहचानना।' },
  },
  {
    no: 42,
    house: 6,
    planets: ['Me'],
    quality: { en: 'Kindness', hi: 'नेकी' },
    text: {
      en: 'Pleases others and fits in with them.',
      hi: 'दूसरों को ख़ुश करने और घुल-मिल जाने की शक्ति।',
    },
  },
];

export const LK_MIND_NOTES = [
  {
    code: 'mind-method',
    en: 'Find the house each planet sits in; the brain houses tied to those houses show the qualities the person carries.',
    hi: 'देखें कि हर ग्रह किस खाने में बैठा है; उन खानों से जुड़े दिमाग़ी खाने बताते हैं कि इंसान में कौन सी शक्तियाँ होंगी।',
    source: 'AS p353',
  },
  {
    code: 'mind-strong',
    en: 'A quality is marked ★ when one of its own planets sits in that house.',
    hi: 'जिस शक्ति का अपना ग्रह उसी खाने में बैठा हो, उस पर ★ लगा है।',
    source: 'AS p353–355',
  },
  {
    code: 'mind-results',
    en: 'Brain houses 27–42 are the results of houses 1–26.',
    hi: 'दिमाग़ी खाने 27–42, खाने 1–26 के ही नतीजे हैं।',
    source: 'AS p355',
  },
  {
    code: 'mind-guide',
    en: 'A traditional character sketch, not a psychological test.',
    hi: 'यह पारंपरिक स्वभाव-चित्र है, मनोवैज्ञानिक जाँच नहीं।',
    source: '',
  },
  {
    code: 'p8-review',
    en: 'The short house-to-brain list on p353 does not fully match the 42-row table; this view follows the 42-row table.',
    hi: 'p353 की छोटी खाना-से-दिमाग़ सूची 42 खानों की तालिका से पूरी तरह मेल नहीं खाती; यहाँ 42 खानों की तालिका अपनाई गई है।',
    source: 'AS p353',
  },
];
