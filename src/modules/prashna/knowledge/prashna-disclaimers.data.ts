/**
 * Disclaimers sent with every Prashna answer (agreed with the owner): a short line for the
 * answer card, the full text for the bottom of the report, a topic note per category and a
 * note whenever a timing window is shown.
 */
import type { Disclaimer } from '../interfaces/prashna.interface';

export const PRASHNA_DISCLAIMERS: Record<string, Disclaimer> = {
  SHORT: {
    code: 'SHORT',
    text: 'Traditional Prashna reading — tendencies, not certainties.',
    textHi: 'पारंपरिक प्रश्न विचार — संकेत, निश्चितता नहीं।',
  },
  GENERAL: {
    code: 'GENERAL',
    text:
      'This answer is a traditional Prashna (horary astrology) reading based on the chart for the ' +
      'moment you asked. It shows tendencies, not certainties, and is meant for guidance and ' +
      'reflection only. It is not a scientific, medical, legal or financial assessment. Please make ' +
      'important decisions with proper professional advice.',
    textHi:
      'यह उत्तर आपके प्रश्न पूछने के क्षण की कुंडली पर आधारित पारंपरिक प्रश्न ज्योतिष विचार है। यह ' +
      'संभावनाएँ दिखाता है, निश्चितता नहीं, और केवल मार्गदर्शन व चिंतन के लिए है। यह वैज्ञानिक, ' +
      'चिकित्सीय, कानूनी या वित्तीय आकलन नहीं है। महत्वपूर्ण निर्णय उचित विशेषज्ञ सलाह से ही लें।',
  },
  TIMING: {
    code: 'TIMING',
    text: 'Timing in Prashna is an estimate from classical methods, not a promised date.',
    textHi: 'प्रश्न ज्योतिष में समय शास्त्रीय विधियों से निकाला गया अनुमान है, निश्चित तिथि नहीं।',
  },
  TOPIC_HEALTH: {
    code: 'TOPIC_HEALTH',
    text: 'This is not medical advice. Please follow your doctor for diagnosis and treatment.',
    textHi: 'यह चिकित्सीय सलाह नहीं है। निदान और उपचार के लिए अपने डॉक्टर की सलाह मानें।',
  },
  TOPIC_COURT: {
    code: 'TOPIC_COURT',
    text: 'This is not legal advice. Please rely on your lawyer for your case.',
    textHi: 'यह कानूनी सलाह नहीं है। अपने मामले के लिए वकील पर भरोसा करें।',
  },
  TOPIC_MONEY: {
    code: 'TOPIC_MONEY',
    text: 'This is not financial advice. Check money decisions with a qualified adviser.',
    textHi: 'यह वित्तीय सलाह नहीं है। धन संबंधी निर्णय योग्य सलाहकार से जाँच लें।',
  },
  TOPIC_LOST: {
    code: 'TOPIC_LOST',
    text: 'Please do not accuse anyone on the basis of this reading. Report thefts to the police.',
    textHi: 'इस उत्तर के आधार पर किसी पर आरोप न लगाएँ। चोरी की सूचना पुलिस को दें।',
  },
  TOPIC_CHILDREN: {
    code: 'TOPIC_CHILDREN',
    text: 'This is not medical advice. For questions about conceiving, a doctor can help both partners; no one is to blame.',
    textHi: 'यह चिकित्सीय सलाह नहीं है। गर्भधारण के प्रश्नों में डॉक्टर दोनों साथियों की मदद कर सकते हैं; इसमें किसी का दोष नहीं।',
  },
  TOPIC_NEWS: {
    code: 'TOPIC_NEWS',
    text: 'Check news with a reliable source before you act on it or pass it on.',
    textHi: 'किसी खबर पर कुछ करने या आगे भेजने से पहले विश्वसनीय स्रोत से जाँच लें।',
  },
  TOPIC_WATER: {
    code: 'TOPIC_WATER',
    text: 'Traditional reading only, not a geological survey. Get a groundwater survey before you drill.',
    textHi: 'यह केवल पारंपरिक विचार है, भूवैज्ञानिक सर्वेक्षण नहीं। बोरिंग से पहले भूजल सर्वेक्षण करवाएँ।',
  },
  TOPIC_MISSING: {
    code: 'TOPIC_MISSING',
    text: 'If someone is missing, contact the police at once. Do not delay a search because of this reading.',
    textHi: 'यदि कोई लापता है तो तुरंत पुलिस को सूचित करें। इस उत्तर के कारण खोज में देरी न करें।',
  },
};

/** SHORT first (the card shows it), GENERAL last (the report footer shows it). */
export function disclaimersFor(topicNote: string | null, timing: boolean): Disclaimer[] {
  const D = PRASHNA_DISCLAIMERS;
  return [D.SHORT, topicNote ? D[topicNote] : null, timing ? D.TIMING : null, D.GENERAL].filter(
    (d): d is Disclaimer => !!d,
  );
}
