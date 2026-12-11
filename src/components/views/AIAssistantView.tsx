import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  User,
  Sparkles,
  RefreshCw,
  Globe,
  ShieldCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  DollarSign,
  Compass,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Download,
  Trash2,
  Info,
  ExternalLink,
  ChevronRight,
  Briefcase,
  Mic,
  Square,
  AlertCircle
} from 'lucide-react';
import {
  EntrepreneurProfile,
  LanguageCode,
  AIChatMessage,
  AIChatTopicCategory,
  ExtractedProfileUpdate,
  SuggestedChatAction,
  AIChatResponsePayload
} from '../../types';
import { voiceSpeechService, VoiceState } from '../../services/voiceSpeechService';
import { getTranslation, SAMPLE_VOICE_QUERIES } from '../../utils/translations';
import { safeOpenExternalLink, isValidHttpsUrl } from '../../utils/externalLinks';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';

interface AIAssistantViewProps {
  profile: EntrepreneurProfile;
  setProfile?: React.Dispatch<React.SetStateAction<EntrepreneurProfile>>;
  currentLanguage: LanguageCode;
  setCurrentLanguage: (lang: LanguageCode) => void;
  setActiveTab: (tab: string) => void;
}

interface CategoryQuickAction {
  id: AIChatTopicCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  prompt: string;
  description: string;
}

