import {
  EntrepreneurProfile,
  Scheme,
  BusinessSector,
  AIChatMessage,
  AIChatIntent,
  AIChatTopicCategory,
  ExtractedProfileUpdate,
  VerifiedCitation,
  SuggestedChatAction,
  AIChatRequestPayload,
  AIChatResponsePayload,
  ChatHistoryTurn,
  LanguageCode
} from '../types';
import { VERIFIED_SCHEMES } from '../data/schemesData';
import { evaluateSchemeEligibility, calculateApplicationReadinessScore } from './rulesEngine';

// ============================================================================
// 1. LANGUAGE LABELS & CONFIGURATION (MULTILINGUAL EXPANSION)
// ============================================================================

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  greeting: string;
  fallbackAdvisory: string;
}

export const SUPPORTED_AI_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    greeting: "Hello! 👋 I'm UdyamSetu Assistant. I can help you find suitable government schemes, check eligibility, plan finances, detect potential scams, and find nearby support centres. How can I help you today?",
    fallbackAdvisory: 'Official MSME assistance: Data grounded in Government of India guidelines.'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    greeting: 'नमस्ते! 👋 मैं उद्यमसेतु (UdyamSetu) AI सहायक हूँ। मैं सरकारी योजनाएं खोजने, पात्रता जांचने, वित्तीय हिसाब लगाने, धोखाधड़ी पहचानने और नजदीकी सहायता केंद्र खोजने में आपकी मदद कर सकता हूँ। आज मैं आपकी क्या सहायता करूँ?',
    fallbackAdvisory: 'आधिकारिक MSME सहायता: भारत सरकार के सत्यापित दिशानिर्देशों पर आधारित।'
  },
  {
    code: 'hinglish',
    name: 'Hinglish',
    nativeName: 'Hinglish (हिंदी + English)',
    greeting: "Hello! 👋 Main UdyamSetu Assistant hoon. Main aapko government schemes dhoondhne, eligibility check karne, financial planning, scam detection, aur nearby support centres find karne mein help kar sakta hoon. Aaj main aapki kaise help kar sakta hoon?",
    fallbackAdvisory: 'Official MSME help: Government schemes verified database par based hai.'
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    greeting: 'नमस्कार! 👋 मी UdyamSetu AI सहाय्यक आहे. शासकीय योजना, पात्रता तपासणी, आर्थिक नियोजन, फसवणूक ओळख आणि जवळील सहाय्य केंद्र शोधण्यात मी मदत करू शकतो. आज मी तुम्हाला कशी मदत करू?',
    fallbackAdvisory: 'अधिकृत एमएसएमई सहाय्य: भारत सरकारचे मार्गदर्शक तत्त्वे.'
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    greeting: 'નમસ્તે! 👋 હું UdyamSetu AI સહાયક છું. સરકારી યોજનાઓ, પાત્રતા ચકાસણી, નાણાકીય આયોજન, છેતરપિંડી ઓળખ અને નજીકના સહાય કેન્દ્રો શોધવામાં હું મદદ કરી શકું છું. આજે હું તમને કેવી રીતે મદદ કરી શકું?',
    fallbackAdvisory: 'સત્તાવાર એમએસએમઈ સહાય: ભારત સરકાર માર્ગદર્શિકા.'
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    greeting: 'নমস্কার! 👋 আমি UdyamSetu AI সহায়ক। সরকারি প্রকল্প, योग्यता যাচাই, আর্থিক পরিকল্পনা, জালিয়াতি শনাক্তকরণ এবং নিকটস্থ সহায়তা কেন্দ্র খুঁজে পেতে আমি সাহায্য করতে পারি। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?',
    fallbackAdvisory: 'অফিসিয়াল এমএসএমই সহায়তা: ভারত সরকারের যাচাইকৃত নির্দেশিকা।'
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    greeting: 'வணக்கம்! 👋 நான் UdyamSetu AI உதவியாளர். அரசு திட்டங்கள், தகுதி சரிபார்ப்பு, நிதி திட்டமிடல், மோசடி தடுப்பு மற்றும் அருகிலுள்ள உதவி மையங்களை கண்டறிய நான் உதவுகிறேன். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
    fallbackAdvisory: 'அதிகாரப்பூர்வ MSME உதவி: இந்திய அரசு வழிகாட்டுதல்கள்.'
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    greeting: 'నమస్కారం! 👋 నేను UdyamSetu AI సహాయకుడిని. ప్రభుత్వ పథకాలు, అర్హత పరిశీలన, ఆర్థిక ప్రణాళిక, మోసాల గుర్తింపు మరియు సమీప సహాయ కేంద్రాలను కనుగొనడంలో నేను సహాయపడగలను. ఈరోజు నేను మీకు ఎలా సహాయపడగలను?',
    fallbackAdvisory: 'అధికారిక MSME సహాయం: భారత ప్రభుత్వ మార్గదర్శకాలు.'
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    greeting: 'ನಮಸ್ಕಾರ! 👋 ನಾನು UdyamSetu AI ಸಹಾಯಕ. ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಅರ್ಹತಾ ಪರಿಶೀಲನೆ, ಆರ್ಥਿਕ ಯೋಜನೆ ಮತ್ತು ಹತ್ತಿರದ ನೆರವು ಕೇಂದ್ರಗಳನ್ನು ಹುಡುಕಲು ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    fallbackAdvisory: 'ಅಧಿಕೃತ MSME ನೆರವು: ಭಾರತ ಸರ್ಕಾರದ ಮಾರ್ಗಸೂಚಿಗಳು.'
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    greeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! 👋 ਮੈਂ UdyamSetu AI ਸਹਾਇਕ ਹਾਂ। ਸਰਕਾਰੀ ਸਕੀਮਾਂ, ਯੋਗਤਾ ਜਾਂਚ, ਵਿੱਤੀ ਯੋਜਨਾਬੰਦੀ, ਧੋਖਾਧੜੀ ਦੀ ਪਛਾਣ ਅਤੇ ਨੇੜਲੇ ਸਹਾਇਤਾ ਕੇਂਦਰਾਂ ਲਈ ਮੈਂ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?',
    fallbackAdvisory: 'ਅਧਿਕਾਰਤ ਐਮਐਸਐਮਈ ਸਹਾਇਤਾ: ਭਾਰਤ ਸਰਕਾਰ ਦੇ ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼।'
  }
];

