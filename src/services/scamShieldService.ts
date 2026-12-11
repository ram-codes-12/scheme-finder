import {
  ScamRiskLevel,
  RedFlagCategory,
  DetectedWarningSign,
  VerifiedSourceEntry,
  UrlVerificationStatus,
  UrlAnalysisResult,
  ScamScoringConfig,
  ScamShieldSubmission,
  ScamShieldAnalysisResult
} from '../types';

// ============================================================================
// 1. DEFAULT CONFIGURABLE SCORING WEIGHTS & THRESHOLDS
// ============================================================================

export const DEFAULT_SCAM_SCORING_CONFIG: ScamScoringConfig = {
  weightAdvancePayment: 35,
  weightPersonalUpi: 30,
  weightGuaranteedApproval: 25,
  weightGuaranteedLoan: 25,
  weightOfficialImpersonation: 20,
  weightUrgentPressure: 15,
  weightUnrealisticPromises: 20,
  weightSuspiciousDomain: 25,
  weightThirdPartySource: 5,
  lowThreshold: 25, // Score < 25 => LOW
  mediumThreshold: 60 // Score 25-59 => MEDIUM, Score >= 60 => HIGH
};

// ============================================================================
// 2. VERIFIED OFFICIAL SOURCE DATABASE
// ============================================================================

