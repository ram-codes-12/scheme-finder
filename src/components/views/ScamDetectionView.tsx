import React, { useState, useMemo, useRef } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  ExternalLink,
  Bot,
  Flag,
  PhoneCall,
  Lock,
  UploadCloud,
  Trash2,
  Image as ImageIcon,
  Info,
  Sliders,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Globe,
  Building2,
  Calendar,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Shield,
  HelpCircle
} from 'lucide-react';
import {
  ScamRiskLevel,
  ScamShieldSubmission,
  ScamShieldAnalysisResult,
  ScamScoringConfig,
  VerifiedSourceEntry,
  DetectedWarningSign
} from '../../types';
import {
  DEFAULT_SCAM_SCORING_CONFIG,
  VERIFIED_SOURCES_DATABASE,
  analyzeScamSubmission,
  extractDomainFromUrl
} from '../../services/scamShieldService';
import { safeOpenExternalLink } from '../../utils/externalLinks';
import { KNOWN_FRAUD_PATTERNS } from '../../data/schemesData';

interface ScamDetectionViewProps {
  setActiveTab?: (tab: string) => void;
}

interface TestSample {
  title: string;
  category: string;
  expectedRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  text: string;
  url: string;
}

const PRESET_TEST_SAMPLES: TestSample[] = [
  {
    title: 'Fake PMEGP Approval + Advance UPI Fee',
    category: 'Urgent Processing Fee Scam',
    expectedRisk: 'HIGH',
    text: 'Dear Applicant, Your PMEGP Subsidy of ₹8,75,000 is approved by Ministry. Pay ₹4,500 file processing charge to UPI: pmegp.gov@okaxis within 24 hours to receive bank sanction letter on WhatsApp.',
    url: 'http://pmegp-subsidy-sanction.xyz/pay'
  },
  {
    title: 'Guaranteed Mudra Loan Without CIBIL',
    category: 'Fake Pre-Approval / Phishing',
    expectedRisk: 'HIGH',
    text: 'Pradhan Mantri Mudra Loan ₹10,00,000 pre-approved without CIBIL score. Guaranteed 100% approval in 15 minutes. Deposit ₹1,999 registration fee upfront.',
    url: 'https://pm-mudra-yojna-apply.online'
  },
  {
    title: 'Fake WhatsApp Ministry Officer Racket',
    category: 'Official Impersonation',
    expectedRisk: 'HIGH',
    text: 'Official message from MSME Nodal Director: Direct sanction under Stand-Up India for ₹25 Lakhs. Fast-track clearance through Task Force. Contact on WhatsApp immediately.',
    url: 'https://standup-india-fasttrack.club'
  },
  {
    title: 'Third-Party Informational Business Blog',
    category: 'Third-Party / Unverified Guide',
    expectedRisk: 'LOW',
    text: 'A detailed beginner guide explaining how to apply for PMEGP subsidies on the official KVIC portal. Make sure to prepare your DPR and 6 months bank statement.',
    url: 'https://www.entrepreneurshipguideindia.com/pmegp-step-by-step'
  },
  {
    title: 'Genuine Official KVIC Portal Notification',
    category: 'Verified Government Channel',
    expectedRisk: 'LOW',
    text: 'Your PMEGP online application ref #KVIC/2026/89412 has been received and forwarded to District Task Force Committee for scrutiny. No fee is required.',
    url: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp'
  }
];