// ============================================================================
// 2. 8-CATEGORY INTENT CLASSIFIER (UDYAMSETU PERSONA ENGINE)
// ============================================================================

export function classifyUserIntent(
  query: string,
  conversationHistory?: ChatHistoryTurn[]
): AIChatIntent {
  const q = query.trim().toLowerCase();

  // 1. GREETING
  // Examples: Hi, Hello, Hey, Namaste, Good morning, Pranam, Vanakkam, Kem cho, etc.
  const isOnlyGreeting = /^(hi+|hello+|hey+|namaste+|namaskar+|pranam+|good\s*(morning|evening|afternoon|day)|kem\s*cho|vanakkam|sat\s*sri\s*akal|hola|kasa\s*kay|kaise\s*ho|kya\s*hal\s*hai|salaam|jai\s*hind|suprabhat)[.!?\s]*$/i.test(q);
  if (isOnlyGreeting) {
    return 'GREETING';
  }

  // 2. FRAUD_DETECTION
  // Examples: Scam, fake message, asking for fee, UPI, suspicious agent, verify link
  if (
    q.includes('scam') ||
    q.includes('fraud') ||
    q.includes('fake') ||
    q.includes('phishing') ||
    q.includes('processing fee') ||
    q.includes('registration fee') ||
    q.includes('advance fee') ||
    q.includes('commission') ||
    q.includes('agent fee') ||
    q.includes('upi payment') ||
    q.includes('gpay') ||
    q.includes('phonepe') ||
    q.includes('whatsapp message') ||
    q.includes('fake loan') ||
    q.includes('is this legit') ||
    q.includes('is this real') ||
    q.includes('धोखा') ||
    q.includes('फर्जी') ||
    q.includes('रजिस्ट्रेशन फीस') ||
    q.includes('कमीशन') ||
    q.includes('सायबर')
  ) {
    return 'FRAUD_DETECTION';
  }

  // 3. NEAREST_SUPPORT
  // Examples: DIC, CSC, nearby office, helpdesk, district center, address
  if (
    q.includes('dic') ||
    q.includes('district industries centre') ||
    q.includes('district industry') ||
    q.includes('csc') ||
    q.includes('common service centre') ||
    q.includes('jan seva kendra') ||
    q.includes('nearest') ||
    q.includes('support centre') ||
    q.includes('support center') ||
    q.includes('help desk') ||
    q.includes('helpdesk') ||
    q.includes('office address') ||
    q.includes('nodal officer') ||
    q.includes('ldm') ||
    q.includes('lead bank') ||
    q.includes('dfo') ||
    q.includes('सहायता केंद्र') ||
    q.includes('जन सेवा केंद्र') ||
    q.includes('कार्यालय') ||
    q.includes('पता') ||
    q.includes('कहाँ जाऊं') ||
    q.includes('kahan jau')
  ) {
    return 'NEAREST_SUPPORT';
  }

  // 4. FINANCIAL_PLANNING
  // Examples: Subsidy calculation, EMI, margin money, how much loan, interest rate, cost breakdown
  if (
    q.includes('subsidy') ||
    q.includes('subsidies') ||
    q.includes('margin money') ||
    q.includes('own contribution') ||
    q.includes('emi') ||
    q.includes('interest rate') ||
    q.includes('calculate') ||
    q.includes('calculation') ||
    q.includes('how much will i get') ||
    q.includes('how much loan') ||
    q.includes('how much money') ||
    q.includes('cost breakdown') ||
    q.includes('tdr') ||
    q.includes('lock-in') ||
    q.includes('सब्सिडी') ||
    q.includes('अनुदान') ||
    q.includes('ब्याज') ||
    q.includes('ईएमआई') ||
    q.includes('मार्जिन') ||
    q.includes('कितना पैसा') ||
    q.includes('लागत')
  ) {
    return 'FINANCIAL_PLANNING';
  }

  // 5. ELIGIBILITY
  // Examples: Am I eligible?, Check my eligibility, why not eligible, criteria, documents required, missing docs
  if (
    q.includes('eligible') ||
    q.includes('eligibility') ||
    q.includes('qualify') ||
    q.includes('criteria') ||
    q.includes('why am i not') ||
    q.includes('why not eligible') ||
    q.includes('gap') ||
    q.includes('missing doc') ||
    q.includes('document required') ||
    q.includes('what documents') ||
    q.includes('caste certificate') ||
    q.includes('udyam required') ||
    q.includes('age limit') ||
    q.includes('पात्रता') ||
    q.includes('पात्र') ||
    q.includes('दस्तावेज') ||
    q.includes('कागजात') ||
    q.includes('डॉक्यूमेंट') ||
    q.includes('शर्तें')
  ) {
    return 'ELIGIBILITY';
  }

  // 6. GENERAL_SCHEME_INFORMATION
  // Specific single scheme queries: What is PMEGP?, Tell me about Mudra, PM Vishwakarma details
  const isPmegpSpecific = q.includes('what is pmegp') || q.includes('about pmegp') || q.includes('tell me about pmegp') || q.includes('पीएमईजीपी क्या है');
  const isMudraSpecific = q.includes('what is mudra') || q.includes('about mudra') || q.includes('tell me about mudra') || q.includes('मुद्रा लोन क्या है');
  const isVishwakarmaSpecific = q.includes('what is pm vishwakarma') || q.includes('about vishwakarma') || q.includes('विश्वकर्मा योजना क्या है');
  const isStandUpSpecific = q.includes('what is stand up india') || q.includes('about stand up india') || q.includes('स्टैंड अप इंडिया क्या है');

  if (isPmegpSpecific || isMudraSpecific || isVishwakarmaSpecific || isStandUpSpecific) {
    return 'GENERAL_SCHEME_INFORMATION';
  }

  // 7. SCHEME_SEARCH
  // Business funding / sector requests: Schemes for bakery, loan for salon, business schemes, women schemes
  if (
    q.includes('scheme') ||
    q.includes('schemes') ||
    q.includes('loan for') ||
    q.includes('funding') ||
    q.includes('business loan') ||
    q.includes('start a business') ||
    q.includes('start my business') ||
    q.includes('bakery') ||
    q.includes('dairy') ||
    q.includes('tailor') ||
    q.includes('boutique') ||
    q.includes('women entrepreneur') ||
    q.includes('handicraft') ||
    q.includes('food processing') ||
    q.includes('manufacturing') ||
    q.includes('startup') ||
    q.includes('योजना') ||
    q.includes('लोन') ||
    q.includes('व्यापार') ||
    q.includes('उद्योग') ||
    q.includes('दुकान') ||
    q.includes('व्यवसाय')
  ) {
    return 'SCHEME_SEARCH';
  }

  // 8. GENERAL_CONVERSATION
  // Examples: What can you do?, Who are you?, Help me, Thank you, Okay, What is UdyamSetu?
  const isGeneralConv =
    q.includes('what can you do') ||
    q.includes('who are you') ||
    q.includes('help me') ||
    q.includes('thank you') ||
    q.includes('thanks') ||
    q.includes('okay') ||
    q.includes('ok') ||
    q.includes('what is udyamsetu') ||
    q.includes('what is schemesathi') ||
    q.includes('tell me more') ||
    q.includes('help') ||
    q.includes('मदद') ||
    q.includes('धन्यवाद') ||
    q.includes('शुक्रिया') ||
    q.includes('आप कौन हैं') ||
    q.includes('तुम क्या कर सकते हो');

  if (isGeneralConv) {
    return 'GENERAL_CONVERSATION';
  }

  // Context-aware fallback using conversation history
  if (conversationHistory && conversationHistory.length > 0) {
    const lastUserTurn = conversationHistory.filter(h => h.role === 'user').slice(-1)[0]?.text.toLowerCase() || '';
    if (
      (q.includes('which') || q.includes('what') || q.includes('how') || q.includes('suggest') || q.includes('batao') || q.includes('bataye')) &&
      (lastUserTurn.includes('bakery') || lastUserTurn.includes('business') || lastUserTurn.includes('shop') || lastUserTurn.includes('factory'))
    ) {
      return 'SCHEME_SEARCH';
    }
  }

  return 'GENERAL_CONVERSATION';
}