const SUPPORTED_LANGUAGES_LIST: { code: LanguageCode; name: string; nativeName: string; region: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', region: 'All India' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', region: 'North / Central' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', region: 'Maharashtra' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', region: 'Gujarat' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', region: 'West Bengal' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', region: 'Tamil Nadu' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', region: 'Andhra / Telangana' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', region: 'Karnataka' }
];

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  profile,
  setProfile,
  currentLanguage,
  setCurrentLanguage,
  setActiveTab
}) => {
  const t = getTranslation(currentLanguage);
  const sampleQueries = SAMPLE_VOICE_QUERIES[currentLanguage] || SAMPLE_VOICE_QUERIES.en;

  const [activeCategory, setActiveCategory] = useState<AIChatTopicCategory>('scheme_requirements');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [appliedUpdates, setAppliedUpdates] = useState<Record<string, boolean>>({});

  // Voice Recognition States
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isMicPermissionDenied, setIsMicPermissionDenied] = useState(false);

  // Initial multilingual welcome text
  const initialGreeting = currentLanguage === 'hi'
    ? `नमस्ते **${profile.fullName || 'उद्यमी साथी'}**! मैं **योजना साथी (UdyamSetu) AI सहायक** हूँ।\n\nमैं भारत सरकार के आधिकारिक MSME व उद्योग नियमों के आधार पर आपकी सहायता करने के लिए तैयार हूँ।\n\n- 📋 **योजना की शर्तें**: PMEGP, PM विश्वकर्मा, MUDRA, Stand-Up India सरल भाषा में समझें।\n- ❌ **पात्रता कमियां**: जानें कि आपका आवेदन किन कारणों से अटक सकता है और उसे कैसे सुधारें।\n- 💰 **वित्तीय हिसाब**: अपनी सब्सिडी (15%-35%), मार्जिन मनी (5%-10%) और बैंक लोन का ब्रेकडाउन देखें।\n- 📄 **कागजात व अगला कदम**: Udyam, DPR और JanSamarth पोर्टल की पूरी जानकारी पाएं।\n\nआप नीचे दिए गए विकल्पों में से चुन सकते हैं, बोलकर प्रश्न पूछ सकते हैं, या सीधे अपना सवाल टाइप कर सकते हैं!`
    : currentLanguage === 'mr'
    ? `नमस्कार **${profile.fullName || 'उद्योजक मित्र'}**! मी **UdyamSetu AI सहाय्यक** आहे.\n\nशासकीय योजना, पात्रता तपासणी, अनुदान (Subsidy) आणि आवश्यक कागदपत्रांबद्दल तुम्हाला पूर्ण माहिती देण्यासाठी मी सज्ज आहे.\n\nतुम्ही थेट मराठीत बोलून किंवा टाईप करून प्रश्न विचारू शकता!`
    : currentLanguage === 'gu'
    ? `નમસ્તે **${profile.fullName || 'ઉદ્યોગસાહસિક'}**! હું **UdyamSetu AI સહાયક** છું.\n\nસરકારી યોજનાઓ, પાત્રતા, સબસિડી અને લોન સંબંધિત સંપૂર્ણ માર્ગદર્શન માટે હું તૈયાર છું.\n\nતમે સીધા ગુજરાતીમાં બોલીને અથવા પ્રશ્ન પૂછી શકો છો!`
    : currentLanguage === 'bn'
    ? `নমস্কার **${profile.fullName || 'উদ্যোক্তা'}**! আমি **UdyamSetu AI সহায়ক**।\n\nসরকারি প্রকল্প, যোগ্যতা যাচাই, ভর্তুকি (Subsidy) এবং প্রয়োজনীয় নথিপত্রের ব্যাপারে সাহায্য করতে আমি প্রস্তুত।\n\nআপনি বাংলায় কথা বলে বা টাইপ করে প্রশ্ন জিজ্ঞাসা করতে পারেন!`
    : currentLanguage === 'ta'
    ? `வணக்கம் **${profile.fullName || 'தொழில்முனைவோர்'}**! நான் **UdyamSetu AI உதவியாளர்**.\n\nஅரசு திட்டங்கள், தகுதி விதிகள், மானியம் மற்றும் கடன் விபரங்களை எளிதாக அறிந்துகொள்ள நான் உதவுகிறேன்.\n\nநீங்கள் தமிழில் பேசி அல்லது தட்டச்சு செய்து கேட்கலாம்!`
    : currentLanguage === 'te'
    ? `నమస్కారం **${profile.fullName || 'పారిశ్రామికవేత్త'}**! నేను **UdyamSetu AI సహాయకుడిని**.\n\nప్రభుత్వ పథకాలు, అర్హత పరిశీలన, సబ్సిడీ మరియు బ్యాంకు రుణాల వివరాలు తెలుసుకోవడానికి నేను సిద్ధంగా ఉన్నాను.\n\nమీరు తెలుగులో మాట్లాడి లేదా టైప్ చేసి ప్రశ్నించవచ్చు!`
    : `Namaste **${profile.fullName || 'Entrepreneur'}**! I am **UdyamSetu AI Sahayak (योजना साथी)**.\n\nI am grounded in official Government of India MSME guidelines to guide your enterprise (${profile.businessName || 'Micro-Enterprise'}).\n\n- 📋 **Scheme Requirements**: Understand PMEGP, PM Vishwakarma, MUDRA, and Stand-Up India in simple everyday language.\n- ❌ **Ineligibility Gaps**: Learn exactly why you might not qualify and how to fix each gap.\n- 💰 **Financial Calculator**: Clear breakdown of Project Cost, Subsidy (15%-35%), Margin Money, and 3-Year TDR Lock-In.\n- 📄 **Missing Documents & Next Steps**: Step-by-step help to obtain Udyam certificate, DPR, and JanSamarth portal submission.\n\nChoose a quick topic below or click the microphone to speak in your preferred language!`;

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: initialGreeting,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      topicCategory: 'general_qa',
      isVerifiedGrounded: true,
      suggestedActions: [
        { label: t.tabMatching, actionTab: 'matching' },
        { label: t.tabGapAnalyzer, actionTab: 'gap-analyzer' },
        { label: t.tabFinancialPlanner, actionTab: 'financial-planner' },
        { label: t.tabReadinessScore, actionTab: 'readiness-score' }
      ]
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, liveTranscript]);

  // Clean up voice listeners on unmount
  useEffect(() => {
    return () => {
      voiceSpeechService.stopListening();
      voiceSpeechService.stopSpeaking();
    };
  }, []);

  // Update welcome message if language changes and only initial message is present
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'welcome-msg') {
      setMessages([
        {
          id: 'welcome-msg',
          sender: 'assistant',
          text: initialGreeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          topicCategory: 'general_qa',
          isVerifiedGrounded: true,
          suggestedActions: [
            { label: t.tabMatching, actionTab: 'matching' },
            { label: t.tabGapAnalyzer, actionTab: 'gap-analyzer' },
            { label: t.tabFinancialPlanner, actionTab: 'financial-planner' },
            { label: t.tabReadinessScore, actionTab: 'readiness-score' }
          ]
        }
      ]);
    }
  }, [currentLanguage]);

  // Speech Recognition (Voice Input Handler)
  const handleToggleVoiceInput = async () => {
    setVoiceError(null);
    setIsMicPermissionDenied(false);

    if (voiceState === 'listening' || voiceState === 'requesting') {
      voiceSpeechService.stopListening();
      setVoiceState('idle');
      return;
    }

    const started = await voiceSpeechService.startListening(currentLanguage, {
      onStateChange: (state) => {
        setVoiceState(state);
      },
      onTranscript: (transcript, isFinal) => {
        setLiveTranscript(transcript);
        if (isFinal && transcript.trim()) {
          setInput(transcript);
          // Auto send recognized speech
          setTimeout(() => {
            handleSendMessage(transcript);
            setLiveTranscript('');
            setVoiceState('idle');
          }, 350);
        }
      },
      onError: (errMsg, isPermErr) => {
        setVoiceError(errMsg);
        if (isPermErr) setIsMicPermissionDenied(true);
        setVoiceState('error');
      },
      onEnd: () => {
        if (voiceState !== 'processing') {
          setVoiceState('idle');
        }
      }
    });

    if (!started) {
      setVoiceState('idle');
    }
  };

  // Text-To-Speech Toggle Helper
  const handleToggleSpeech = (msgId: string, text: string) => {
    if (speakingMessageId === msgId) {
      voiceSpeechService.stopSpeaking();
      setSpeakingMessageId(null);
      return;
    }

    voiceSpeechService.stopSpeaking();
    setSpeakingMessageId(msgId);

    voiceSpeechService.speak(
      text,
      currentLanguage,
      msgId,
      () => setSpeakingMessageId(msgId),
      () => setSpeakingMessageId(null),
      () => setSpeakingMessageId(null)
    );
  };

  // Copy to clipboard
  const handleCopyText = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(msgId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Apply extracted profile updates to real app state & server
  const handleApplyProfileUpdates = async (update: ExtractedProfileUpdate, msgId: string) => {
    if (!setProfile) return;

    const newProfile: EntrepreneurProfile = {
      ...profile,
      ...(update.socialCategory ? { socialCategory: update.socialCategory } : {}),
      ...(update.sector ? { sector: update.sector } : {}),
      ...(update.estimatedProjectCost ? { estimatedProjectCost: update.estimatedProjectCost } : {}),
      ...(update.district ? { district: update.district } : {}),
      ...(update.state ? { state: update.state } : {}),
      ...(update.areaType ? { locationType: update.areaType } : {}),
      ...(update.gender ? { gender: update.gender } : {})
    };

    setProfile(newProfile);
    setAppliedUpdates(prev => ({ ...prev, [msgId]: true }));

    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfile)
      });
    } catch (err) {
      console.warn('Profile sync failed:', err);
    }

    // Append confirmation message from assistant in user's language
    const confirmMsg: AIChatMessage = {
      id: String(Date.now()),
      sender: 'assistant',
      text: `✅ ${t.actionSave}\n\n` +
        `- **${t.fieldSocialCategory}**: ${newProfile.socialCategory}\n` +
        `- **${t.fieldSector}**: ${newProfile.sector}\n` +
        `- **${t.fieldProjectCost}**: ₹${((newProfile.estimatedProjectCost || 0) / 100000).toFixed(1)} Lakhs\n` +
        `- **${t.fieldState} / ${t.fieldDistrict}**: ${newProfile.district}, ${newProfile.state} (${newProfile.isRuralArea ? 'Rural' : 'Urban'})\n\n` +
        `${currentLanguage === 'hi' ? 'आपकी नई पात्रता व वित्तीय गणनाएं पुनः जांची जा चुकी हैं।' : 'Your scheme matching and financial rules have been refreshed.'}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      topicCategory: 'profile_update',
      isVerifiedGrounded: true,
      suggestedActions: [
        { label: t.tabMatching, actionTab: 'matching' },
        { label: t.tabFinancialPlanner, actionTab: 'financial-planner' }
      ]
    };

    setMessages(prev => [...prev, confirmMsg]);
  };

  // Send message handler
  const handleSendMessage = async (textToSend?: string, categoryOverride?: AIChatTopicCategory) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: AIChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      topicCategory: categoryOverride || activeCategory,
      language: currentLanguage
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const historyPayload = messages.slice(-8).map(m => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        text: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          message: query,
          profile,
          language: currentLanguage,
          conversationHistory: historyPayload,
          topicContext: categoryOverride || activeCategory
        })
      });

      const ct = res.headers.get('content-type') || '';
      let data: AIChatResponsePayload | null = null;
      if (res.ok && ct.includes('application/json')) {
        data = await res.json().catch(() => null);
      }

      if (!data) {
        throw new Error('API response unavailable or non-JSON');
      }

      const assistantMsg: AIChatMessage = {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: data.reply || (currentLanguage === 'hi'
          ? 'माफ़ कीजिये, मैं अभी उत्तर तैयार नहीं कर सका। कृपया कुछ समय बाद प्रयास करें।'
          : 'I am analyzing verified scheme rules. Please try again or check the official portal.'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        topicCategory: data.topicCategory || activeCategory,
        isVerifiedGrounded: data.isVerifiedGrounded ?? true,
        verifiedCitations: data.verifiedCitations || [],
        suggestedActions: data.suggestedActions || [],
        extractedProfileUpdates: data.extractedProfileUpdates,
        calculationBreakdown: data.calculationBreakdown,
        missingDocumentsSummary: data.missingDocumentsSummary,
        ineligibilityReasons: data.ineligibilityReasons,
        nextStepsRoadmap: data.nextStepsRoadmap,
        needsVerificationWarning: data.needsVerificationWarning,
        language: currentLanguage
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.warn('Chat request using offline fallback:', err);
      const fallbackMsg: AIChatMessage = {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: currentLanguage === 'hi'
          ? `सरकारी नियमों के अनुसार, PMEGP योजना में ग्रामीण व विशेष श्रेणी (SC/ST/महिला/दिव्यांग) उद्यमियों को 35% कैपिटल सब्सिडी और 5% मार्जिन मनी का लाभ मिलता है।\n\nआप 'योजना पात्रता' टैब में जाकर अपनी विस्तृत स्थिति जांच सकते हैं।`
          : `Under verified government guidelines, special category entrepreneurs in rural areas are entitled to 35% capital subsidy and only 5% own margin money requirement under PMEGP.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        topicCategory: activeCategory,
        isVerifiedGrounded: true,
        suggestedActions: [
          { label: t.tabMatching, actionTab: 'matching' },
          { label: t.tabFinancialPlanner, actionTab: 'financial-planner' }
        ]
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    voiceSpeechService.stopSpeaking();
    setSpeakingMessageId(null);
    setMessages([
      {
        id: 'reset-msg',
        sender: 'assistant',
        text: initialGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        topicCategory: 'general_qa',
        isVerifiedGrounded: true,
        suggestedActions: [
          { label: t.tabMatching, actionTab: 'matching' },
          { label: t.tabGapAnalyzer, actionTab: 'gap-analyzer' },
          { label: t.tabFinancialPlanner, actionTab: 'financial-planner' }
        ]
      }
    ]);
  };

  const handleExportTranscript = () => {
    const transcript = messages.map(m => `[${m.timestamp}] ${m.sender.toUpperCase()}:\n${m.text}\n`).join('\n---\n\n');
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `UdyamSetu_Chat_${currentLanguage}_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const categoryActions: CategoryQuickAction[] = [
    {
      id: 'scheme_requirements',
      label: currentLanguage === 'hi' ? 'योजना आवश्यकताएँ' : currentLanguage === 'mr' ? 'योजना नियम' : currentLanguage === 'gu' ? 'યોજના શરતો' : currentLanguage === 'bn' ? 'প্রকল্পের শর্তাবলী' : currentLanguage === 'ta' ? 'திட்ட விதிகள்' : currentLanguage === 'te' ? 'పథకం నిబంధనలు' : 'Scheme Requirements',
      icon: Building2,
      prompt: currentLanguage === 'hi'
        ? 'PMEGP, PM विश्वकर्मा और मुद्रा योजना की मुख्य शर्तें व पात्रता सरल भाषा में समझाएं।'
        : 'Explain PMEGP, PM Vishwakarma, and MUDRA scheme requirements in simple everyday language.',
      description: 'Eligibility, age, education, and sector rules'
    },
    {
      id: 'ineligibility_reasons',
      label: currentLanguage === 'hi' ? 'पात्रता व कमियाँ' : currentLanguage === 'mr' ? 'पात्रता त्रुटी' : currentLanguage === 'gu' ? 'પાત્રતા ખામીઓ' : currentLanguage === 'bn' ? 'যোগ্যতার ঘাটতি' : currentLanguage === 'ta' ? 'தகுதி குறைபாடுகள்' : currentLanguage === 'te' ? 'అర్హత లోపాలు' : 'Why Ineligible?',
      icon: AlertTriangle,
      prompt: currentLanguage === 'hi'
        ? 'मेरे वर्तमान प्रोफाइल में क्या कमियां हैं और मैं योजनाओं के लिए पात्र कैसे बनूँ?'
        : 'Why am I currently not eligible for some schemes? Explain my specific gaps and how to resolve them.',
      description: 'Diagnostic of failing criteria with action steps'
    },
    {
      id: 'financial_calculator_help',
      label: currentLanguage === 'hi' ? 'सब्सिडी व मार्जिन मनी' : currentLanguage === 'mr' ? 'सब्सिडी व भांडवल' : currentLanguage === 'gu' ? 'સબસિડી અને લોન' : currentLanguage === 'bn' ? 'ভর্তুকি ও ঋণ' : currentLanguage === 'ta' ? 'மானியக் கணக்கீடு' : currentLanguage === 'te' ? 'సబ్సిడీ & రుణం' : 'Financial Breakdown',
      icon: DollarSign,
      prompt: currentLanguage === 'hi'
        ? 'मेरे प्रोजेक्ट के लिए वित्तीय हिसाब समझाएं: मेरा अंशदान, सरकारी सब्सिडी, बैंक लोन और 3 साल की TDR शर्त।'
        : 'Explain my financial calculator results: project cost, my own margin money, capital subsidy, bank loan, and 3-year TDR lock-in.',
      description: 'Margin money, subsidy %, bank loan & lock-in'
    },
    {
      id: 'missing_documents',
      label: currentLanguage === 'hi' ? 'दस्तावेज़ चेकलिस्ट' : currentLanguage === 'mr' ? 'कागदपत्रे यादी' : currentLanguage === 'gu' ? 'દસ્તાવેજ ચેકલિસ્ટ' : currentLanguage === 'bn' ? 'নথিপত্র তালিকা' : currentLanguage === 'ta' ? 'ஆவண சரிபார்ப்பு' : currentLanguage === 'te' ? 'పత్రాల జాబితా' : 'Missing Documents',
      icon: FileText,
      prompt: currentLanguage === 'hi'
        ? 'मेरे आवेदन के लिए कौन से ज़रूरी कागज़ात बाकी हैं और उन्हें कहाँ से बनवाएं?'
        : 'What documents are missing from my profile and what is the exact step-by-step procedure to get them?',
      description: 'Checklist of certificates needed with portal links'
    },
    {
      id: 'next_step_guidance',
      label: currentLanguage === 'hi' ? 'अगला कदम (Roadmap)' : currentLanguage === 'mr' ? 'पुढील पाऊल' : currentLanguage === 'gu' ? 'આગલું પગલું' : currentLanguage === 'bn' ? 'পরবর্তী পদক্ষেপ' : currentLanguage === 'ta' ? 'அடுத்த படி' : currentLanguage === 'te' ? 'తదుపరి చర్య' : 'Next Step Roadmap',
      icon: Compass,
      prompt: currentLanguage === 'hi'
        ? 'इस हफ्ते लोन और सब्सिडी पाने के लिए मेरा पहला और सबसे ज़रूरी कदम क्या होना चाहिए?'
        : 'What is my exact prioritized next step this week to get my business loan and subsidy sanctioned?',
      description: 'Clear, sequential 3-step action roadmap'
    },
    {
      id: 'profile_update',
      label: currentLanguage === 'hi' ? 'बोलकर प्रोफाइल बदलें' : currentLanguage === 'mr' ? 'बोलून माहिती बदला' : currentLanguage === 'gu' ? 'બોલીને વિગત બદલો' : currentLanguage === 'bn' ? 'ভয়েস দিয়ে প্রোফাইল' : currentLanguage === 'ta' ? 'குரல் மூலம் சுயவிவரம்' : currentLanguage === 'te' ? 'వాయిస్ ద్వారా ప్రొఫైల్' : 'Voice Profile Update',
      icon: Briefcase,
      prompt: currentLanguage === 'hi'
        ? `मैं ${profile.district}, ${profile.state} में ₹${((profile.estimatedProjectCost || 1000000) / 100000).toFixed(1)} लाख के बजट से ${profile.sector} व्यवसाय शुरू करना चाहता/चाहती हूँ।`
        : `I am planning to start a ${profile.sector} business with an estimated cost of ₹${((profile.estimatedProjectCost || 1000000) / 100000).toFixed(1)} Lakhs in ${profile.district}, ${profile.state}. Help me update my profile.`,
      description: 'Speak or type your project cost, sector & district'
    }
  ];

  const handleTopicClick = (cat: CategoryQuickAction) => {
    setActiveCategory(cat.id);

    if (cat.id === 'scheme_requirements') {
      if (setActiveTab) {
        setActiveTab('business-req');
      }
      return;
    }

    if (cat.id === 'ineligibility_reasons') {
      if (setActiveTab) {
        setActiveTab('gap-analyzer');
      }
      return;
    }

    if (cat.id === 'financial_calculator_help') {
      if (setActiveTab) {
        setActiveTab('financial-planner');
      }
      return;
    }

    if (cat.id === 'missing_documents') {
      if (setActiveTab) {
        setActiveTab('readiness-score');
      }
      return;
    }

    if (cat.id === 'next_step_guidance') {
      if (setActiveTab) {
        setActiveTab('action-roadmap');
      }
      return;
    }

    if (cat.id === 'profile_update') {
      handleToggleVoiceInput();
      return;
    }
  };

  return (
    <div className="space-y-6 pb-12" id="ai-assistant-container">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="ai-assistant"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* 1. Header & Multi-lingual Controls */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-5 sm:p-6 shadow-xs" id="ai-assistant-header">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#2D5A27]/10 text-[#2D5A27] flex items-center justify-center border border-[#2D5A27]/20 shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-[#2D332A] font-serif">
                  {t.voiceAssistantTitle}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E8F5E9] text-[#2D5A27] border border-[#2D5A27]/20">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t.voiceGroundedBadge}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF8E7] text-[#B8860B] border border-[#D4AF37]/30">
                  <Mic className="w-3 h-3" />
                  Voice Enabled
                </span>
              </div>
              <p className="text-xs text-[#5A6255] mt-1 max-w-2xl">
                {t.voiceAssistantSubtitle}
              </p>
            </div>
          </div>

          {/* Language Selector & Controls */}
          <div className="flex items-center flex-wrap gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#FAF9F5] border border-[#E0DED7] rounded-lg px-2.5 py-1.5 shadow-2xs">
              <Globe className="w-4 h-4 text-[#2D5A27]" />
              <label htmlFor="ai-language-select" className="sr-only">
                Language
              </label>
              <select
                id="ai-language-select"
                value={currentLanguage}
                onChange={(e) => setCurrentLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-xs font-bold text-[#2D332A] focus:outline-hidden cursor-pointer"
              >
                {SUPPORTED_LANGUAGES_LIST.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleExportTranscript}
              id="export-chat-btn"
              title={t.actionExport}
              className="p-2 text-[#5A6255] hover:text-[#2D5A27] hover:bg-[#FAF9F5] rounded-lg border border-[#E0DED7] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={handleClearChat}
              id="clear-chat-btn"
              title={t.actionReset}
              className="p-2 text-[#5A6255] hover:text-[#C84B31] hover:bg-[#FAF9F5] rounded-lg border border-[#E0DED7] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Voice Microphone Prompt Banner */}
        <div className="mt-4 p-3.5 bg-[#F8FAF6] rounded-xl border border-[#2D5A27]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#2D332A]">
                {t.voiceMicTooltip}
              </p>
              <p className="text-[11px] text-[#5A6255]">
                {t.voiceStateIdle}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleVoiceInput}
            id="banner-mic-btn"
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer ${
              voiceState === 'listening'
                ? 'bg-[#C84B31] text-white animate-pulse'
                : 'bg-[#2D5A27] hover:bg-[#23471F] text-white'
            }`}
          >
            {voiceState === 'listening' ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{t.actionStopAudio}</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>{t.actionReadAloud} / Speak</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Interactive Topic Pillars */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5" id="ai-topic-pillars">
        {categoryActions.map((cat) => {
          const IconComponent = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`topic-btn-${cat.id}`}
              type="button"
              onClick={() => handleTopicClick(cat)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer w-full ${
                isActive
                  ? 'bg-[#2D5A27] text-white border-[#2D5A27] shadow-xs'
                  : 'bg-white text-[#2D332A] border-[#E0DED7] hover:border-[#2D5A27]/40 hover:bg-[#FAF9F5]'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#2D5A27]/10 text-[#2D5A27]'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#8C827A]'}`} />
              </div>
              <div>
                <p className="text-xs font-bold leading-tight line-clamp-1">{cat.label}</p>
                <p
                  className={`text-[10px] mt-0.5 line-clamp-1 ${
                    isActive ? 'text-white/80' : 'text-[#5A6255]'
                  }`}
                >
                  {cat.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Live Voice Recording Active Overlay (When Listening) */}
      {(voiceState === 'listening' || voiceState === 'requesting' || voiceState === 'processing') && (
        <div
          id="voice-listening-card"
          className="bg-[#2D332A] text-white rounded-xl p-4 sm:p-5 border border-[#2D5A27] shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn"
        >
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-10 w-10 rounded-full bg-[#D4AF37] opacity-75"></span>
              <div className="relative w-10 h-10 rounded-full bg-[#2D5A27] text-white flex items-center justify-center border-2 border-[#D4AF37]">
                <Mic className="w-5 h-5 animate-pulse text-[#D4AF37]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  {voiceState === 'requesting'
                    ? 'Requesting Microphone Access...'
                    : voiceState === 'processing'
                    ? t.voiceStateProcessing
                    : t.voiceStateListening}
                </span>
                <span className="inline-block w-2 h-2 rounded-full bg-[#4CAF50] animate-ping" />
              </div>
              <p className="text-sm font-medium text-[#FAF9F5] mt-0.5 italic">
                {liveTranscript ? `"${liveTranscript}"` : t.voiceStateListening}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                if (liveTranscript.trim()) {
                  setInput(liveTranscript);
                  handleSendMessage(liveTranscript);
                }
                voiceSpeechService.stopListening();
                setVoiceState('idle');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#2D5A27] hover:bg-[#3D7A37] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {t.voiceAskBtn}
            </button>
            <button
              onClick={() => {
                voiceSpeechService.stopListening();
                setVoiceState('idle');
                setLiveTranscript('');
              }}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              {t.actionReset}
            </button>
          </div>
        </div>
      )}

      {/* Voice Error Notice */}
      {voiceError && (
        <div className="bg-[#FFF5F5] border border-[#C84B31]/30 rounded-xl p-3.5 flex items-start gap-3 text-xs text-[#C84B31]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">{t.voiceStateError}</p>
            <p className="mt-0.5">{voiceError}</p>
            {isMicPermissionDenied && (
              <p className="mt-1 text-[11px] text-[#5A6255]">
                {t.voicePermissionDenied}
              </p>
            )}
          </div>
          <button
            onClick={() => setVoiceError(null)}
            className="text-[#C84B31] font-bold text-xs hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4. Chat Messages Scrollable Box */}
      <div
        id="ai-chat-messages-box"
        className="bg-white rounded-xl border border-[#E0DED7] p-4 sm:p-6 min-h-[460px] max-h-[640px] overflow-y-auto space-y-5 shadow-xs"
      >
        {messages.map((msg) => {
          const isAssistant = msg.sender === 'assistant';
          const isSpeaking = speakingMessageId === msg.id;
          const isCopied = copiedMessageId === msg.id;

          return (
            <div
              key={msg.id}
              id={`chat-msg-${msg.id}`}
              className={`flex gap-3 ${isAssistant ? 'items-start' : 'items-start justify-end'}`}
            >
              {/* Assistant Avatar */}
              {isAssistant && (
                <div className="w-8 h-8 rounded-full bg-[#2D5A27]/10 text-[#2D5A27] flex items-center justify-center shrink-0 mt-1 border border-[#2D5A27]/20">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              {/* Message Content Bubble */}
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${
                  isAssistant
                    ? 'bg-[#FAF9F5] border border-[#E0DED7] text-[#2D332A]'
                    : 'bg-[#2D5A27] text-white rounded-tr-xs'
                }`}
              >
                {/* Assistant Grounding Badge */}
                {isAssistant && (
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E0DED7] text-xs">
                    <span className="font-bold text-[#2D5A27] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {t.voiceGroundedBadge}
                    </span>
                    <span className="text-[11px] text-[#5A6255]">{msg.timestamp}</span>
                  </div>
                )}

                {/* Main Message Body with clean paragraph rendering */}
                <div className="space-y-2.5 whitespace-pre-wrap leading-relaxed text-[13.5px]">
                  {msg.text}
                </div>

                {/* Profile Update Extracted Banner */}
                {isAssistant && msg.extractedProfileUpdates && (
                  <div className="mt-4 p-3.5 bg-[#FFF8E7] rounded-xl border border-[#D4AF37]/40 text-xs text-[#2D332A] space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#B8860B]">
                      <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                      <span>{t.fieldBusinessName} & Profile Extracted</span>
                    </div>
                    <p className="text-[#5A6255] text-xs">
                      {msg.extractedProfileUpdates.summary}
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => handleApplyProfileUpdates(msg.extractedProfileUpdates!, msg.id)}
                        disabled={appliedUpdates[msg.id]}
                        id={`apply-profile-btn-${msg.id}`}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                          appliedUpdates[msg.id]
                            ? 'bg-[#E8F5E9] text-[#2D5A27] border border-[#2D5A27]/30 cursor-default'
                            : 'bg-[#2D5A27] hover:bg-[#23471F] text-white shadow-2xs'
                        }`}
                      >
                        {appliedUpdates[msg.id] ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Applied to Profile
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            {t.actionSave}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Financial Calculation Breakdown Card */}
                {isAssistant && msg.calculationBreakdown && (
                  <div className="mt-4 p-3.5 bg-white rounded-xl border border-[#E0DED7] shadow-xs space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#2D332A]">
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-[#2D5A27]" />
                        {t.tabFinancialPlanner}
                      </span>
                      <span className="text-[#2D5A27]">
                        PMEGP / MUDRA Model
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
                      <div className="bg-[#FAF9F5] p-2 rounded-lg border border-[#E0DED7]">
                        <p className="text-[10px] text-[#5A6255]">{t.maxProjectCost}</p>
                        <p className="font-bold text-[#2D332A]">
                          ₹{(msg.calculationBreakdown.projectCost / 100000).toFixed(1)} Lakhs
                        </p>
                      </div>
                      <div className="bg-[#FAF9F5] p-2 rounded-lg border border-[#E0DED7]">
                        <p className="text-[10px] text-[#5A6255]">{t.ownContribution}</p>
                        <p className="font-bold text-[#2D332A]">
                          ₹{(msg.calculationBreakdown.ownContribution / 100000).toFixed(1)} Lakhs
                        </p>
                      </div>
                      <div className="bg-[#E8F5E9] p-2 rounded-lg border border-[#2D5A27]/30">
                        <p className="text-[10px] text-[#2D5A27] font-semibold">{t.capitalSubsidy}</p>
                        <p className="font-bold text-[#2D5A27]">
                          ₹{(msg.calculationBreakdown.subsidyAmount / 100000).toFixed(1)} Lakhs
                        </p>
                      </div>
                      <div className="bg-[#FAF9F5] p-2 rounded-lg border border-[#E0DED7]">
                        <p className="text-[10px] text-[#5A6255]">TDR Lock-in</p>
                        <p className="font-bold text-[#2D332A]">
                          {msg.calculationBreakdown.lockInPeriodYears} Years
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Verified Government Citations */}
                {isAssistant && msg.verifiedCitations && msg.verifiedCitations.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-[#E0DED7] space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#5A6255] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A27]" />
                      Official Scheme Registry Citations:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.verifiedCitations.map((cit, ci) => (
                        isValidHttpsUrl(cit.officialPortalUrl) ? (
                          <a
                            key={ci}
                            id={`ai-citation-link-${ci}`}
                            href={cit.officialPortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => safeOpenExternalLink(cit.officialPortalUrl, cit.schemeName, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-white border border-[#E0DED7] text-[#2D5A27] hover:bg-[#FAF9F5] hover:border-[#2D5A27]/40 transition-colors cursor-pointer"
                            title={`Open Official Portal: ${cit.officialPortalUrl}`}
                          >
                            <span className="font-semibold">{cit.schemeName}</span>
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        ) : (
                          <span
                            key={ci}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-[#FAF9F5] border border-[#E0DED7] text-[#8C827A] italic"
                          >
                            <span>{cit.schemeName}</span>
                          </span>
                        )
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Action Deep-Links */}
                {isAssistant && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-3 pt-2.5 flex flex-wrap gap-2">
                    {msg.suggestedActions.map((action, ai) => (
                      <button
                        key={ai}
                        onClick={() => {
                          if (action.actionTab) {
                            setActiveTab(action.actionTab);
                          } else if (action.actionType === 'apply_profile_update' && action.payload) {
                            handleApplyProfileUpdates(action.payload, msg.id);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-[#2D5A27] text-[#2D5A27] hover:text-white border border-[#2D5A27]/30 transition-all shadow-2xs cursor-pointer"
                      >
                        <span>{action.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Bottom Action Row (Audio Listen, Copy, Timestamp) */}
                {isAssistant && (
                  <div className="mt-3 pt-2 flex items-center justify-between text-xs text-[#8C827A] border-t border-[#E0DED7]/60">
                    <div className="flex items-center gap-2">
                      {/* Audio Read Aloud */}
                      <button
                        onClick={() => handleToggleSpeech(msg.id, msg.text)}
                        className={`p-1.5 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer ${
                          isSpeaking ? 'bg-[#C84B31]/10 text-[#C84B31]' : 'hover:text-[#2D5A27] hover:bg-white'
                        }`}
                        title={isSpeaking ? t.actionStopAudio : t.actionReadAloud}
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 text-[#C84B31]" />
                            <span className="text-[10px] text-[#C84B31] font-bold">{t.actionStopAudio}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-medium">{t.actionReadAloud}</span>
                          </>
                        )}
                      </button>

                      {/* Copy to Clipboard */}
                      <button
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        className="p-1.5 hover:text-[#2D5A27] hover:bg-white rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer"
                        title="Copy Answer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2D5A27]" />
                            <span className="text-[10px] text-[#2D5A27]">{t.actionCopied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">{t.actionCopy}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <span className="text-[10px] text-[#5A6255]">
                      UdyamSetu Grounded
                    </span>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {!isAssistant && (
                <div className="w-8 h-8 rounded-full bg-[#2D5A27] text-white flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex gap-3 items-center">
            <div className="w-8 h-8 rounded-full bg-[#2D5A27]/10 text-[#2D5A27] flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-[#FAF9F5] border border-[#E0DED7] rounded-2xl px-4 py-3 text-xs text-[#5A6255] flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2D5A27]" />
              <span>{t.voiceStateProcessing}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 5. Sample Voice Queries in Selected Language */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#5A6255] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>{t.voiceTrySamplePrompts}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {sampleQueries.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p.text)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg bg-white border border-[#E0DED7] text-[#2D332A] hover:border-[#2D5A27] hover:bg-[#FAF9F5] transition-colors text-left cursor-pointer"
            >
              {p.label || p.text}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Message Input Box with Microphone Voice Button */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-3 sm:p-4 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2 items-center"
        >
          <input
            id="ai-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.voiceInputPlaceholder}
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm bg-[#FAF9F5] border border-[#E0DED7] rounded-lg focus:outline-hidden focus:border-[#2D5A27] text-[#2D332A]"
          />

          {/* Voice Input Trigger Button */}
          <button
            type="button"
            id="mic-input-btn"
            onClick={handleToggleVoiceInput}
            title={voiceState === 'listening' ? t.actionStopAudio : t.voiceMicTooltip}
            className={`p-2.5 rounded-lg border transition-all flex items-center justify-center shrink-0 cursor-pointer ${
              voiceState === 'listening'
                ? 'bg-[#C84B31] text-white border-[#C84B31] animate-pulse shadow-xs'
                : 'bg-white hover:bg-[#FAF9F5] text-[#2D5A27] border-[#2D5A27]/30 hover:border-[#2D5A27]'
            }`}
          >
            {voiceState === 'listening' ? (
              <Square className="w-4 h-4 fill-current" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            id="send-message-btn"
            disabled={!input.trim() || loading}
            className="px-4 py-2.5 bg-[#2D5A27] hover:bg-[#23471F] disabled:opacity-40 disabled:hover:bg-[#2D5A27] text-white rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer shrink-0"
          >
            <span>{t.voiceAskBtn}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-2.5 flex flex-wrap items-center justify-between text-[11px] text-[#5A6255] gap-2">
          <span className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-[#2D5A27]" />
            {t.voiceDisclaimer}
          </span>
          <span className="font-medium text-[#2D5A27]">
            {t.voiceFreeBadge}
          </span>
        </div>
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="ai-assistant"
        setActiveTab={setActiveTab}
        nextStepOverride="home"
        prevStepOverride="support-centers"
      />
    </div>
  );
};