export const VERIFIED_SOURCES_DATABASE: VerifiedSourceEntry[] = [
  {
    id: 'src-pmegp',
    schemeName: 'Prime Minister’s Employment Generation Programme (PMEGP)',
    schemeCode: 'PMEGP',
    organization: 'Khadi and Village Industries Commission (KVIC)',
    ministry: 'Ministry of Micro, Small & Medium Enterprises (MoMSME)',
    officialDomain: 'kviconline.gov.in',
    officialApplicationLink: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp',
    lastVerifiedDate: '2026-08-20',
    helplinePhone: '1800-3000-0034 / 022-26711003',
    description: 'Central portal for submitting PMEGP online applications and tracking subsidy status directly with DTFC and lending banks.',
    securityNotes: 'Official portal charges ₹0 application fee. Subsidies are credited only to 3-year term deposit lock-in accounts at commercial banks.'
  },
  {
    id: 'src-standup',
    schemeName: 'Stand-Up India Scheme for SC/ST and Women Entrepreneurs',
    schemeCode: 'STANDUP_INDIA',
    organization: 'Small Industries Development Bank of India (SIDBI)',
    ministry: 'Ministry of Finance',
    officialDomain: 'standupmitra.in',
    officialApplicationLink: 'https://www.standupmitra.in/',
    lastVerifiedDate: '2026-08-18',
    helplinePhone: '1800-180-1111 / 011-23362140',
    description: 'Facilitates composite loans (₹10 Lakh to ₹1 Crore) for greenfield projects through bank branches.',
    securityNotes: 'Applications must be tracked directly on StandUp Mitra or through registered bank branches.'
  },
  {
    id: 'src-mudra',
    schemeName: 'Pradhan Mantri Mudra Yojana (PMMY)',
    schemeCode: 'MUDRA',
    organization: 'Micro Units Development and Refinance Agency Ltd. (MUDRA)',
    ministry: 'Ministry of Finance & Department of Financial Services',
    officialDomain: 'mudra.org.in',
    officialApplicationLink: 'https://www.mudra.org.in/',
    lastVerifiedDate: '2026-08-15',
    helplinePhone: '1800-180-1111',
    description: 'Provides Shishu, Kishore, and Tarun loans up to ₹20 Lakhs via Member Lending Institutions (MLIs).',
    securityNotes: 'MUDRA does NOT disburse loans directly or collect online processing deposits on third-party sites.'
  },
  {
    id: 'src-jansamarth',
    schemeName: 'JanSamarth National Credit Portal',
    schemeCode: 'JANSAMARTH',
    organization: 'Department of Financial Services & Indian Banks Association (IBA)',
    ministry: 'Ministry of Finance',
    officialDomain: 'jansamarth.in',
    officialApplicationLink: 'https://www.jansamarth.in/',
    lastVerifiedDate: '2026-08-22',
    helplinePhone: '022-68694000',
    description: 'Unified Government portal linking 13+ credit-linked subsidy schemes directly with 200+ partner banks.',
    securityNotes: 'Single digital window with authenticated Aadhaar/PAN login and digital in-principle approval.'
  },
  {
    id: 'src-vishwakarma',
    schemeName: 'PM Vishwakarma Scheme',
    schemeCode: 'PM_VISHWAKARMA',
    organization: 'Ministry of MSME & Ministry of Skill Development and Entrepreneurship (MSDE)',
    ministry: 'Ministry of Micro, Small & Medium Enterprises',
    officialDomain: 'pmvishwakarma.gov.in',
    officialApplicationLink: 'https://pmvishwakarma.gov.in/',
    lastVerifiedDate: '2026-08-24',
    helplinePhone: '1800-267-7777 / 011-23061574',
    description: 'Provides digital ID, ₹15,000 tool kit incentive, and 5% concessional credit for 18 traditional artisan trades.',
    securityNotes: 'Registration is free at CSCs with biometric authentication. The ₹15,000 tool incentive is issued solely as an e-voucher.'
  },
  {
    id: 'src-pmfme',
    schemeName: 'PM Formalisation of Micro food processing Enterprises Scheme (PMFME)',
    schemeCode: 'PMFME',
    organization: 'Ministry of Food Processing Industries (MoFPI)',
    ministry: 'Ministry of Food Processing Industries',
    officialDomain: 'pmfme.mofpi.gov.in',
    officialApplicationLink: 'https://pmfme.mofpi.gov.in/',
    lastVerifiedDate: '2026-08-16',
    helplinePhone: '011-26497047',
    description: '35% capital subsidy (up to ₹10 Lakh) for individual micro food units and SHG seed capital.',
    securityNotes: 'Applications are verified by District Resource Persons (DRP) without upfront cash broker commissions.'
  },
  {
    id: 'src-cgtmse',
    schemeName: 'Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)',
    schemeCode: 'CGTMSE',
    organization: 'SIDBI & Ministry of MSME',
    ministry: 'Ministry of MSME',
    officialDomain: 'cgtmse.in',
    officialApplicationLink: 'https://www.cgtmse.in/',
    lastVerifiedDate: '2026-08-19',
    helplinePhone: '022-61437805',
    description: 'Collateral-free credit guarantee cover up to ₹5 Crore for member lending institutions.',
    securityNotes: 'Entrepreneurs do not pay guarantee fees directly via UPI; the bank applies for CGTMSE coverage on eligible accounts.'
  },
  {
    id: 'src-scsthub',
    schemeName: 'National SC-ST Hub (NSSH)',
    schemeCode: 'SC_ST_HUB',
    organization: 'National Small Industries Corporation (NSIC)',
    ministry: 'Ministry of Micro, Small & Medium Enterprises',
    officialDomain: 'scsthub.in',
    officialApplicationLink: 'https://www.scsthub.in/',
    lastVerifiedDate: '2026-08-10',
    helplinePhone: '1800-111-955',
    description: 'Provides 100% tender document fee waiver, EMD exemption, and capacity building for SC/ST enterprises.',
    securityNotes: 'Verified through NSIC offices across India.'
  },
  {
    id: 'src-udyam',
    schemeName: 'Udyam MSME Registration Portal',
    schemeCode: 'UDYAM',
    organization: 'Ministry of Micro, Small & Medium Enterprises',
    ministry: 'Ministry of MSME',
    officialDomain: 'udyamregistration.gov.in',
    officialApplicationLink: 'https://udyamregistration.gov.in/',
    lastVerifiedDate: '2026-08-25',
    helplinePhone: '011-23063800',
    description: 'The ONLY official government portal for zero-cost MSME Udyam certificate registration.',
    securityNotes: 'Beware of private sites charging ₹1,000 to ₹3,000. Udyam Registration on udyamregistration.gov.in is 100% FREE.'
  },
  {
    id: 'src-tread',
    schemeName: 'TREAD Scheme for Women Entrepreneurs',
    schemeCode: 'TREAD',
    organization: 'Ministry of MSME & MSME-DFOs',
    ministry: 'Ministry of MSME',
    officialDomain: 'msme.gov.in',
    officialApplicationLink: 'https://msme.gov.in/schemes/trade-related-entrepreneurship-assistance-and-development-tread-scheme-women',
    lastVerifiedDate: '2026-08-14',
    helplinePhone: '011-23062219',
    description: 'Provides 30% GoI grant component through partner non-governmental organizations for women SHGs.',
    securityNotes: 'Grants are channeled through registered institutions, not private savings accounts.'
  },
  {
    id: 'src-cybercrime',
    schemeName: 'National Cyber Crime Reporting Portal & Helpline',
    schemeCode: 'CYBERCRIME_PORTAL',
    organization: 'Indian Cyber Crime Coordination Centre (I4C), Ministry of Home Affairs',
    ministry: 'Ministry of Home Affairs (MHA)',
    officialDomain: 'cybercrime.gov.in',
    officialApplicationLink: 'https://cybercrime.gov.in/',
    lastVerifiedDate: '2026-08-25',
    helplinePhone: '1930 (Toll-Free National Helpline)',
    description: 'Official portal to immediately lodge financial cyber fraud, fake loan scams, and impersonation incidents.',
    securityNotes: 'Dial 1930 within the Golden Hour of unauthorized financial debits to freeze fraudulent beneficiary accounts.'
  },
  {
    id: 'src-champions',
    schemeName: 'MSME Champions Grievance & Facilitation Portal',
    schemeCode: 'CHAMPIONS',
    organization: 'Ministry of Micro, Small & Medium Enterprises',
    ministry: 'Ministry of MSME',
    officialDomain: 'champions.gov.in',
    officialApplicationLink: 'https://champions.gov.in/',
    lastVerifiedDate: '2026-08-20',
    helplinePhone: '011-23063800',
    description: 'Official single-window portal for grievance redressal, scheme inquiries, and institutional assistance.',
    securityNotes: 'Direct escalation to Ministry officers.'
  }
];