export function detectTopicCategory(query: string): AIChatTopicCategory {
  const intent = classifyUserIntent(query);
  return intent;
}

// ============================================================================
// 3. PROFILE ATTRIBUTE EXTRACTION ENGINE (MULTILINGUAL)
// ============================================================================

export function extractProfileUpdatesFromText(text: string): ExtractedProfileUpdate | null {
  const lower = text.toLowerCase();
  const update: Partial<ExtractedProfileUpdate> = {};
  const extractedList: string[] = [];

  // 1. Project Cost Extraction
  const lakhMatch = lower.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|लाख|લાખ|লাখ|லட்சம்|లక్ష)/i);
  if (lakhMatch && lakhMatch[1]) {
    const val = parseFloat(lakhMatch[1]) * 100000;
    if (val >= 10000 && val <= 50000000) {
      update.estimatedProjectCost = val;
      extractedList.push(`Project Cost: ₹${(val / 100000).toFixed(1)} Lakhs`);
    }
  } else {
    const croreMatch = lower.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:crore|crores|cr|करोड़|કરોડ|কোটি|கோடி|కోటి)/i);
    if (croreMatch && croreMatch[1]) {
      const val = parseFloat(croreMatch[1]) * 10000000;
      if (val >= 1000000 && val <= 100000000) {
        update.estimatedProjectCost = val;
        extractedList.push(`Project Cost: ₹${(val / 10000000).toFixed(2)} Crore`);
      }
    }
  }

  // 2. Sector Extraction
  const sectorKeywords: Record<string, BusinessSector> = {
    bakery: 'Agro & Food Processing',
    dairy: 'Agro & Food Processing',
    food: 'Agro & Food Processing',
    agriculture: 'Agro & Food Processing',
    spices: 'Agro & Food Processing',
    beverage: 'Agro & Food Processing',
    milling: 'Agro & Food Processing',
    tailor: 'Textiles & Handloom',
    garment: 'Textiles & Handloom',
    boutique: 'Textiles & Handloom',
    textile: 'Textiles & Handloom',
    weaving: 'Textiles & Handloom',
    embroidery: 'Textiles & Handloom',
    clothing: 'Textiles & Handloom',
    carpenter: 'Artisan & Handicrafts',
    pottery: 'Artisan & Handicrafts',
    blacksmith: 'Artisan & Handicrafts',
    sculpture: 'Artisan & Handicrafts',
    artisan: 'Artisan & Handicrafts',
    handicraft: 'Artisan & Handicrafts',
    toy: 'Artisan & Handicrafts',
    software: 'Technology & Innovations',
    coding: 'Technology & Innovations',
    app: 'Technology & Innovations',
    website: 'Technology & Innovations',
    digital: 'Technology & Innovations',
    plastic: 'Manufacturing',
    metal: 'Manufacturing',
    fabrication: 'Manufacturing',
    machinery: 'Manufacturing',
    auto: 'Manufacturing',
    solar: 'Renewable Energy & Green',
    ev: 'Renewable Energy & Green',
    battery: 'Renewable Energy & Green',
    biogas: 'Renewable Energy & Green',
    salon: 'Service',
    beauty: 'Service',
    repair: 'Service',
    plumbing: 'Service',
    electrician: 'Service',
    retail: 'Trading / Retail',
    grocery: 'Trading / Retail',
    shop: 'Trading / Retail'
  };

  for (const [kw, sectorName] of Object.entries(sectorKeywords)) {
    if (lower.includes(kw)) {
      update.sector = sectorName;
      extractedList.push(`Sector: ${sectorName}`);
      break;
    }
  }

  // 3. Social Category Extraction
  if (
    lower.includes('sc') ||
    lower.includes('scheduled caste') ||
    lower.includes('dalit') ||
    lower.includes('अनुसूचित जाति')
  ) {
    update.socialCategory = 'SC';
    extractedList.push('Category: SC');
  } else if (
    lower.includes('st') ||
    lower.includes('scheduled tribe') ||
    lower.includes('adivasi') ||
    lower.includes('tribal') ||
    lower.includes('अनुसूचित जनजाति') ||
    lower.includes('आदिवासी')
  ) {
    update.socialCategory = 'ST';
    extractedList.push('Category: ST');
  } else if (
    lower.includes('obc') ||
    lower.includes('backward class') ||
    lower.includes('अन्य पिछड़ा वर्ग')
  ) {
    update.socialCategory = 'OBC';
    extractedList.push('Category: OBC');
  } else if (
    lower.includes('minority') ||
    lower.includes('muslim') ||
    lower.includes('christian') ||
    lower.includes('sikh') ||
    lower.includes('jain') ||
    lower.includes('अल्पसंख्यक')
  ) {
    update.socialCategory = 'Minority';
    extractedList.push('Category: Minority');
  } else if (
    lower.includes('woman') ||
    lower.includes('female') ||
    lower.includes('mahila') ||
    lower.includes('lady') ||
    lower.includes('women') ||
    lower.includes('महिला')
  ) {
    update.socialCategory = 'Women';
    update.gender = 'Female';
    extractedList.push('Category: Women / Female');
  } else if (
    lower.includes('general') ||
    lower.includes('open category') ||
    lower.includes('सामान्य')
  ) {
    update.socialCategory = 'General';
    extractedList.push('Category: General');
  }

  // 4. Area Type (Rural vs Urban)
  if (
    lower.includes('rural') ||
    lower.includes('village') ||
    lower.includes('gram') ||
    lower.includes('gaon') ||
    lower.includes('gramin') ||
    lower.includes('ग्रामीण')
  ) {
    update.areaType = 'rural';
    extractedList.push('Area: Rural');
  } else if (
    lower.includes('urban') ||
    lower.includes('city') ||
    lower.includes('town') ||
    lower.includes('metro') ||
    lower.includes('nagar') ||
    lower.includes('शहरी')
  ) {
    update.areaType = 'urban';
    extractedList.push('Area: Urban');
  }

  // 5. Major District Keywords
  const districtMap: Record<string, string> = {
    patna: 'Patna',
    varanasi: 'Varanasi',
    pune: 'Pune',
    nagpur: 'Nagpur',
    ahmedabad: 'Ahmedabad',
    surat: 'Surat',
    jaipur: 'Jaipur',
    bhopal: 'Bhopal',
    indore: 'Indore',
    lucknow: 'Lucknow',
    kanpur: 'Kanpur',
    kolkata: 'Kolkata',
    chennai: 'Chennai',
    coimbatore: 'Coimbatore',
    hyderabad: 'Hyderabad',
    bengaluru: 'Bengaluru',
    bangalore: 'Bengaluru',
    delhi: 'New Delhi',
    mumbai: 'Mumbai',
    guwahati: 'Guwahati'
  };

  for (const [kw, dist] of Object.entries(districtMap)) {
    if (lower.includes(kw)) {
      update.district = dist;
      extractedList.push(`District: ${dist}`);
      break;
    }
  }

  if (extractedList.length === 0) {
    return null;
  }

  return {
    ...update,
    summary: extractedList.join(' • '),
    applied: false
  };
}

