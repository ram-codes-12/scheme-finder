import { LanguageCode } from '../../types';
import { TranslationDictionary } from './types';
import { enTranslations } from './en';
import { hiTranslations } from './hi';
import { mrTranslations } from './mr';
import { guTranslations } from './gu';
import { bnTranslations } from './bn';
import { taTranslations } from './ta';
import { teTranslations } from './te';
import { knTranslations } from './kn';

export * from './types';

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: enTranslations,
  hi: hiTranslations,
  mr: mrTranslations,
  gu: guTranslations,
  bn: bnTranslations,
  ta: taTranslations,
  te: teTranslations,
  kn: knTranslations
};

export const SAMPLE_VOICE_QUERIES: Record<LanguageCode, string[]> = {
  en: [
    'How much subsidy will I get under PMEGP in a rural area?',
    'What are the mandatory documents needed for Mudra Tarun loan?',
    'Is collateral required for Stand-Up India SC/ST loan?',
    'How to resolve the missing EDP training certificate gap?'
  ],
  hi: [
    'ग्रामीण क्षेत्र में PMEGP के तहत मुझे कितनी सब्सिडी मिलेगी?',
    'मुद्रा तरुण लोन के लिए कौन से जरूरी दस्तावेज चाहिए?',
    'क्या स्टैंड-अप इंडिया लोन के लिए गारंटी या संपत्ति गिरवी रखनी होगी?',
    'EDP ट्रेनिंग सर्टिफिकेट की कमी को कैसे दूर करें?'
  ],
  mr: [
    'ग्रामीण भागात PMEGP अंतर्गत मला किती अनुदान (Subsidy) मिळेल?',
    'मुद्रा तरुण कर्जासाठी कोणती कागदपत्रे लागतात?',
    'स्टँड-अप इंडिया कर्जासाठी तारण (Collateral) आवश्यक आहे का?',
    'EDP प्रशिक्षण प्रमाणपत्राची अडचण कशी सोडवावी?'
  ],
  gu: [
    'ગ્રામીણ વિસ્તારમાં PMEGP હેઠળ મને કેટલી સબસિડી મળશે?',
    'મુદ્રા તરુણ લોન માટે કયા દસ્તાવેજો જરૂરી છે?',
    'શું સ્ટેન્ડ-અપ ઇન્ડિયા લોન માટે ગેરંટી આપવી પડશે?',
    'EDP તાલીમ પ્રમાણપત્રની ખામી કેવી રીતે દૂર કરવી?'
  ],
  bn: [
    'গ্রামীণ এলাকায় PMEGP প্রকল্পে আমি কত ভর্তুকি (Subsidy) পাব?',
    'মুদ্রা তরুণ ঋণের জন্য কী কী নথি প্রয়োজন?',
    'স্ট্যান্ড-আপ ইন্ডিয়া লোনের জন্য কি কোনো গ্যারান্টি দরকার?',
    'EDP প্রশিক্ষণ সার্টিফিকেটের অভাব কীভাবে পূরণ করব?'
  ],
  ta: [
    'கிராமப்புறத்தில் PMEGP திட்டத்தில் எனக்கு எவ்வளவு மானியம் கிடைக்கும்?',
    'முத்ரா தருண் கடனுக்கு தேவையான ஆவணங்கள் யாவை?',
    'ஸ்டாண்ட்-அப் இந்தியா கடனுக்கு சொத்து பிணையம் தேவையா?',
    'EDP பயிற்சி சான்றிதழ் இடைவெளியை எவ்வாறு சரிசெய்வது?'
  ],
  te: [
    'గ్రామీణ ప్రాంతంలో PMEGP కింద నాకు ఎంత సబ్సిడీ వస్తుంది?',
    'ముద్రా తరుణ్ రుణానికి అవసరమైన పత్రాలు ఏమిటి?',
    'స్టాండ్-అప్ ఇండియా రుణానికి హామీ (కొలేటరల్) అవసరమా?',
    'EDP శిక్షణ ధృవీకరణ పత్రం లోపాన్ని ఎలా సరిదిద్దాలి?'
  ],
  kn: [
    'ಗ್ರಾಮೀಣ ಪ್ರದೇಶದಲ್ಲಿ PMEGP ಅಡಿಯಲ್ಲಿ ನನಗೆ ಎಷ್ಟು ಸಬ್ಸಿಡಿ ಸಿಗುತ್ತದೆ?',
    'ಮುದ್ರಾ ತರುಣ್ ಸಾಲಕ್ಕೆ ಅಗತ್ಯವಾದ ದಾಖಲೆಗಳು ಯಾವುವು?',
    'ಸ್ಟ್ಯಾಂಡ್-ಅಪ್ ಇಂಡಿಯಾ ಸಾಲಕ್ಕೆ ಗ್ಯಾರಂಟಿ ಅಥವಾ ಆಸ್ತಿ ಅಡಮಾನ ಇಡಬೇಕೇ?',
    'EDP ತರಬೇತಿ ಪ್ರಮಾಣಪತ್ರದ ಕೊರತೆಯನ್ನು ಹೇಗೆ ಸರಿಪಡಿಸುವುದು?'
  ]
};