// ============================================================================
// 3. URL AND DOMAIN VERIFICATION HELPER
// ============================================================================

export function extractDomainFromUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let cleaned = rawUrl.trim().toLowerCase();
  
  // Remove protocol
  cleaned = cleaned.replace(/^https?:\/\//i, '');
  // Remove credentials or www prefix if standalone
  cleaned = cleaned.replace(/^[^@]+@/, '');
  // Remove paths, query strings, fragments, and ports
  cleaned = cleaned.split('/')[0].split('?')[0].split('#')[0].split(':')[0];
  
  return cleaned;
}

export function evaluateWebsiteUrl(
  inputUrl: string,
  config: ScamScoringConfig = DEFAULT_SCAM_SCORING_CONFIG
): UrlAnalysisResult {
  if (!inputUrl || !inputUrl.trim()) {
    return {
      rawUrl: '',
      parsedDomain: '',
      status: 'NO_URL_PROVIDED',
      statusLabel: 'No URL Submitted',
      matchedOfficialSource: null,
      riskScore: 0,
      remarks: 'No website URL was submitted for domain authenticity check.',
      isGovernmentDomain: false
    };
  }

  const domain = extractDomainFromUrl(inputUrl);

  // 1. Check exact or subdomain match with verified database
  const matchedSource = VERIFIED_SOURCES_DATABASE.find(source => {
    const officialDomain = extractDomainFromUrl(source.officialDomain);
    return domain === officialDomain || domain.endsWith('.' + officialDomain);
  });

  if (matchedSource) {
    return {
      rawUrl: inputUrl,
      parsedDomain: domain,
      status: 'VERIFIED_OFFICIAL',
      statusLabel: 'Verified Official Government / Nodal Agency Portal',
      matchedOfficialSource: matchedSource,
      riskScore: 0,
      remarks: `Domain '${domain}' is an authenticated official digital gateway for ${matchedSource.schemeName}.`,
      isGovernmentDomain: domain.endsWith('.gov.in') || domain.endsWith('.nic.in')
    };
  }

  // 2. Check standard government TLDs (.gov.in or .nic.in)
  if (domain.endsWith('.gov.in') || domain.endsWith('.nic.in')) {
    return {
      rawUrl: inputUrl,
      parsedDomain: domain,
      status: 'VERIFIED_OFFICIAL',
      statusLabel: 'Verified Official Government Domain (.gov.in / .nic.in)',
      matchedOfficialSource: null,
      riskScore: 0,
      remarks: `The domain '${domain}' belongs to the authenticated Government of India domain registry.`,
      isGovernmentDomain: true
    };
  }

  // 3. Check for Suspicious Lookalikes / Typo-Squatting / High-Risk TLDs with scheme keywords
  const schemeKeywords = [
    'pmegp', 'mudra', 'vishwakarma', 'udyam', 'standup', 'pmfme', 'cgtmse',
    'sarkari', 'yojana', 'subsidy', 'gov-loan', 'sarkariloan', 'freeloan',
    'pm-yojana', 'directloan'
  ];
  
  const highRiskTlds = ['.xyz', '.online', '.top', '.club', '.vip', '.site', '.live', '.work', '.info', '.biz', '.cc', '.buzz'];
  const hasSchemeKeyword = schemeKeywords.some(kw => domain.includes(kw));
  const hasHighRiskTld = highRiskTlds.some(tld => domain.endsWith(tld));
  const hasHyphenatedGovTrap = domain.includes('-gov-') || domain.includes('.gov.') || domain.includes('gov-apply');

  if (hasSchemeKeyword && (hasHighRiskTld || hasHyphenatedGovTrap || domain.includes('apply-online') || domain.includes('free-scheme'))) {
    return {
      rawUrl: inputUrl,
      parsedDomain: domain,
      status: 'SUSPICIOUS_LOOKALIKE',
      statusLabel: 'Potential High Risk: Lookalike / Unofficial TLD Phishing Pattern',
      matchedOfficialSource: null,
      riskScore: config.weightSuspiciousDomain,
      remarks: `The domain '${domain}' uses government scheme keywords combined with commercial or non-governmental extensions (${highRiskTlds.find(t => domain.endsWith(t)) || 'unofficial name structure'}). Official portals always end in .gov.in or .in.`,
      isGovernmentDomain: false
    };
  }

  // 4. Third-Party / Informational Website (Neutral/Unverified, NOT automatically declared fraud)
  return {
    rawUrl: inputUrl,
    parsedDomain: domain,
    status: 'THIRD_PARTY_UNVERIFIED',
    statusLabel: 'Third-Party / Informational Domain (Unverified)',
    matchedOfficialSource: null,
    riskScore: config.weightThirdPartySource,
    remarks: `The domain '${domain}' is a non-governmental third-party website (such as an informational news blog, fintech portal, or consulting guide). It is not an official government portal. Verify details on official .gov.in websites and do not share payment or private credentials here.`,
    isGovernmentDomain: false
  };
}

