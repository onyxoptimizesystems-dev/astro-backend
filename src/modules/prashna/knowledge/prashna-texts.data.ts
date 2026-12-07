/**
 * Fixed answer texts (English + Hindi), paraphrased from the two books and softened:
 * "suggests / favours / indicates", never "will definitely".
 */
import type { Dignity } from '../../astrology/interfaces/kundali.interface';
import type { Verdict } from '../interfaces/prashna.interface';

type Text = { text: string; textHi: string };

export const ASK_TIME_TEXTS: { banner: Text; items: Record<string, Text> } = {
  banner: {
    text:
      'Classical texts call this a weak moment to ask. The reading below is still given, ' +
      'but you may wish to ask again later when the moment is clearer.',
    textHi:
      'शास्त्रों के अनुसार यह प्रश्न पूछने का कमज़ोर समय है। उत्तर नीचे दिया गया है, ' +
      'पर आप चाहें तो बाद में फिर से पूछ सकते हैं।',
  },
  items: {
    GULIKA_IN_LAGNA: { text: 'Gulika is in the lagna.', textHi: 'गुलिक लग्न में है।' },
    MOON_8TH: { text: 'The Moon is in the 8th house from the lagna.', textHi: 'चंद्रमा लग्न से आठवें भाव में है।' },
    BHADRA: { text: 'Bhadra (Vishti karana) is running.', textHi: 'भद्रा (विष्टि करण) चल रही है।' },
    RIKTA_TITHI: { text: 'It is a rikta tithi (4th, 9th or 14th).', textHi: 'रिक्ता तिथि (चतुर्थी, नवमी या चतुर्दशी) है।' },
    GANDANTA: { text: 'The Moon is at a gandanta junction.', textHi: 'चंद्रमा गंडांत में है।' },
    BAD_YOGA: { text: 'Vyatipata or Vaidhriti yoga is running.', textHi: 'व्यतीपात या वैधृति योग चल रहा है।' },
    SANKRANTI: { text: 'The Sun is changing sign (sankranti).', textHi: 'सूर्य राशि बदल रहा है (संक्रांति)।' },
    MIDNIGHT: { text: 'It is close to midnight.', textHi: 'मध्यरात्रि का समय है।' },
    ECLIPSE: { text: 'An eclipse falls close to this time.', textHi: 'इस समय के आसपास ग्रहण है।' },
  },
};

/** Querent's present state from the lagna lord's dignity (PKV p.177-178, PT p.6-7 avasthas). */
export const QUERENT_STATE_TEXTS: Record<Dignity | 'combust', Text> = {
  exalted: {
    text: 'You are asking from a position of strength; the chart suggests confidence and good standing.',
    textHi: 'आप सशक्त स्थिति से प्रश्न पूछ रहे हैं; कुंडली आत्मविश्वास और अच्छी स्थिति दर्शाती है।',
  },
  own: {
    text: 'You are on firm ground; the chart suggests stability and support at home.',
    textHi: 'आपकी स्थिति स्थिर है; कुंडली घर से सहयोग और स्थिरता दर्शाती है।',
  },
  friendly: {
    text: 'Your circumstances look comfortable, with friends or family to lean on.',
    textHi: 'आपकी परिस्थितियाँ अनुकूल दिखती हैं, मित्र या परिवार साथ हैं।',
  },
  neutral: {
    text: 'Your present situation looks ordinary — neither especially easy nor hard.',
    textHi: 'आपकी वर्तमान स्थिति सामान्य दिखती है — न बहुत सरल, न बहुत कठिन।',
  },
  enemy: {
    text: 'You may be under some ongoing pressure or worry at present.',
    textHi: 'इस समय आप किसी लगातार दबाव या चिंता में हो सकते हैं।',
  },
  debilitated: {
    text: 'The chart suggests you are feeling low or stretched right now; go gently.',
    textHi: 'कुंडली बताती है कि आप अभी थके या परेशान हो सकते हैं; धैर्य रखें।',
  },
  combust: {
    text: 'The lagna lord is combust, which suggests strain or being overshadowed for now.',
    textHi: 'लग्नेश अस्त है, जो फिलहाल तनाव या दबे होने का संकेत देता है।',
  },
};

/** General success scale (PT p.18-19 st.5-8). */
export const SUCCESS_SCALE_TEXTS: Record<number, Text> = {
  25: {
    text: 'Neither the lagna lord nor a benefic aspects the lagna — about 25% support by the general rule.',
    textHi: 'लग्न पर न लग्नेश की दृष्टि है, न शुभ ग्रह की — सामान्य नियम से लगभग २५% समर्थन।',
  },
  50: {
    text: 'A benefic aspects the lagna lord — about 50% support by the general rule.',
    textHi: 'शुभ ग्रह की लग्नेश पर दृष्टि है — सामान्य नियम से लगभग ५०% समर्थन।',
  },
  75: {
    text: 'Benefics support the lagna or its lord — about 75% support by the general rule.',
    textHi: 'शुभ ग्रह लग्न या लग्नेश को बल देते हैं — सामान्य नियम से लगभग ७५% समर्थन।',
  },
  100: {
    text: 'The lagna lord aspects its own lagna (or an unafflicted Moon and benefics do) — full support by the general rule.',
    textHi: 'लग्नेश की अपने लग्न पर दृष्टि है (या निर्दोष चंद्रमा और शुभ ग्रहों की) — सामान्य नियम से पूर्ण समर्थन।',
  },
};

/** Summary openers by verdict; the engine appends the main reason. */
export const VERDICT_TEXTS: Record<Verdict, Text> = {
  yes: {
    text: 'The chart favours this matter.',
    textHi: 'कुंडली इस कार्य के पक्ष में है।',
  },
  delayed: {
    text: 'The chart favours this matter, but suggests delay or a roundabout route.',
    textHi: 'कुंडली इस कार्य के पक्ष में है, पर देरी या घुमावदार रास्ते का संकेत है।',
  },
  mixed: {
    text: 'The chart gives mixed signals for this matter.',
    textHi: 'कुंडली इस कार्य के लिए मिले-जुले संकेत देती है।',
  },
  no: {
    text: 'The chart does not favour this matter at present.',
    textHi: 'कुंडली अभी इस कार्य के पक्ष में नहीं है।',
  },
};