/**
 * Returns the translation dictionary for the given language code with fallback to English.
 */
export const getTranslation = (lang: LanguageCode = 'en'): TranslationDictionary => {
  const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
  // Ensure every key falls back to English if missing
  return new Proxy(dictionary, {
    get(target, prop: string) {
      if (prop in target && target[prop as keyof TranslationDictionary]) {
        return target[prop as keyof TranslationDictionary];
      }
      if (prop in TRANSLATIONS.en) {
        return TRANSLATIONS.en[prop as keyof TranslationDictionary];
      }
      return prop;
    }
  });
};

/**
 * Translate a specific key with interpolation and safe fallback.
 */
export const translateKey = (
  lang: LanguageCode = 'en',
  key: string,
  defaultText?: string,
  params?: Record<string, any>
): string => {
  const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let text = (dictionary as any)[key];

  if (!text && defaultText && (dictionary as any)[defaultText]) {
    text = (dictionary as any)[defaultText];
  }

  if (!text && lang !== 'en') {
    text = (TRANSLATIONS.en as any)[key];
  }

  if (!text) {
    text = defaultText !== undefined ? defaultText : key;
  }

  if (params && typeof text === 'string') {
    Object.keys(params).forEach((paramKey) => {
      const placeholder = new RegExp(`\\{${paramKey}\\}`, 'g');
      text = text.replace(placeholder, String(params[paramKey]));
    });
  }

  return text;
};

export const getSectorLabel = (sector: string, lang: LanguageCode = 'en'): string => {
  const key = `sector_${sector}`;
  return translateKey(lang, key, sector);
};

export const getCategoryLabel = (category: string, lang: LanguageCode = 'en'): string => {
  const key = `cat_${category}`;
  return translateKey(lang, key, category);
};

export const getGenderLabel = (gender: string, lang: LanguageCode = 'en'): string => {
  const key = `gender_${gender}`;
  return translateKey(lang, key, gender);
};

export const getBusinessTypeLabel = (type: string, lang: LanguageCode = 'en'): string => {
  const key = `btype_${type}`;
  return translateKey(lang, key, type);
};

export const getBusinessStageLabel = (stage: string, lang: LanguageCode = 'en'): string => {
  const key = `stage_${stage}`;
  return translateKey(lang, key, stage);
};

export const getQualificationLabel = (qual: string, lang: LanguageCode = 'en'): string => {
  const key = `qual_${qual}`;
  return translateKey(lang, key, qual);
};

export const getDocumentLabel = (docKey: string, lang: LanguageCode = 'en'): string => {
  return translateKey(lang, docKey, docKey);
};