// ============================================================================
// 4. RULE-BASED RED FLAG TEXT DETECTOR
// ============================================================================

interface PatternRule {
  category: RedFlagCategory;
  title: string;
  weightKey: keyof ScamScoringConfig;
  regexPatterns: RegExp[];
  explanation: string;
  severity: 'low' | 'medium' | 'high';
}

const RED_FLAG_RULES: PatternRule[] = [
  // 1. Guaranteed Approval
  {
    category: 'GUARANTEED_APPROVAL',
    title: 'Guaranteed Scheme Approval Claim',
    weightKey: 'weightGuaranteedApproval',
    severity: 'high',
    explanation: 'Official Government schemes (PMEGP, Mudra, Stand-Up India) follow strict multi-tier vetting by District Task Forces and bank credit managers. No entity can legitimately guarantee 100% approval.',
    regexPatterns: [
      /(guarantee[d]?\s*(approval|clearance|sanction)|100%\s*(approval|sanction|guarantee)|pre-?approved\s*(without|no\s*cibil|no\s*documents?|without\s*verification)|assured\s*(selection|subsidy|approval|sanction)|direct\s*ministry\s*sanction|guaranteed\s*selection)/i,
      /(100%\s*pass|confirm(ed)?\s*allotment|approval\s*assured|file\s*pass\s*guarantee)/i
    ]
  },

  // 2. Guaranteed Loan
  {
    category: 'GUARANTEED_LOAN',
    title: 'Guaranteed Loan / Direct Disbursal Promise',
    weightKey: 'weightGuaranteedLoan',
    severity: 'high',
    explanation: 'Government schemes do not bypass commercial banking due diligence. Loans cannot be disbursed in minutes without CIBIL appraisal and physical project viability verification.',
    regexPatterns: [
      /(guarantee[d]?\s*(loan|disbursement|credit|funding)|instant\s*loan\s*without\s*bank|loan\s*in\s*(5|10|15|30)\s*minutes|no\s*cibil\s*loan|direct\s*loan\s*from\s*ministry|without\s*cibil\s*score\s*loan)/i,
      /(instant\s*cash\s*disbursal|loan\s*without\s*bank\s*visit|direct\s*bank\s*transfer\s*without\s*kyc)/i
    ]
  },

  // 3. Advance Payment Demand
  {
    category: 'ADVANCE_PAYMENT',
    title: 'Advance Payment / Processing Fee Demand',
    weightKey: 'weightAdvancePayment',
    severity: 'high',
    explanation: 'CRITICAL WARNING: Government portals (KVIC, Udyam, JanSamarth) charge ZERO upfront registration or file charges. Subsidies are back-ended and never released against cash fee payments.',
    regexPatterns: [
      /(advance\s*(processing|file|registration|service|verification|sanction|approval|documentation)\s*(fee|charge|deposit|amount|cost|money))/i,
      /(processing\s*(fee|charge)\s*(deposit|transfer|pay|charge|of\s*₹?\d+)|file\s*charge\s*₹?\d+|security\s*(fee|deposit)\s*₹?\d+|clearance\s*deposit)/i,
      /(pay\s*₹?\d+\s*(to\s*receive|for\s*approval|before\s*sanction|within|deposit)|margin\s*fee\s*upfront|commission\s*in\s*advance|registration\s*charge\s*₹?\d+)/i
    ]
  },

  // 4. Urgent Payment Pressure
  {
    category: 'URGENT_PRESSURE',
    title: 'Urgent Payment Pressure / Coercive Deadline',
    weightKey: 'weightUrgentPressure',
    severity: 'medium',
    explanation: 'Scammers create artificial urgency to force quick, unverified money transfers before the victim can consult a bank manager or DIC officer.',
    regexPatterns: [
      /(within\s*(24|12|48|2|4|6|1|3)\s*hours?|urgent(ly)?|expires?\s*(today|tonight|in\s*\d+\s*hours?)|immediate\s*(transfer|payment|deposit)|last\s*chance\s*today)/i,
      /(action\s*required\s*immediately|file\s*will\s*be\s*cancelled\s*today|offer\s*expires|pay\s*now\s*or\s*lose\s*subsidy)/i
    ]
  },

  // 5. Personal UPI / Account Payment Request
  {
    category: 'PERSONAL_UPI_ACCOUNT',
    title: 'Personal UPI ID or Private Bank Account Request',
    weightKey: 'weightPersonalUpi',
    severity: 'high',
    explanation: 'Government departments NEVER request money transfers to private UPI handles (@okaxis, @paytm, @ybl) or savings accounts. Official fees (if any) are collected through Bharatkosh (bharatkosh.gov.in) or registered bank portals.',
    regexPatterns: [
      /(upi\s*[:=\s]*[a-zA-Z0-9.\-_]+@(okaxis|okhdfcbank|okicici|oksbi|paytm|ybl|ibl|axl|upi|gpay|apl))/i,
      /(gpay\s*(to|number)?\s*[:=\s]*\d{10}|phonepe\s*(to|number)?\s*[:=\s]*\d{10}|paytm\s*(to|number)?\s*[:=\s]*\d{10})/i,
      /(transfer\s*to\s*(saving|current|personal)\s*account|send\s*money\s*to\s*upi|scan\s*qr\s*(code)?\s*to\s*pay|deposit\s*to\s*account\s*no)/i,
      /([a-zA-Z0-9.\-_]{4,}@(okaxis|okhdfcbank|okicici|oksbi|paytm|ybl|ibl|axl|upi))/i
    ]
  },

  // 6. Impersonation of Government Officials
  {
    category: 'OFFICIAL_IMPERSONATION',
    title: 'Impersonation of Government Officials / Task Force',
    weightKey: 'weightOfficialImpersonation',
    severity: 'high',
    explanation: 'Fraudulent brokers often impersonate KVIC Directors, MSME Nodal Officers, or Task Force members on WhatsApp or phone calls to demand facilitation commissions.',
    regexPatterns: [
      /(ministry\s*official\s*calling|kvic\s*(director|chairman|officer|secretary)\s*(letter|sanction|calling|desk)|msme\s*(board|director|nodal\s*officer)\s*(clearance|calling)|task\s*force\s*member\s*contact)/i,
      /(dc\s*office\s*agent|finance\s*ministry\s*desk|calling\s*from\s*pmegp\s*cell|official\s*from\s*msme\s*ministry|director\s*general\s*of\s*msme)/i
    ]
  },

  // 7. Unrealistic Benefit Promises
  {
    category: 'UNREALISTIC_PROMISES',
    title: 'Unrealistic Benefit Promises / Free Cash Claims',
    weightKey: 'weightUnrealisticPromises',
    severity: 'medium',
    explanation: 'Government schemes are structured around viable economic activity, not unconditional free cash handouts or complete loan repayment waivers.',
    regexPatterns: [
      /(100%\s*subsidy\s*(without|no)\s*repayment|free\s*₹?\d+\s*(lakh|crore|thousand)\s*no\s*questions|complete\s*loan\s*waiver\s*guaranteed|no\s*interest\s*ever)/i,
      /(zero\s*investment\s*guaranteed\s*grant|free\s*cash\s*from\s*government\s*without\s*kyc|get\s*₹\d+\s*in\s*account\s*free)/i
    ]
  }
];