// ============================================================================
// 4. STRUCTURED GROUNDING DATA PACKAGER
// ============================================================================

export function buildVerifiedGroundingContext(
  profile: EntrepreneurProfile,
  topicCategory: AIChatTopicCategory
) {
  // 1. Evaluate live eligibility against all verified schemes
  const evaluations = VERIFIED_SCHEMES.map(s => evaluateSchemeEligibility(s, profile));
  const eligibleSchemes = evaluations.filter(e => e.isEligible);
  const inEligibleSchemes = evaluations.filter(e => !e.isEligible);

  // 2. Evaluate readiness & missing documents
  const readiness = calculateApplicationReadinessScore(profile);

  // 3. Financial calculations for prime scheme (e.g. PMEGP or StandUp India)
  const isSpecialCategory = ['SC', 'ST', 'OBC', 'Minority', 'Women', 'Differently-Abled (PwD)', 'Ex-Serviceman'].includes(profile.socialCategory);
  const isRural = profile.isRuralArea;

  let pmegpSubsidyPercent = 15;
  let pmegpBeneficiaryPercent = 10;
  if (isRural && isSpecialCategory) {
    pmegpSubsidyPercent = 35;
    pmegpBeneficiaryPercent = 5;
  } else if (isRural || isSpecialCategory) {
    pmegpSubsidyPercent = 25;
    pmegpBeneficiaryPercent = 5;
  }

  const projectCost = profile.estimatedProjectCost || 1000000;
  const pmegpSubsidyAmount = Math.round((projectCost * pmegpSubsidyPercent) / 100);
  const pmegpOwnContribution = Math.round((projectCost * pmegpBeneficiaryPercent) / 100);
  const pmegpBankLoan = projectCost - pmegpOwnContribution;

  // 4. Extract verified official citations
  const verifiedCitations: VerifiedCitation[] = VERIFIED_SCHEMES.map(s => ({
    schemeCode: s.code,
    schemeName: s.name,
    officialPortalUrl: s.officialPortalUrl,
    keyRuleCited: `${s.category} | Max Subsidy: ${s.subsidyRate.specialRural}% (Special Rural) / ${s.subsidyRate.generalUrban}% (General Urban) | Max Loan: ₹${(s.maxLoanAmount / 100000).toFixed(0)} Lakhs | Collateral-Free: ${s.collateralFree ? 'Yes' : 'No'}`
  }));

  // 5. Gather missing documents list
  const missingDocsList: string[] = [];
  if (!profile.documents?.aadhaarCard) missingDocsList.push('Aadhaar Card (UIDAI Verified)');
  if (!profile.documents?.panCard) missingDocsList.push('PAN Card (Income Tax Dept)');
  if (!profile.documents?.udyamRegistration) missingDocsList.push('Udyam MSME Registration Certificate (Free on udyamregistration.gov.in)');
  if (!profile.documents?.projectReportDPR) missingDocsList.push('Detailed Project Report (DPR) with 3-year Cash Flow');
  if (!profile.documents?.bankStatement6Months) missingDocsList.push('6 Months Current/Savings Bank Account Statement');
  if (isSpecialCategory && !profile.documents?.casteCertificate) missingDocsList.push('Caste / Category Certificate (State Revenue Authority)');
  if (profile.stage !== 'idea' && !profile.documents?.gstRegistration) missingDocsList.push('GSTIN Registration Certificate');

  // 6. Gather ineligibility reasons
  const ineligibilitySummary: string[] = [];
  inEligibleSchemes.forEach(ie => {
    if (ie.failedCriteria && ie.failedCriteria.length > 0) {
      ie.failedCriteria.forEach(f => {
        ineligibilitySummary.push(`${ie.schemeName}: ${f.criterion} — ${f.reason}`);
      });
    }
  });

  return {
    evaluations,
    eligibleSchemes,
    inEligibleSchemes,
    readiness,
    verifiedCitations,
    missingDocsList,
    ineligibilitySummary,
    financials: {
      projectCost,
      ownContribution: pmegpOwnContribution,
      subsidyAmount: pmegpSubsidyAmount,
      subsidyPercentage: pmegpSubsidyPercent,
      loanAmount: pmegpBankLoan,
      lockInPeriodYears: 3,
      interestRateNote: 'Base lending rate as per RBI MCLR / RLLR norms (8.5% - 11.5% p.a.).'
    }
  };
}