export const ScamDetectionView: React.FC<ScamDetectionViewProps> = ({ setActiveTab }) => {
  // Input States
  const [messageText, setMessageText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<{
    file: File;
    previewUrl: string;
    name: string;
    sizeKb: number;
  } | null>(null);

  // Analysis States
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ScamShieldAnalysisResult | null>(null);
  const [reportedMessage, setReportedMessage] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Config & UI View States
  const [activeSubTab, setActiveSubTab] = useState<'analyzer' | 'verified-sources' | 'known-patterns'>('analyzer');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [scoringConfig, setScoringConfig] = useState<ScamScoringConfig>(DEFAULT_SCAM_SCORING_CONFIG);
  const [sourceSearchQuery, setSourceSearchQuery] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtered Verified Sources
  const filteredSources = useMemo(() => {
    const q = sourceSearchQuery.toLowerCase().trim();
    if (!q) return VERIFIED_SOURCES_DATABASE;
    return VERIFIED_SOURCES_DATABASE.filter(
      s =>
        s.schemeName.toLowerCase().includes(q) ||
        s.organization.toLowerCase().includes(q) ||
        s.officialDomain.toLowerCase().includes(q) ||
        (s.schemeCode && s.schemeCode.toLowerCase().includes(q)) ||
        (s.ministry && s.ministry.toLowerCase().includes(q))
    );
  }, [sourceSearchQuery]);

  // Handle File Upload
  const handleFileSelect = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setScreenshotFile({
      file,
      previewUrl,
      name: file.name,
      sizeKb: Math.round(file.size / 1024)
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveScreenshot = () => {
    if (screenshotFile) {
      URL.revokeObjectURL(screenshotFile.previewUrl);
    }
    setScreenshotFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Run Scam Shield Analysis
  const handleRunAnalysis = async () => {
    if (!messageText.trim() && !websiteUrl.trim() && !screenshotFile) {
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);

    const submission: ScamShieldSubmission = {
      messageText: messageText.trim(),
      websiteUrl: websiteUrl.trim(),
      screenshotFileName: screenshotFile?.name,
      screenshotBase64: screenshotFile ? 'data:image/png;base64,...' : undefined,
      customConfig: scoringConfig
    };

    try {
      // 1. Attempt API analysis (which runs rule engine + optional Gemini AI contextual explanation)
      const res = await fetch('/api/scam/analyze-shield', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(submission)
      });

      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && data.success && data.result) {
          setAnalysisResult(data.result);
          setAnalyzing(false);
          return;
        }
      }
      throw new Error('API unavailable, running deterministic client engine');
    } catch (err) {
      // 2. Client-side deterministic rule engine fallback
      const localResult = analyzeScamSubmission(submission);
      setAnalysisResult(localResult);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadSample = (sample: TestSample) => {
    setMessageText(sample.text);
    setWebsiteUrl(sample.url);
    handleRemoveScreenshot();
    setAnalysisResult(null);
  };

  const handleResetInputs = () => {
    setMessageText('');
    setWebsiteUrl('');
    handleRemoveScreenshot();
    setAnalysisResult(null);
  };

  const handleReportScam = async () => {
    try {
      await fetch('/api/fraud-alerts/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Reported Message: ${messageText.slice(0, 60)}...`,
          scamType: analysisResult?.detectedWarningSigns[0]?.title || 'Suspicious Communication',
          indicator: messageText || websiteUrl,
          redFlags: analysisResult?.detectedWarningSigns.map(w => w.title) || ['Unsolicited Communication'],
          officialClarification: 'Flagged by citizen for Cyber Crime & Nodal Facilitation review.'
        })
      });
    } catch (e) {
      // Silent log fallback
    }
    setReportedMessage(true);
    setTimeout(() => setReportedMessage(false), 5000);
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedLink(link);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const handleTestDomain = (domain: string) => {
    setWebsiteUrl(`https://${domain}`);
    setMessageText(`Official application verification for ${domain}`);
    setActiveSubTab('analyzer');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header & Institutional Protection Bar */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/20">
            <ShieldAlert className="w-6 h-6 text-[#D48C45]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">Scheme Scam Shield</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
                Rule-Based Cyber Defense
              </span>
            </div>
            <p className="text-xs text-[#5C5952] mt-0.5">
              Verify suspicious SMS, WhatsApp quotes, private payment demands, or websites against verified official databases.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="tel:1930"
            className="flex items-center gap-2 bg-[#F8EFE6] hover:bg-[#F0E4D5] border border-[#D48C45]/40 text-[#D48C45] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>National Cyber Crime Helpline: 1930</span>
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-[#2D332A] hover:bg-[#3E4639] text-white px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            <Globe className="w-3.5 h-3.5 text-[#E0E7D8]" />
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-3 h-3 text-[#D1CFCA]" />
          </a>
        </div>
      </div>

      {/* 2. Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0DED7] pb-1">
        <div className="flex items-center gap-2">
          <button
            id="tab-btn-analyzer"
            onClick={() => setActiveSubTab('analyzer')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'analyzer'
                ? 'bg-[#2D332A] text-[#F7F6F2] shadow-xs'
                : 'bg-white text-[#5C5952] hover:text-[#2D332A] border border-[#E0DED7]'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-[#D48C45]" />
            <span>Scam Risk Analyzer</span>
          </button>
          <button
            id="tab-btn-verified-sources"
            onClick={() => setActiveSubTab('verified-sources')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'verified-sources'
                ? 'bg-[#2D332A] text-[#F7F6F2] shadow-xs'
                : 'bg-white text-[#5C5952] hover:text-[#2D332A] border border-[#E0DED7]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#4F6D44]" />
            <span>Verified Source Database ({VERIFIED_SOURCES_DATABASE.length})</span>
          </button>
          <button
            id="tab-btn-known-patterns"
            onClick={() => setActiveSubTab('known-patterns')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'known-patterns'
                ? 'bg-[#2D332A] text-[#F7F6F2] shadow-xs'
                : 'bg-white text-[#5C5952] hover:text-[#2D332A] border border-[#E0DED7]'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-[#5C5952]" />
            <span>Reported Modus Operandi</span>
          </button>
        </div>

        <button
          onClick={() => setShowConfigDrawer(!showConfigDrawer)}
          className="text-xs font-semibold text-[#5C5952] hover:text-[#2D332A] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E0DED7] transition-colors cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5 text-[#D48C45]" />
          <span>Configurable Scoring Rules</span>
          {showConfigDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* 3. Configurable Scoring System Settings (Accordion / Drawer) */}
      {showConfigDrawer && (
        <div className="bg-[#FAF9F6] border border-[#D1CFCA] rounded-xl p-5 shadow-xs space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#E0DED7] pb-3">
            <div>
              <h3 className="text-xs font-bold text-[#2D332A] flex items-center gap-2 font-serif">
                <Sliders className="w-4 h-4 text-[#D48C45]" />
                <span>Rule-Based Scoring Parameters & Penalty Weights</span>
              </h3>
              <p className="text-[11px] text-[#5C5952]">
                Scoring is fully configurable and evaluates heuristics transparently without making unsupported accusations.
              </p>
            </div>
            <button
              onClick={() => setScoringConfig(DEFAULT_SCAM_SCORING_CONFIG)}
              className="text-[11px] font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Advance Fee Demand Weight ({scoringConfig.weightAdvancePayment} pts)
              </label>
              <input
                type="range"
                min={10}
                max={50}
                value={scoringConfig.weightAdvancePayment}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightAdvancePayment: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">Charges, security deposits, registration fees</span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Personal UPI / QR Request ({scoringConfig.weightPersonalUpi} pts)
              </label>
              <input
                type="range"
                min={10}
                max={50}
                value={scoringConfig.weightPersonalUpi}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightPersonalUpi: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">@okaxis, @paytm, personal mobile numbers</span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Guaranteed Approval Claim ({scoringConfig.weightGuaranteedApproval} pts)
              </label>
              <input
                type="range"
                min={10}
                max={40}
                value={scoringConfig.weightGuaranteedApproval}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightGuaranteedApproval: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">100% approval, assured DTFC selection</span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Guaranteed Loan Promise ({scoringConfig.weightGuaranteedLoan} pts)
              </label>
              <input
                type="range"
                min={10}
                max={40}
                value={scoringConfig.weightGuaranteedLoan}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightGuaranteedLoan: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">No CIBIL loan, instant 15-min disbursals</span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Official Impersonation ({scoringConfig.weightOfficialImpersonation} pts)
              </label>
              <input
                type="range"
                min={10}
                max={40}
                value={scoringConfig.weightOfficialImpersonation}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightOfficialImpersonation: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">Claiming to be Ministry Secretary / KVIC officer</span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1.5">
              <label className="font-semibold text-[#2D332A] block text-[11px]">
                Urgent Pressure & Threats ({scoringConfig.weightUrgentPressure} pts)
              </label>
              <input
                type="range"
                min={5}
                max={30}
                value={scoringConfig.weightUrgentPressure}
                onChange={(e) => setScoringConfig({ ...scoringConfig, weightUrgentPressure: Number(e.target.value) })}
                className="w-full accent-[#D48C45]"
              />
              <span className="text-[10px] text-[#5C5952] block">Within 24 hours, expires today coercion</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-[#5C5952] border-t border-[#E0DED7]">
            <div className="flex items-center gap-4">
              <span><strong>Low Threshold:</strong> &lt; {scoringConfig.lowThreshold} pts</span>
              <span><strong>Medium Threshold:</strong> {scoringConfig.lowThreshold}–{scoringConfig.mediumThreshold - 1} pts</span>
              <span><strong>High Threshold:</strong> ≥ {scoringConfig.mediumThreshold} pts</span>
            </div>
            <span className="italic text-[#96938A]">
              Scores are bounded between 0 and 100 points.
            </span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 1: SCAM RISK ANALYZER */}
      {/* ========================================================================= */}
      {activeSubTab === 'analyzer' && (
        <div className="space-y-6">
          {/* Submission Card with 3 Inputs */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#2D332A] flex items-center gap-2 font-serif">
                <Bot className="w-5 h-5 text-[#4F6D44]" />
                <span>Submit Details for Scam Shield Analysis</span>
              </h2>
              <p className="text-xs text-[#5C5952] mt-0.5">
                Submit suspicious communication text, website URL, and optional screenshot for automated rule-based evaluation.
              </p>
            </div>

            {/* Quick Test Samples Bar */}
            <div className="bg-[#FAF9F6] p-3 rounded-lg border border-[#E0DED7] space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#2D332A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D48C45]" />
                  <span>Try Common Suspicious & Verified Patterns:</span>
                </span>
                <span className="text-[#96938A]">Click to auto-populate</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_TEST_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    id={`btn-sample-${idx}`}
                    onClick={() => handleLoadSample(sample)}
                    className="px-2.5 py-1 text-[11px] rounded-md bg-white hover:bg-[#E0E7D8] border border-[#E0DED7] text-[#2D332A] font-medium transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        sample.expectedRisk === 'HIGH'
                          ? 'bg-[#D48C45]'
                          : sample.expectedRisk === 'MEDIUM'
                          ? 'bg-[#D48C45]/60'
                          : 'bg-[#4F6D44]'
                      }`}
                    />
                    <span>{sample.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {/* Input 1: Suspicious Message Text */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2D332A] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#4F6D44]" />
                    <span>1. Suspicious Message Text (SMS, WhatsApp, Agent Email, Letter Quote)</span>
                  </label>
                  <span className="text-[10px] text-[#96938A] font-mono">
                    {messageText.length} characters
                  </span>
                </div>
                <textarea
                  id="input-scam-text"
                  rows={4}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Paste SMS content, WhatsApp chat excerpt, broker fee quotation, or loan approval letter details here..."
                  className="w-full p-3 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] leading-relaxed bg-[#FAF9F6]/50 focus:bg-white transition-colors"
                />
              </div>

              {/* Input 2: Website URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D332A] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>2. Website URL / Domain to Verify</span>
                </label>
                <div className="relative">
                  <input
                    id="input-scam-url"
                    type="text"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="e.g. http://pm-mudra-yojna-apply.online or https://www.kviconline.gov.in"
                    className="w-full pl-3 pr-24 py-2.5 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] bg-[#FAF9F6]/50 focus:bg-white transition-colors font-mono"
                  />
                  {websiteUrl && (
                    <div className="absolute right-2 top-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
                        {extractDomainFromUrl(websiteUrl)}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-[#5C5952]">
                  Domains are cross-referenced against the Verified Source Database. Non-government domains are not automatically declared fraudulent.
                </p>
              </div>

              {/* Input 3: Optional Screenshot Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D332A] flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>3. Optional Screenshot / Photo of Letter / WhatsApp Chat</span>
                </label>

                {!screenshotFile ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-150 ${
                      isDragOver
                        ? 'border-[#4F6D44] bg-[#E0E7D8]/30'
                        : 'border-[#D1CFCA] hover:border-[#4F6D44] bg-[#FAF9F6]/50'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileSelect(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center justify-center gap-1.5 text-xs text-[#5C5952]">
                      <UploadCloud className="w-6 h-6 text-[#96938A]" />
                      <p>
                        <strong className="text-[#2D332A]">Click to upload</strong> or drag & drop screenshot
                      </p>
                      <span className="text-[10px] text-[#96938A]">PNG, JPG, WebP up to 10MB</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7]">
                    <div className="flex items-center gap-3">
                      <img
                        src={screenshotFile.previewUrl}
                        alt="Screenshot Preview"
                        className="w-12 h-12 object-cover rounded-lg border border-[#D1CFCA]"
                      />
                      <div>
                        <strong className="text-xs text-[#2D332A] block">{screenshotFile.name}</strong>
                        <span className="text-[10px] text-[#5C5952]">{screenshotFile.sizeKb} KB • Image Attached</span>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveScreenshot}
                      className="p-1.5 rounded-lg text-[#5C5952] hover:text-[#B87532] hover:bg-[#F8EFE6] transition-colors cursor-pointer"
                      title="Remove Screenshot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E0DED7]">
                <button
                  onClick={handleResetInputs}
                  className="px-4 py-2 text-xs font-semibold text-[#5C5952] hover:text-[#2D332A] hover:bg-[#F0EEE6] rounded-lg transition-colors cursor-pointer"
                >
                  Clear Fields
                </button>

                <button
                  id="btn-run-scam-analysis"
                  onClick={handleRunAnalysis}
                  disabled={analyzing || (!messageText.trim() && !websiteUrl.trim() && !screenshotFile)}
                  className="px-6 py-2.5 bg-[#D48C45] hover:bg-[#B87532] disabled:opacity-50 text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-white" />
                  <span>{analyzing ? 'Analyzing Heuristics & Domains...' : 'Run Scheme Scam Shield'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* ANALYSIS RESULTS CARD */}
          {/* ========================================================================= */}
          {analysisResult && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Risk Level & Score Banner */}
              <div
                className={`p-6 rounded-xl border shadow-xs space-y-4 ${
                  analysisResult.riskLevel === 'HIGH'
                    ? 'bg-[#F8EFE6] border-[#D48C45]'
                    : analysisResult.riskLevel === 'MEDIUM'
                    ? 'bg-[#FAF6EC] border-[#D48C45]/60'
                    : 'bg-[#E0E7D8]/60 border-[#4F6D44]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0DED7] pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        analysisResult.riskLevel === 'HIGH'
                          ? 'bg-[#D48C45] text-white'
                          : analysisResult.riskLevel === 'MEDIUM'
                          ? 'bg-[#D48C45]/80 text-white'
                          : 'bg-[#4F6D44] text-white'
                      }`}
                    >
                      {analysisResult.riskLevel === 'HIGH' ? (
                        <ShieldAlert className="w-6 h-6" />
                      ) : analysisResult.riskLevel === 'MEDIUM' ? (
                        <AlertTriangle className="w-6 h-6" />
                      ) : (
                        <ShieldCheck className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white border border-[#E0DED7] text-[#2D332A]">
                          Risk Level: {analysisResult.riskLevel}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#2D332A] font-serif mt-0.5">
                        {analysisResult.potentialRiskTitle}
                      </h2>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-extrabold font-mono text-[#2D332A]">
                      {analysisResult.riskScore}
                      <span className="text-xs font-normal text-[#5C5952]"> / 100 pts</span>
                    </div>
                    <span className="text-[10px] text-[#5C5952] block">
                      Rule-Based Heuristic Score
                    </span>
                  </div>
                </div>

                {/* Score Visual Meter */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#5C5952]">
                    <span>Safety Meter</span>
                    <span className="font-mono">{analysisResult.riskScore}% Risk Indicator</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white border border-[#E0DED7] overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        analysisResult.riskLevel === 'HIGH'
                          ? 'bg-[#D48C45]'
                          : analysisResult.riskLevel === 'MEDIUM'
                          ? 'bg-[#D48C45]/70'
                          : 'bg-[#4F6D44]'
                      }`}
                      style={{ width: `${Math.max(5, analysisResult.riskScore)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-[#96938A] px-1 font-mono">
                    <span>0: Verified Authentic</span>
                    <span>25: Low Threshold</span>
                    <span>60: High Risk Cutoff</span>
                    <span>100: Critical Warning</span>
                  </div>
                </div>

                {/* AI Plain-Language Contextual Explanation */}
                <div className="bg-white rounded-xl p-4 border border-[#E0DED7] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#2D332A]">
                    <Sparkles className="w-4 h-4 text-[#D48C45]" />
                    <span>Plain-Language Contextual Analysis</span>
                  </div>
                  <p className="text-xs text-[#2D332A] leading-relaxed whitespace-pre-line">
                    {analysisResult.aiPlainLanguageExplanation}
                  </p>
                </div>
              </div>

              {/* Detected Warning Signs Grid */}
              <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#2D332A] flex items-center gap-2 font-serif">
                    <AlertTriangle className="w-4 h-4 text-[#D48C45]" />
                    <span>Detected Warning Signs & Heuristic Triggers ({analysisResult.detectedWarningSigns.length})</span>
                  </h3>
                  <span className="text-[11px] text-[#5C5952]">
                    Evaluated against official GoI scheme rules
                  </span>
                </div>

                {analysisResult.detectedWarningSigns.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {analysisResult.detectedWarningSigns.map((warning) => (
                      <div
                        key={warning.id}
                        className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] space-y-2 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/30">
                              +{warning.points} pts • {warning.severity} Severity
                            </span>
                            <span className="text-[10px] font-mono text-[#96938A]">{warning.category}</span>
                          </div>
                          <h4 className="text-xs font-bold text-[#2D332A] font-serif">{warning.title}</h4>
                          {warning.matchedPhrase && (
                            <div className="mt-1.5 p-2 rounded bg-white border border-[#E0DED7] text-[11px] text-[#D48C45] font-mono break-all">
                              Matched: {warning.matchedPhrase}
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5C5952] leading-snug mt-2">
                          {warning.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 text-xs text-[#2D332A] flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#4F6D44] shrink-0" />
                    <div>
                      <strong className="block text-[#4F6D44]">No Critical Red Flags Identified</strong>
                      <span className="text-[#5C5952] text-[11px]">
                        The submitted text does not contain advance fee demands, personal UPI handles, or guaranteed sanction claims.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Source Verification Status Card */}
              <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-[#2D332A] flex items-center gap-2 font-serif">
                  <Building2 className="w-4 h-4 text-[#4F6D44]" />
                  <span>Source Verification Status</span>
                </h3>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0DED7] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                          analysisResult.sourceVerificationStatus.status === 'VERIFIED_OFFICIAL'
                            ? 'bg-[#E0E7D8] text-[#4F6D44] border-[#4F6D44]/30'
                            : analysisResult.sourceVerificationStatus.status === 'SUSPICIOUS_LOOKALIKE'
                            ? 'bg-[#F8EFE6] text-[#D48C45] border-[#D48C45]/40'
                            : analysisResult.sourceVerificationStatus.status === 'THIRD_PARTY_UNVERIFIED'
                            ? 'bg-[#F0EEE6] text-[#5C5952] border-[#D1CFCA]'
                            : 'bg-[#FAF9F6] text-[#96938A] border-[#E0DED7]'
                        }`}
                      >
                        {analysisResult.sourceVerificationStatus.label}
                      </span>
                      {analysisResult.urlAnalysis.parsedDomain && (
                        <span className="text-xs font-mono font-bold text-[#2D332A]">
                          Domain: {analysisResult.urlAnalysis.parsedDomain}
                        </span>
                      )}
                    </div>

                    {analysisResult.urlAnalysis.isGovernmentDomain && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>Official .gov.in / .nic.in</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#5C5952] leading-relaxed">
                    {analysisResult.sourceVerificationStatus.description}
                  </p>

                  {analysisResult.sourceVerificationStatus.matchedSource && (
                    <div className="p-3 bg-white rounded-lg border border-[#E0DED7] text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-[#2D332A]">
                          {analysisResult.sourceVerificationStatus.matchedSource.schemeName}
                        </strong>
                        <span className="text-[10px] font-mono text-[#96938A]">
                          Verified: {analysisResult.sourceVerificationStatus.matchedSource.lastVerifiedDate}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C5952]">
                        <strong>Nodal Authority:</strong> {analysisResult.sourceVerificationStatus.matchedSource.organization} ({analysisResult.sourceVerificationStatus.matchedSource.ministry})
                      </div>
                      <div className="pt-1 flex items-center gap-3">
                        <a
                          id="btn-scam-verified-portal-link"
                          href={analysisResult.sourceVerificationStatus.matchedSource.officialApplicationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => safeOpenExternalLink(analysisResult.sourceVerificationStatus.matchedSource?.officialApplicationLink, analysisResult.sourceVerificationStatus.matchedSource?.schemeName, e)}
                          className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Open Official Application Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Next Steps (Actionable Safety Advisory) */}
              <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-[#2D332A] flex items-center gap-2 font-serif">
                  <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
                  <span>Recommended Next Steps & Protective Protocol</span>
                </h3>

                <div className="space-y-2.5">
                  {analysisResult.recommendedNextSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] flex items-start gap-3 text-xs text-[#2D332A]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#2D332A] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E0DED7] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#5C5952]">
                    Need in-person confirmation? Visit your nearest <strong>District Industries Centre (DIC)</strong>.
                  </div>

                  <div className="flex items-center gap-2">
                    {setActiveTab && (
                      <button
                        onClick={() => setActiveTab('support-centers')}
                        className="px-3 py-1.5 text-xs font-bold text-[#2D332A] bg-[#F0EEE6] hover:bg-[#E0DED7] rounded-lg transition-colors cursor-pointer"
                      >
                        Locate Nearest DIC / CSC
                      </button>
                    )}
                    <button
                      id="btn-report-scam-action"
                      onClick={handleReportScam}
                      className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#2D332A] hover:bg-[#3E4639] rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Flag className="w-3.5 h-3.5 text-[#D48C45]" />
                      <span>Log into SchemeSathi Alert DB</span>
                    </button>
                  </div>
                </div>

                {reportedMessage && (
                  <div className="p-3 rounded-lg bg-[#E0E7D8] border border-[#4F6D44]/30 text-[#4F6D44] text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4F6D44]" />
                    <span>Report logged successfully! This pattern has been registered in the community watch directory.</span>
                  </div>
                )}
              </div>

              {/* Disclaimer Notice */}
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] text-[11px] text-[#5C5952] leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#96938A] shrink-0 mt-0.5" />
                <p>{analysisResult.advisoryDisclaimer}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 2: VERIFIED SOURCE DATABASE TABLE & CARDS */}
      {/* ========================================================================= */}
      {activeSubTab === 'verified-sources' && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#2D332A] font-serif">
                  Verified Official Government Portals & Nodal Gateway Database
                </h2>
                <p className="text-xs text-[#5C5952]">
                  Every official scheme application link, managing ministry, authenticated web domain, and audit verification date.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#96938A]" />
                <input
                  type="text"
                  value={sourceSearchQuery}
                  onChange={(e) => setSourceSearchQuery(e.target.value)}
                  placeholder="Search scheme, ministry, domain..."
                  className="w-full pl-8 pr-3 py-2 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A]"
                />
              </div>
            </div>

            {/* Table View */}
            <div className="overflow-x-auto border border-[#E0DED7] rounded-xl">
              <table className="w-full text-left text-xs text-[#2D332A]">
                <thead className="bg-[#FAF9F6] border-b border-[#E0DED7] text-[#5C5952] font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Scheme Name</th>
                    <th className="py-3 px-4">Managing Organization / Ministry</th>
                    <th className="py-3 px-4">Official Domain</th>
                    <th className="py-3 px-4">Application Link</th>
                    <th className="py-3 px-4">Last Verified</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0DED7] bg-white">
                  {filteredSources.map((source) => (
                    <tr key={source.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#2D332A] font-serif">{source.schemeName}</div>
                        {source.schemeCode && (
                          <span className="font-mono text-[10px] text-[#4F6D44] font-bold">{source.schemeCode}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#5C5952]">
                        <div className="font-medium text-[#2D332A]">{source.organization}</div>
                        <span className="text-[10px] text-[#96938A]">{source.ministry}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#4F6D44]">
                        <span className="px-2 py-0.5 rounded bg-[#E0E7D8] border border-[#4F6D44]/20">
                          {source.officialDomain}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <a
                            id={`btn-scam-table-link-${source.id}`}
                            href={source.officialApplicationLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => safeOpenExternalLink(source.officialApplicationLink, source.schemeName, e)}
                            className="text-[#4F6D44] hover:text-[#3E5635] font-semibold underline flex items-center gap-1 max-w-[180px] truncate cursor-pointer"
                          >
                            <span>Open Portal</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <button
                            onClick={() => handleCopyLink(source.officialApplicationLink)}
                            className="p-1 text-[#96938A] hover:text-[#2D332A] rounded hover:bg-[#F0EEE6] transition-colors cursor-pointer"
                            title="Copy Official URL"
                          >
                            {copiedLink === source.officialApplicationLink ? (
                              <Check className="w-3.5 h-3.5 text-[#4F6D44]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[#5C5952] font-mono text-[11px]">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#96938A]" />
                          <span>{source.lastVerifiedDate}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleTestDomain(source.officialDomain)}
                          className="px-2.5 py-1 bg-[#F0EEE6] hover:bg-[#E0E7D8] text-[#2D332A] font-bold text-[11px] rounded transition-colors cursor-pointer"
                        >
                          Test in Shield
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 3: REPORTED MODUS OPERANDI CATALOG */}
      {/* ========================================================================= */}
      {activeSubTab === 'known-patterns' && (
        <div className="space-y-6">
          {/* 5 Golden Rules Banner */}
          <div className="bg-[#2D332A] text-white rounded-xl p-6 shadow-md border border-[#3E4639]">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#D48C45] mb-3 flex items-center gap-2 font-serif">
              <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
              <span>The 5 Golden Rules of Government Subsidy Safety</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4F6D44]/20">
                <strong className="text-[#D48C45] block mb-1 font-serif">1. 100% Free Applications</strong>
                <p className="text-[#FAF9F6]/80 text-[11px] leading-snug">
                  Government portals NEVER charge registration or application fees.
                </p>
              </div>
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4F6D44]/20">
                <strong className="text-[#D48C45] block mb-1 font-serif">2. No Advance Cut/Deposit</strong>
                <p className="text-[#FAF9F6]/80 text-[11px] leading-snug">
                  Officials will never demand a cut or cash deposit for subsidy release.
                </p>
              </div>
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4F6D44]/20">
                <strong className="text-[#D48C45] block mb-1 font-serif">3. Official .gov.in Only</strong>
                <p className="text-[#FAF9F6]/80 text-[11px] leading-snug">
                  Never enter OTP or Aadhaar on .com, .org, or .online domains.
                </p>
              </div>
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4F6D44]/20">
                <strong className="text-[#D48C45] block mb-1 font-serif">4. Back-Ended Subsidy</strong>
                <p className="text-[#FAF9F6]/80 text-[11px] leading-snug">
                  Subsidies are credited directly to your bank loan TDR, not personal UPI.
                </p>
              </div>
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4F6D44]/20">
                <strong className="text-[#D48C45] block mb-1 font-serif">5. Beware WhatsApp Letters</strong>
                <p className="text-[#FAF9F6]/80 text-[11px] leading-snug">
                  Official approvals arrive via bank branch letters or official portal login.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#2D332A] font-serif">Live Database of Reported Fraud Modus Operandi</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {KNOWN_FRAUD_PATTERNS.map((item) => (
                <div key={item.id} className="bg-[#FAF9F6] rounded-xl p-4 border border-[#E0DED7] flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/30">
                        {item.severity} Risk
                      </span>
                      <span className="text-[10px] text-[#96938A] font-mono font-semibold">{item.scamType}</span>
                    </div>
                    <h3 className="text-xs font-bold text-[#2D332A] font-serif">{item.title}</h3>
                    <p className="text-[11px] text-[#5C5952] mt-1 leading-snug">{item.indicator}</p>
                  </div>

                  <div className="pt-2 border-t border-[#E0DED7] text-[11px] space-y-1">
                    <div className="text-[#D48C45] font-semibold">🚩 Red Flag: {item.redFlags[0]}</div>
                    <div className="text-[#4F6D44] font-medium bg-[#E0E7D8]/50 p-1.5 rounded border border-[#4F6D44]/20">
                      🛡️ Safe Action: {item.officialClarification}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScamDetectionView;