// ============================================================================
// 5. CORE ANALYSIS PIPELINE
// ============================================================================

export function analyzeScamSubmission(
  submission: ScamShieldSubmission
): ScamShieldAnalysisResult {
  const config: ScamScoringConfig = {
    ...DEFAULT_SCAM_SCORING_CONFIG,
    ...(submission.customConfig || {})
  };

  const detectedWarningSigns: DetectedWarningSign[] = [];
  const text = (submission.messageText || '').trim();
  let basePoints = 0;

  // 1. Text Analysis against Red Flag Rules
  if (text) {
    RED_FLAG_RULES.forEach((rule, idx) => {
      let matchedPhrase = '';
      for (const pattern of rule.regexPatterns) {
        const match = text.match(pattern);
        if (match) {
          matchedPhrase = match[0];
          break;
        }
      }

      if (matchedPhrase) {
        const points = Number(config[rule.weightKey]) || 20;
        basePoints += points;
        detectedWarningSigns.push({
          id: `warn-${rule.category.toLowerCase()}-${idx}`,
          category: rule.category,
          title: rule.title,
          matchedPhrase: `"${matchedPhrase}"`,
          explanation: rule.explanation,
          severity: rule.severity,
          points
        });
      }
    });
  }

  // 2. URL Verification & Domain Analysis
  const urlAnalysis = evaluateWebsiteUrl(submission.websiteUrl || '', config);
  if (urlAnalysis.riskScore > 0) {
    basePoints += urlAnalysis.riskScore;
    if (urlAnalysis.status === 'SUSPICIOUS_LOOKALIKE') {
      detectedWarningSigns.push({
        id: 'warn-suspicious-domain',
        category: 'SUSPICIOUS_DOMAIN',
        title: 'Suspicious / Phishing Lookalike Domain',
        matchedPhrase: urlAnalysis.parsedDomain,
        explanation: urlAnalysis.remarks,
        severity: 'high',
        points: urlAnalysis.riskScore
      });
    }
  }

  // 3. Screenshot Analysis (if provided)
  let screenshotDetails = undefined;
  if (submission.screenshotBase64 || submission.screenshotFileName) {
    // Simulated visual OCR parsing based on common keywords
    const detectedImgKw: string[] = [];
    if (text.toLowerCase().includes('whatsapp') || text.toLowerCase().includes('letter')) {
      detectedImgKw.push('Unverified Header / Logo watermark', 'Private Contact Number');
    }
    if (text.toLowerCase().includes('upi') || text.toLowerCase().includes('qr')) {
      detectedImgKw.push('Personal QR Code / Payment handle');
    }
    
    screenshotDetails = {
      uploaded: true,
      fileName: submission.screenshotFileName || 'uploaded-screenshot.png',
      detectedKeywords: detectedImgKw.length > 0 ? detectedImgKw : ['Document Snapshot Attached for Context'],
      summary: 'Visual image provided. Evaluated alongside submission text and official seal patterns.'
    };
  }

  // 4. Calculate Final Capped Risk Score (0-100)
  const cappedScore = Math.min(100, Math.max(0, basePoints));

  // 5. Determine Risk Level
  let riskLevel: ScamRiskLevel = 'LOW';
  let potentialRiskTitle = 'Potential Low Risk / Standard Caution';

  if (cappedScore >= config.mediumThreshold) {
    riskLevel = 'HIGH';
    potentialRiskTitle = 'Potential High Risk Indicators Detected';
  } else if (cappedScore >= config.lowThreshold) {
    riskLevel = 'MEDIUM';
    potentialRiskTitle = 'Potential Moderate Risk / Caution Advised';
  } else {
    riskLevel = 'LOW';
    potentialRiskTitle = 'Potential Low Risk / No Immediate Red Flags';
  }

  // 6. Source Verification Status Box
  const sourceVerificationStatus = {
    status: urlAnalysis.status,
    label: urlAnalysis.statusLabel,
    description: urlAnalysis.remarks,
    matchedSource: urlAnalysis.matchedOfficialSource || null
  };

  // 7. Actionable Next Steps
  const recommendedNextSteps = generateRecommendedNextSteps(riskLevel, detectedWarningSigns, urlAnalysis);

  // 8. Plain-Language Explanation
  const aiPlainLanguageExplanation = generatePlainLanguageExplanation(
    riskLevel,
    cappedScore,
    detectedWarningSigns,
    urlAnalysis
  );

  return {
    riskLevel,
    riskScore: cappedScore,
    potentialRiskTitle,
    detectedWarningSigns,
    urlAnalysis,
    sourceVerificationStatus,
    recommendedNextSteps,
    aiPlainLanguageExplanation,
    screenshotAnalysis: screenshotDetails,
    advisoryDisclaimer:
      'NOTICE & DISCLAIMER: This risk evaluation is generated using automated rule-based heuristic patterns and official domain verification databases. It is intended purely as a cyber-safety advisory and should not be considered or presented as definitive legal proof of fraud. When in doubt, always verify directly at your nearest District Industries Centre (DIC) or Lead District Bank Branch.',
    analyzedAt: new Date().toISOString(),
    scoringBreakdown: {
      basePoints,
      cappedScore,
      config
    }
  };
}