// ============================================================================
// 5. DETERMINISTIC RULE-GROUNDED RESPONDER (UDYAMSETU INTENT-DRIVEN FALLBACK)
// ============================================================================

export function generateDeterministicAIResponse(
  query: string,
  profile: EntrepreneurProfile,
  language: string = 'en',
  conversationHistory?: ChatHistoryTurn[]
): AIChatResponsePayload {
  const intent = classifyUserIntent(query, conversationHistory);
  const context = buildVerifiedGroundingContext(profile, intent);
  const profileUpdates = extractProfileUpdatesFromText(query);

  let reply = '';
  const suggestedActions: SuggestedChatAction[] = [];
  const verifiedCitations = context.verifiedCitations.slice(0, 3);
  const needsVerificationWarning = false;

  const isHindi = language === 'hi' || language === 'hinglish';
  const name = profile.fullName || (isHindi ? 'उद्यमी साथी' : 'Entrepreneur');

  // Switch strictly on user intent
  switch (intent) {
    case 'GREETING': {
      // RULE: Reply naturally and conversationally. Do NOT recommend any scheme.
      if (isHindi) {
        reply = `नमस्ते ${name}! 👋 मैं उद्यमसेतु (UdyamSetu) AI सहायक हूँ।\n\nमैं सरकारी योजनाएं खोजने, पात्रता जांचने, वित्तीय हिसाब लगाने, धोखाधड़ी पहचानने और नजदीकी सहायता केंद्र खोजने में आपकी मदद कर सकता हूँ।\n\nआज मैं आपकी क्या सहायता कर सकता हूँ?`;
      } else {
        reply = `Hello ${name}! 👋 I'm UdyamSetu Assistant.\n\nI can help you find suitable government schemes, check eligibility, plan finances, detect potential scams, and find nearby support centres.\n\nHow can I help you today?`;
      }
      suggestedActions.push({ label: 'Explore Schemes', actionTab: 'matching' });
      suggestedActions.push({ label: 'Check Eligibility', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Calculate Subsidies', actionTab: 'financial-planner' });
      suggestedActions.push({ label: 'Check Potential Scams', actionTab: 'scam-shield' });
      break;
    }

    case 'GENERAL_CONVERSATION': {
      // RULE: Respond conversationally. Do NOT automatically search for schemes.
      const qLower = query.toLowerCase();
      if (qLower.includes('thank') || qLower.includes('धन्यवाद') || qLower.includes('shukriya')) {
        reply = isHindi
          ? `आपका स्वागत है ${name}! यदि आपके पास योजनाओं, आवेदन प्रक्रिया, या वित्तीय नियोजन से जुड़ा कोई अन्य प्रश्न है, तो कभी भी पूछ सकते हैं। शुभकामनाएं!`
          : `You are very welcome, ${name}! If you have any further questions about government schemes, eligibility, or documentation, feel free to ask anytime. Wishing you great success with your enterprise!`;
      } else if (qLower.includes('who are you') || qLower.includes('what is udyamsetu') || qLower.includes('आप कौन हैं')) {
        reply = isHindi
          ? `मैं **उद्यमसेतु (UdyamSetu) AI सहायक** हूँ — भारत के सूक्ष्म उद्यमियों, कारीगरों व नए व्यापारियों के लिए एक स्वतंत्र, पारदर्शी एवं शून्य-कमीशन डिजिटल सहायता मंच।\n\nमेरी क्षमताएं:\n• 🏢 आपकी जरूरत के अनुसार सत्यापित सरकारी योजनाएं खोजना\n• 📋 नियमों के आधार पर पात्रता व दस्तावेजों की कमियां (Gaps) बताना\n• 💰 सब्सिडी, मार्जिन मनी और बैंक लोन का सटीक वित्तीय हिसाब लगाना\n• 🛡️ फर्जी एजेंटों व साइबर ठगी से सुरक्षा देना\n• 📍 आपके जिले के आधिकारिक DIC व CSC सहायता केंद्र ढूंढना`
          : `I am the **UdyamSetu AI Assistant** — an official digital public guide for Indian micro-entrepreneurs, artisans, and women founders.\n\nHere is what I can help you with:\n• 🏢 Finding tailored, verified Government of India schemes\n• 📋 Evaluating rule-based eligibility & identifying documentation gaps\n• 💰 Calculating exact capital subsidies, margin money & bank loan ratios\n• 🛡️ Detecting phishing messages and fake loan rackets\n• 📍 Locating nearby District Industries Centres (DIC) and Common Service Centres (CSC)`;
      } else {
        reply = isHindi
          ? `मैं समझ गया ${name}। कृपया मुझे बताएं कि आप किस बारे में जानना चाहते हैं:\n1. 🏢 अपने व्यवसाय के लिए सरकारी योजनाएं खोजना\n2. 📋 किसी विशिष्ट योजना में अपनी पात्रता जांचना\n3. 💰 प्रोजेक्ट लागत, लोन और सब्सिडी का हिसाब लगाना\n4. 🛡️ किसी संदिग्ध मैसेज/लिंक की जांच करना\n5. 📍 अपने जिले के नजदीकी सहायता केंद्र का पता लगाना`
          : `I'm here to assist you, ${name}. Please let me know what you would like to explore:\n1. 🏢 Finding verified government schemes for your enterprise\n2. 📋 Checking your eligibility criteria and required documents\n3. 💰 Calculating project costs, margin money, and capital subsidies\n4. 🛡️ Analyzing a suspicious message or unverified loan offer\n5. 📍 Locating your nearest District Industries Centre (DIC) or CSC kiosk`;
      }
      suggestedActions.push({ label: 'Explore Schemes', actionTab: 'matching' });
      suggestedActions.push({ label: 'Check Eligibility', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Calculate Subsidies', actionTab: 'financial-planner' });
      break;
    }

    case 'SCHEME_SEARCH': {
      // RULE: Only here should you use the scheme-matching functionality.
      const topSchemes = context.eligibleSchemes.length > 0
        ? context.eligibleSchemes.slice(0, 3)
        : context.evaluations.slice(0, 3);

      if (isHindi) {
        reply = `नमस्ते ${name}! आपके व्यवसाय प्रोफाइल (**${profile.sector || 'माइक्रो-एंटरप्राइज'}**, बजट: ₹${((profile.estimatedProjectCost || 1000000) / 100000).toFixed(1)} लाख, स्थान: ${profile.district || 'जिला'}, ${profile.state || 'राज्य'}) के लिए उपयुक्त सरकारी योजनाएं:\n\n` +
          topSchemes.map((s, i) => {
            const scheme = VERIFIED_SCHEMES.find(v => v.id === s.schemeId || v.code === s.schemeId) || VERIFIED_SCHEMES[0];
            return `${i + 1}. 🏢 **${scheme.name} (${scheme.code})**\n` +
              `   • **श्रेणी**: ${scheme.category}\n` +
              `   • **अधिकतम लोन**: ₹${(scheme.maxLoanAmount / 100000).toFixed(0)} लाख | **सब्सिडी**: ${scheme.subsidyRate.specialRural}% तक\n` +
              `   • **मुख्य लाभ**: ${scheme.description}\n` +
              `   • **आधिकारिक पोर्टल**: ${scheme.officialPortalUrl}`;
          }).join('\n\n') +
          `\n\nआप इनमें से किसी भी योजना की विस्तृत पात्रता या वित्तीय हिसाब देखने के लिए नीचे दिए गए बटन पर क्लिक कर सकते हैं।`;
      } else {
        reply = `Namaste ${name}! Based on your enterprise profile (**${profile.sector || 'Micro-Enterprise'}**, Budget: ₹${((profile.estimatedProjectCost || 1000000) / 100000).toFixed(1)} Lakhs, Location: ${profile.district || 'District'}, ${profile.state || 'State'}), here are the most suitable verified government schemes:\n\n` +
          topSchemes.map((s, i) => {
            const scheme = VERIFIED_SCHEMES.find(v => v.id === s.schemeId || v.code === s.schemeId) || VERIFIED_SCHEMES[0];
            return `${i + 1}. 🏢 **${scheme.name} (${scheme.code})**\n` +
              `   • **Category**: ${scheme.category}\n` +
              `   • **Max Funding**: Up to ₹${(scheme.maxLoanAmount / 100000).toFixed(0)} Lakhs | **Capital Subsidy**: Up to ${scheme.subsidyRate.specialRural}%\n` +
              `   • **Key Advantage**: ${scheme.description}\n` +
              `   • **Official Portal**: ${scheme.officialPortalUrl}`;
          }).join('\n\n') +
          `\n\nWould you like me to check your specific eligibility gaps or calculate the exact subsidy for one of these schemes?`;
      }

      suggestedActions.push({ label: 'Explore Matching Schemes', actionTab: 'matching' });
      suggestedActions.push({ label: 'Calculate Subsidy & EMI', actionTab: 'financial-planner' });
      break;
    }

    case 'ELIGIBILITY': {
      // RULE: Use the eligibility engine/database.
      if (context.inEligibleSchemes.length === 0) {
        reply = isHindi
          ? `बधाई हो ${name}! आपके वर्तमान प्रोफाइल के अनुसार आप जांचे गए सभी प्रमुख सरकारी कार्यक्रमों (PMEGP, MUDRA आदि) के लिए पात्र हैं।\n\nआप तुरंत अपने आवेदन और डीपीआर की तैयारी शुरू कर सकते हैं।`
          : `Great news, ${name}! Based on your profile rules check, you meet the primary criteria for all evaluated government schemes.\n\nYou can proceed directly to generate your bank-ready Detailed Project Report (DPR).`;
      } else {
        const topFailed = context.inEligibleSchemes[0];
        const failReasons = topFailed.failedCriteria || [];

        if (isHindi) {
          reply = `नमस्ते ${name}! आपके प्रोफाइल विश्लेषण के अनुसार, **${topFailed.schemeName}** के लिए निम्नलिखित कारणों से पात्रता की कमी आ रही है:\n\n` +
            (failReasons.length > 0
              ? failReasons.map((f, i) => `${i + 1}. **${f.criterion}**: ${f.reason}\n   💡 **समाधान**: ${f.howToFix}`).join('\n\n')
              : '1. कुछ पात्रता मानदंड पूरे नहीं हुए हैं।') +
            `\n\n**ज़रूरी दस्तावेज़ों की स्थिति:**\n` +
            (context.missingDocsList.length > 0
              ? context.missingDocsList.map((d) => `• ${d}`).join('\n')
              : '• आपके सभी प्राथमिक दस्तावेज़ पूरे हैं।') +
            `\n\nआप UdyamSetu के "Gap Analyzer" में जाकर एक-एक कमी को दूर करने के आधिकारिक सरकारी कदम देख सकते हैं।`;
        } else {
          reply = `Namaste ${name}! Based on our deterministic eligibility engine, here is the diagnostic for **${topFailed.schemeName}**:\n\n` +
            (failReasons.length > 0
              ? failReasons.map((f, i) => `${i + 1}. **${f.criterion}**: ${f.reason}\n   💡 **Resolution**: ${f.howToFix}`).join('\n\n')
              : '1. Certain eligibility criteria were not met.') +
            `\n\n**Missing Documents Checklist:**\n` +
            (context.missingDocsList.length > 0
              ? context.missingDocsList.map(d => `• ${d}`).join('\n')
              : '• All core foundational documents are available.') +
            `\n\nOpen the **Gap Analyzer** tab to view step-by-step resolution pathways for each gap.`;
        }
      }

      suggestedActions.push({ label: 'Open Gap Analyzer', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Document Readiness', actionTab: 'readiness-score' });
      break;
    }

    case 'FINANCIAL_PLANNING': {
      // RULE: Use the financial planning functionality.
      const f = context.financials;
      if (isHindi) {
        reply = `नमस्ते ${name}! आपके ₹${(f.projectCost / 100000).toFixed(1)} लाख के प्रोजेक्ट के लिए वित्तीय योजना और सब्सिडी का सटीक हिसाब:\n\n` +
          `1. 📊 **कुल प्रोजेक्ट लागत**: ₹${f.projectCost.toLocaleString('en-IN')}\n` +
          `2. 💵 **आपका अंशदान (Margin Money - ${100 - f.subsidyPercentage - 60 > 0 ? '5-10%' : '5%'})**: ₹${f.ownContribution.toLocaleString('en-IN')} (उद्यमी द्वारा लगाया जाने वाला फंड)\n` +
          `3. 🎁 **सरकारी कैपिटल सब्सिडी (${f.subsidyPercentage}%)**: ₹${f.subsidyAmount.toLocaleString('en-IN')} (मुफ्त सरकारी अनुदान)\n` +
          `4. 🏦 **बैंक टर्म लोन**: ₹${f.loanAmount.toLocaleString('en-IN')}\n` +
          `5. 🔒 **3 साल का TDR लॉक-इन**: सरकारी सब्सिडी सीधे बैंक में 3 साल के लिए फिक्स्ड डिपॉजिट (TDR) में रखी जाती है। 3 साल बाद भौतिक सत्यापन पूरा होने पर यह आपके मूल लोन में एडजस्ट हो जाती है।`;
      } else {
        reply = `Here is the structured financial plan for your ₹${(f.projectCost / 100000).toFixed(1)} Lakhs project under PMEGP/MSME guidelines:\n\n` +
          `1. 📊 **Total Project Cost**: ₹${f.projectCost.toLocaleString('en-IN')}\n` +
          `2. 💵 **Beneficiary Margin Money (${100 - f.subsidyPercentage - 60 > 0 ? '5-10%' : '5%'})**: ₹${f.ownContribution.toLocaleString('en-IN')} (Your initial deposit)\n` +
          `3. 🎁 **Government Capital Subsidy (${f.subsidyPercentage}%)**: ₹${f.subsidyAmount.toLocaleString('en-IN')} (Non-repayable grant)\n` +
          `4. 🏦 **Bank Loan Component**: ₹${f.loanAmount.toLocaleString('en-IN')}\n` +
          `5. 🔒 **3-Year Subsidy Lock-In**: The subsidy is parked in a Term Deposit Receipt (TDR) at your bank for 3 years. Upon physical verification of your enterprise, it adjusts directly against your principal loan.`;
      }

      suggestedActions.push({ label: 'Open Financial Planner', actionTab: 'financial-planner' });
      suggestedActions.push({ label: 'Combination Optimizer', actionTab: 'combination-optimizer' });
      break;
    }

    case 'FRAUD_DETECTION': {
      // RULE: Use the fraud detection functionality.
      if (isHindi) {
        reply = `⚠️ **सावधान! धोखाधड़ी व फर्जी संदेश की चेतावनी:**\n\n` +
          `1. **कोई अग्रिम शुल्क नहीं**: भारत सरकार की कोई भी योजना (PMEGP, MUDRA, JanSamarth) लोन या सब्सिडी के लिए किसी भी व्यक्ति के निजी बैंक खाते या UPI पर अग्रिम 'प्रोसेसिंग फीस' या 'रजिस्ट्रेशन फीस' नहीं मांगती है।\n` +
          `2. **आधिकारिक डोमेन**: सरकारी आवेदन केवल **.gov.in** या **.nic.in** पर समाप्त होने वाली आधिकारिक वेबसाइटों पर ही किए जाते हैं।\n` +
          `3. **ओटीपी या पासवर्ड कभी साझा न करें**: बैंक या सरकारी अधिकारी कभी फोन या व्हाट्सएप पर ओटीपी नहीं मांगते।\n\n` +
          `यदि आपको कोई संदिग्ध संदेश मिला है, तो तुरंत UdyamSetu के **Scam Shield** में जाकर उसकी जांच करें या राष्ट्रीय साइबर हेल्पलाइन **1930** पर रिपोर्ट करें।`;
      } else {
        reply = `⚠️ **CRITICAL FRAUD ADVISORY (Scam Alert):**\n\n` +
          `1. **Zero Upfront Fees**: Official Government of India schemes (PMEGP, MUDRA, JanSamarth, PM Vishwakarma) **NEVER** ask for advance processing charges or registration fees to personal UPI or private bank accounts.\n` +
          `2. **Verify Official Government Domains**: Legitimate government portals exclusively use **.gov.in** or **.nic.in** domains. Never submit documents or pay on suspicious .com, .org, or .xyz sites.\n` +
          `3. **Never Share OTPs or Passwords**: Government nodal agencies never demand OTPs, passwords, or remote desktop access over WhatsApp or phone calls.\n\n` +
          `You can paste the suspicious message or URL into the **Scam Shield** tab for instant AI risk analysis or report cyber financial fraud at **cybercrime.gov.in** (Toll-Free 1930).`;
      }

      suggestedActions.push({ label: 'Open Scam Shield Analyzer', actionTab: 'scam-shield' });
      suggestedActions.push({ label: 'Official Portal Directory', actionTab: 'support-centers' });
      break;
    }

    case 'NEAREST_SUPPORT': {
      // RULE: Use the nearest support centre functionality.
      if (isHindi) {
        reply = `📍 **नजदीकी आधिकारिक सहायता केंद्र (District Support Touchpoints):**\n\n` +
          `1. 🏢 **जिला उद्योग केंद्र (District Industries Centre - DIC)**: आपके जिले का प्रमुख नोडल कार्यालय जहाँ PMEGP, हस्तशिल्प और MSME योजनाओं के लिए मार्गदर्शन व DTFC सहायता मिलती है।\n` +
          `2. 💻 **कॉमन सर्विस सेंटर (Common Service Centre - CSC)**: Udyam रजिस्ट्रेशन, आधार बायोमेट्रिक व ऑनलाइन आवेदन जमा करने का अधिकृत जन सेवा केंद्र।\n` +
          `3. 🏦 **लीड बैंक डिस्ट्रिक्ट मैनेजर (Lead District Manager - LDM Office)**: जिले के नोडल बैंक अधिकारी जो लोन स्वीकृति और बैंक शाखा समन्वय में सहायता करते हैं।\n` +
          `4. 🏭 **MSME-DFO (विकास एवं सुविधा कार्यालय)**: भारत सरकार के क्षेत्रीय एमएसएमई कार्यालय।\n\n` +
          `अपने जिले (${profile.district || 'स्थानीय'}) के सभी सहायता केंद्रों के फोन नंबर व पते देखने के लिए "Support Centers" टैब खोलें।`;
      } else {
        reply = `📍 **Nearest Official Support Centres & Helpdesks:**\n\n` +
          `1. 🏢 **District Industries Centre (DIC)**: The primary government nodal office in your district responsible for PMEGP, state industrial subsidies, and DTFC coordination.\n` +
          `2. 💻 **Common Services Centre (CSC / Pragya Kendra)**: Local authorized digital touchpoint for free Udyam registration, JanSamarth form filing, and biometric verification.\n` +
          `3. 🏦 **Lead District Manager (LDM Office)**: District-level banking coordinator ensuring priority sector lending compliance across bank branches.\n` +
          `4. 🏭 **MSME Development & Facilitation Office (MSME-DFO)**: Central ministry regional technical support center.\n\n` +
          `Open the **Support Centers** tab to view verified addresses, nodal officer phone numbers, and interactive maps for ${profile.district || 'your district'}.`;
      }

      suggestedActions.push({ label: 'View Nearby Support Centers', actionTab: 'support-centers' });
      suggestedActions.push({ label: 'Official Portals', actionTab: 'matching' });
      break;
    }

    case 'GENERAL_SCHEME_INFORMATION': {
      // RULE: Explain the requested scheme. Do not automatically recommend unrelated schemes.
      const qLower = query.toLowerCase();
      const schemeFound = VERIFIED_SCHEMES.find(s =>
        qLower.includes(s.code.toLowerCase()) ||
        qLower.includes(s.name.toLowerCase()) ||
        (s.code === 'PMEGP' && (qLower.includes('pmegp') || qLower.includes('पीएमईजीपी'))) ||
        (s.code === 'MUDRA' && (qLower.includes('mudra') || qLower.includes('मुद्रा'))) ||
        (s.code === 'PM_VISHWAKARMA' && (qLower.includes('vishwakarma') || qLower.includes('विश्वकर्मा'))) ||
        (s.code === 'STAND_UP_INDIA' && (qLower.includes('stand up') || qLower.includes('standup')))
      ) || VERIFIED_SCHEMES[0];

      if (isHindi) {
        reply = `📋 **${schemeFound.name} (${schemeFound.code}) — मुख्य विवरण:**\n\n` +
          `• **नोडल मंत्रालय**: ${schemeFound.ministry}\n` +
          `• **उद्देश्य**: ${schemeFound.description}\n` +
          `• **अधिकतम लोन सीमा**: विनिर्माण/सेवा के लिए ₹${(schemeFound.maxLoanAmount / 100000).toFixed(0)} लाख तक\n` +
          `• **सरकारी सब्सिडी**: ग्रामीण विशेष श्रेणी को ${schemeFound.subsidyRate.specialRural}%, शहरी सामान्य को ${schemeFound.subsidyRate.generalUrban}%\n` +
          `• **कोलेटरल-फ्री (गारंटी मुक्त)**: ${schemeFound.collateralFree ? 'हाँ, CGTMSE गारंटी के तहत कोलेटरल-फ्री' : 'बैंक के नियमानुसार'}\n` +
          `• **आधिकारिक आवेदन पोर्टल**: ${schemeFound.officialPortalUrl}`;
      } else {
        reply = `📋 **${schemeFound.name} (${schemeFound.code}) — Official Information:**\n\n` +
          `• **Nodal Ministry**: ${schemeFound.ministry}\n` +
          `• **Primary Objective**: ${schemeFound.description}\n` +
          `• **Maximum Loan Limit**: Up to ₹${(schemeFound.maxLoanAmount / 100000).toFixed(0)} Lakhs\n` +
          `• **Capital Subsidy Rates**: ${schemeFound.subsidyRate.specialRural}% (Special Category/Rural) to ${schemeFound.subsidyRate.generalUrban}% (General/Urban)\n` +
          `• **Collateral Security**: ${schemeFound.collateralFree ? 'Collateral-free backed by credit guarantee' : 'As per bank norms'}\n` +
          `• **Official Application Portal**: ${schemeFound.officialPortalUrl}`;
      }

      suggestedActions.push({ label: `Check Eligibility for ${schemeFound.code}`, actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: `Calculate Subsidy for ${schemeFound.code}`, actionTab: 'financial-planner' });
      break;
    }
  }

  return {
    success: true,
    reply,
    intent,
    topicCategory: intent,
    isVerifiedGrounded: true,
    verifiedCitations,
    suggestedActions,
    extractedProfileUpdates: profileUpdates,
    calculationBreakdown: context.financials,
    missingDocumentsSummary: context.missingDocsList,
    ineligibilityReasons: context.ineligibilitySummary,
    nextStepsRoadmap: [
      'Step 1: Obtain Free Udyam MSME Registration (udyamregistration.gov.in)',
      'Step 2: Prepare Detailed Project Report (DPR) with Cash Flow',
      'Step 3: Submit Online Application on Official JanSamarth / Scheme Portal'
    ],
    needsVerificationWarning,
    language
  };
}
