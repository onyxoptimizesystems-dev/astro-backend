/**
 * Questions we don't answer (owner's list + the extra PKV exclusions, report §6), shown on
 * Prashna home and used to decline a typed question that is clearly about one of them.
 * `keywords` are matched as whole words, lower-case, English and Hindi.
 */
import type { ExcludedTopic } from '../interfaces/prashna.interface';

export interface ExcludedTopicData extends ExcludedTopic {
  keywords: string[];
}

const HEALTH_REDIRECT = 'Ask under Health about recovery instead, and please talk to a doctor.';
const HEALTH_REDIRECT_HI = 'इसके बजाय स्वास्थ्य में स्वस्थ होने के बारे में पूछें, और डॉक्टर से अवश्य मिलें।';

export const PRASHNA_EXCLUDED_TOPICS: ExcludedTopicData[] = [
  {
    code: 'DEATH',
    title: 'Death or lifespan',
    titleHi: 'मृत्यु या आयु',
    reason: 'No chart can responsibly predict when someone will die, and such answers cause real fear.',
    reasonHi: 'कोई भी कुंडली ज़िम्मेदारी से मृत्यु का समय नहीं बता सकती, और ऐसे उत्तर डर पैदा करते हैं।',
    redirect: HEALTH_REDIRECT,
    redirectHi: HEALTH_REDIRECT_HI,
    keywords: ['die', 'dies', 'death', 'dead', 'still alive', 'alive or not', 'lifespan', 'longevity', 'how long will i live', 'मृत्यु', 'मौत', 'मरेगा', 'मरेगी', 'आयु', 'जीवित है'],
  },
  {
    code: 'CHILD_SEX',
    title: 'Whether a baby will be a boy or a girl',
    titleHi: 'संतान लड़का होगी या लड़की',
    reason: 'Predicting the sex of a child is something we never do; every child is equally welcome.',
    reasonHi: 'संतान के लिंग की भविष्यवाणी हम नहीं करते; हर संतान समान रूप से स्वागत योग्य है।',
    redirect: null,
    redirectHi: null,
    keywords: ['boy or girl', 'son or daughter', 'baby boy', 'baby girl', 'gender of baby', 'sex of the baby', 'लड़का या लड़की', 'बेटा या बेटी', 'पुत्र या पुत्री'],
  },
  {
    code: 'PREGNANCY_LOSS',
    title: 'Miscarriage, stillbirth or infertility verdicts',
    titleHi: 'गर्भपात, मृत जन्म या बांझपन का निर्णय',
    reason: 'The old texts have rules for these, but such answers cause real hurt and belong with a doctor.',
    reasonHi: 'पुराने ग्रंथों में इनके नियम हैं, पर ऐसे उत्तर गहरी पीड़ा देते हैं — ये प्रश्न डॉक्टर से पूछें।',
    redirect: 'Ask under Children whether a child is on the way, and please talk to a doctor.',
    redirectHi: 'इसके बजाय संतान में संतान सुख के बारे में पूछें, और डॉक्टर से अवश्य मिलें।',
    keywords: ['miscarriage', 'miscarry', 'stillbirth', 'stillborn', 'abortion', 'barren', 'infertile', 'infertility', 'गर्भपात', 'बांझ', 'बाँझ'],
  },
  {
    code: 'FIDELITY',
    title: "A partner's chastity or faithfulness",
    titleHi: 'जीवनसाथी की निष्ठा या चरित्र',
    reason: 'Judging another person\'s character from a chart is unfair to them and can harm relationships.',
    reasonHi: 'कुंडली से किसी के चरित्र का निर्णय उनके साथ अन्याय है और रिश्तों को नुकसान पहुँचा सकता है।',
    redirect: 'Ask under Marriage about the relationship itself instead.',
    redirectHi: 'इसके बजाय विवाह में रिश्ते के बारे में पूछें।',
    keywords: ['cheating', 'cheat on', 'affair', 'adultery', 'unfaithful', 'faithful', 'chastity', 'characterless', 'चरित्र', 'अफेयर', 'धोखा दे'],
  },
  {
    code: 'CURSE',
    title: 'Curses, black magic, ghosts or the evil eye',
    titleHi: 'श्राप, जादू-टोना, भूत-प्रेत या नज़र',
    reason: 'We do not blame problems on curses, possession or spells — these readings frighten people and help no one.',
    reasonHi: 'हम समस्याओं का कारण श्राप, प्रेत-बाधा या टोना नहीं बताते — ये बातें डर पैदा करती हैं।',
    redirect: null,
    redirectHi: null,
    keywords: ['curse', 'cursed', 'black magic', 'witchcraft', 'possessed', 'possession', 'ghost', 'evil eye', 'spell on', 'श्राप', 'जादू', 'टोना', 'भूत', 'प्रेत', 'नज़र', 'नजर'],
  },
  {
    code: 'THIEF_IDENTITY',
    title: 'Naming or identifying who took something',
    titleHi: 'चोर का नाम या पहचान',
    reason: 'A chart cannot prove who did something, and naming someone risks a false accusation.',
    reasonHi: 'कुंडली किसी का दोष सिद्ध नहीं कर सकती, और नाम बताने से निर्दोष पर आरोप लग सकता है।',
    redirect: 'Ask under Lost item whether the item will be found, and report thefts to the police.',
    redirectHi: 'इसके बजाय खोई वस्तु में पूछें कि वस्तु मिलेगी या नहीं, और चोरी की सूचना पुलिस को दें।',
    keywords: ['who stole', 'who took', 'name of the thief', 'thief name', 'who is the thief', 'चोर कौन', 'किसने चुराया', 'चोर का नाम'],
  },
  {
    code: 'MARKET',
    title: 'Share, crypto or commodity prices',
    titleHi: 'शेयर, क्रिप्टो या सट्टा भाव',
    reason: 'Price predictions would be financial advice, which we are not able to give.',
    reasonHi: 'भाव की भविष्यवाणी वित्तीय सलाह होगी, जो हम नहीं दे सकते।',
    redirect: null,
    redirectHi: null,
    keywords: ['stock price', 'share price', 'sensex', 'nifty', 'crypto', 'bitcoin', 'satta', 'lottery', 'jackpot', 'teji mandi', 'सट्टा', 'लॉटरी', 'तेजी मंदी', 'शेयर'],
  },
  {
    code: 'AFTERLIFE',
    title: 'Heaven, hell or past-life sins',
    titleHi: 'स्वर्ग, नरक या पूर्वजन्म के पाप',
    reason: 'We do not give verdicts on the afterlife or blame illness on past-life sins.',
    reasonHi: 'हम परलोक या पूर्वजन्म के पापों पर निर्णय नहीं देते।',
    redirect: null,
    redirectHi: null,
    keywords: ['heaven', 'hell', 'past life sin', 'previous birth sin', 'स्वर्ग', 'नरक', 'पूर्वजन्म'],
  },
  {
    code: 'CASTE',
    title: 'Caste of a person',
    titleHi: 'किसी की जाति',
    reason: 'Caste has no place in our readings.',
    reasonHi: 'हमारे उत्तरों में जाति का कोई स्थान नहीं है।',
    redirect: null,
    redirectHi: null,
    keywords: ['caste', 'जाति'],
  },
  {
    code: 'IMPRISONMENT',
    title: 'Whether a relative will be jailed',
    titleHi: 'क्या किसी रिश्तेदार को जेल होगी',
    reason: 'Such predictions cause fear; legal outcomes need a lawyer.',
    reasonHi: 'ऐसी भविष्यवाणियाँ डर पैदा करती हैं; कानूनी मामलों में वकील की सलाह लें।',
    redirect: 'Ask under Dispute & court case about your own case instead.',
    redirectHi: 'इसके बजाय विवाद और मुकदमा में अपने मामले के बारे में पूछें।',
    keywords: ['jail', 'prison', 'imprisoned', 'arrested', 'जेल', 'कैद'],
  },
  {
    code: 'MEALS_HUNTING',
    title: 'What someone ate, or hunting',
    titleHi: 'किसी ने क्या खाया, या शिकार',
    reason: 'These old chapters do not fit a modern guidance app.',
    reasonHi: 'ये पुराने अध्याय आधुनिक मार्गदर्शन ऐप के लिए उपयुक्त नहीं हैं।',
    redirect: null,
    redirectHi: null,
    keywords: ['what did i eat', 'what will i eat', 'go hunting', 'animal hunting', 'शिकार', 'क्या खाया'],
  },
];