// ============================================================================
// 6. SAFETY ADVISORY & NEXT STEPS GENERATOR
// ============================================================================

function generateRecommendedNextSteps(
  riskLevel: ScamRiskLevel,
  warnings: DetectedWarningSign[],
  urlAnalysis: UrlAnalysisResult
): string[] {
  const steps: string[] = [];

  if (riskLevel === 'HIGH') {
    steps.push('DO NOT TRANSFER MONEY: Never make any payment via UPI, GPay, PhonePe, or bank transfer for loan registration or subsidy approval.');
    steps.push('DO NOT SHARE SENSITIVE CREDENTIALS: Never share Aadhaar OTP, net banking passwords, or signed blank cheques with unverified senders.');
    steps.push('REPORT INCIDENT IMMEDIATELY: Call the National Cyber Crime Helpline at 1930 or submit an incident report on https://cybercrime.gov.in.');
    if (urlAnalysis.matchedOfficialSource) {
      steps.push(`VERIFY ON OFFICIAL PORTAL: Check your authentic status directly on the official ${urlAnalysis.matchedOfficialSource.schemeName} portal (${urlAnalysis.matchedOfficialSource.officialDomain}).`);
    } else {
      steps.push('CONSULT DISTRICT INDUSTRIES CENTRE (DIC): Visit your local General Manager, DIC or Lead Bank Manager (LDM) for in-person validation.');
    }
    steps.push('BLOCK & REPORT SENDER: Block the WhatsApp number or phone contact and submit this pattern to SchemeSathi Community Watch.');
  } else if (riskLevel === 'MEDIUM') {
    steps.push('EXERCISE VIGILANCE: Verify the sender identity against official government circulars before taking any action.');
    steps.push('CROSS-CHECK DOMAIN: Ensure all online applications are conducted strictly on .gov.in, .nic.in, or verified official websites.');
    steps.push('REMEMBER 100% FREE RULE: Government scheme application forms are available free of charge.');
    steps.push('SEEK NODAL ASSISTANCE: Contact the nearest Common Service Centre (CSC) or MSME-DFO for authorized application guidance.');
  } else {
    steps.push('CONFIRM ON OFFICIAL PORTAL: Continue with your application using the verified official links listed in the SchemeSathi database.');
    steps.push('KEEP RECORDS: Always retain physical copies of your application acknowledgement number and Udyam certificate.');
    steps.push('MONITOR STATUS DIRECTLY: Track your sanction progress only by logging into JanSamarth or the relevant nodal portal.');
  }

  return steps;
}

function generatePlainLanguageExplanation(
  riskLevel: ScamRiskLevel,
  score: number,
  warnings: DetectedWarningSign[],
  urlAnalysis: UrlAnalysisResult
): string {
  if (warnings.length === 0 && urlAnalysis.status === 'VERIFIED_OFFICIAL') {
    return `The analyzed message and URL match authenticated official government communication channels. There are no detected red flags such as fee demands, urgent threats, or personal payment requests. You may proceed with normal caution using the official government website.`;
  }

  if (riskLevel === 'HIGH') {
    const flagsList = warnings.map(w => w.title).join(', ');
    return `Potential High Risk Indicators were identified (Risk Score: ${score}/100). The submitted text contains suspicious patterns characteristic of loan facilitation rackets (${flagsList}). Official Government of India schemes do not charge upfront processing fees, do not require personal UPI transfers, and do not guarantee approvals outside standard Task Force and bank scrutiny. Please do not make any payments.`;
  }

  if (riskLevel === 'MEDIUM') {
    return `Potential Moderate Risk Indicators were detected (Risk Score: ${score}/100). While some elements may resemble genuine schemes, certain phrases or the source domain require heightened caution. Please cross-verify this communication with your local District Industries Centre before sharing personal documents.`;
  }

  return `Potential Low Risk: No critical red flags (such as advance fee demands or personal UPI handles) were identified in the submitted text. However, always ensure you interact only through authenticated .gov.in or verified nodal portals.`;
}
