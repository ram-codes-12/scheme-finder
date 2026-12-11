import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle,
  TrendingUp,
  FileCheck,
  Building2,
  Users,
  Search,
  ArrowRight,
  Calculator,
  Layers,
  Award,
  AlertTriangle,
  MapPin,
  Bot,
  Percent,
  Check
} from 'lucide-react';
import { EntrepreneurProfile, Scheme, EligibilityResult } from '../../types';
import { VERIFIED_SCHEMES, SAMPLE_PRESET_PROFILES } from '../../data/schemesData';
import { useLanguage } from '../../context/LanguageContext';

interface HomeViewProps {
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  setActiveTab: (tab: string) => void;
  evaluations: EligibilityResult[];
  setSelectedSchemeForGap?: (scheme: Scheme) => void;
  setSelectedSchemeForRoadmap?: (scheme: Scheme) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  setProfile,
  setActiveTab,
  evaluations,
  setSelectedSchemeForGap,
  setSelectedSchemeForRoadmap,
}) => {
  const { t } = useLanguage();
  const eligibleCount = evaluations.filter(e => e.isEligible).length;

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Section - Natural Tones Earthy Charcoal & Terracotta */}
      <section className="relative overflow-hidden rounded-2xl bg-[#2D332A] text-white p-6 sm:p-10 border border-[#3E4639] shadow-xl">
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3E4639] border border-[#4F6D44]/50 text-[#E0E7D8] text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4 text-[#D48C45]" />
            <span>{t('officialGovPortal', 'Official Rule-Based Eligibility Engine & Verified Gov Schemes')}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F6F2] leading-tight font-serif">
            {t('dashboardTitle', 'Discover Government Schemes You Are Truly Eligible For.')}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[#D1CFCA] max-w-3xl leading-relaxed">
            {t('brandTagline', 'Empowering India’s micro-enterprises with verified government schemes, deterministic rule calculations, and actionable step-by-step roadmap to bank sanction.')}
          </p>

          {/* Key Metric Highlights */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-[#D1CFCA]">
            <div className="bg-[#3E4639] border border-[#4F6D44]/30 rounded-xl p-3">
              <span className="text-2xl font-bold text-white block">₹50 Lakh</span>
              <span className="text-xs text-[#D1CFCA]">{t('maxProjectCost', 'Max PMEGP Subsidy Loan')}</span>
            </div>
            <div className="bg-[#3E4639] border border-[#4F6D44]/30 rounded-xl p-3">
              <span className="text-2xl font-bold text-[#E0E7D8] block">Up to 35%</span>
              <span className="text-xs text-[#D1CFCA]">{t('capitalSubsidy', 'Capital Subsidy Support')}</span>
            </div>
            <div className="bg-[#3E4639] border border-[#4F6D44]/30 rounded-xl p-3">
              <span className="text-2xl font-bold text-[#D48C45] block">0 Collateral</span>
              <span className="text-xs text-[#D1CFCA]">{t('collateralFreeBadge', 'Via CGTMSE Guarantee')}</span>
            </div>
            <div className="bg-[#3E4639] border border-[#4F6D44]/30 rounded-xl p-3">
              <span className="text-2xl font-bold text-[#D48C45] block">5% Interest</span>
              <span className="text-xs text-[#D1CFCA]">PM Vishwakarma Concession</span>
            </div>
          </div>

          {/* Quick CTA Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              id="hero-check-eligibility-btn"
              onClick={() => setActiveTab('eligibility')}
              className="px-5 py-3 rounded-xl bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold text-sm shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-[#E0E7D8]" />
              <span>{t('actionCheckEligibility', 'Check Instant Eligibility')} ({eligibleCount})</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-ai-chat-btn"
              onClick={() => setActiveTab('ai-assistant')}
              className="px-4 py-3 rounded-xl bg-[#3E4639] hover:bg-[#4F6D44]/70 text-[#F7F6F2] border border-[#4F6D44]/40 font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#D48C45]" />
              <span>{t('tabAIAssistant', 'Ask AI Sahayak')}</span>
            </button>

            <button
              id="hero-profile-btn"
              onClick={() => setActiveTab('profile')}
              className="px-4 py-3 rounded-xl bg-[#3E4639]/80 hover:bg-[#4F6D44]/50 text-[#D1CFCA] border border-[#4F6D44]/30 font-medium text-sm flex items-center gap-2 cursor-pointer"
            >
              <span>{t('actionEditProfile', 'Update Profile & Documents')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Profile Persona Switcher Banner */}
      <section className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-2 font-serif">
              <Users className="w-4 h-4 text-[#4F6D44]" />
              <span>{t('personaLabel', 'Persona:')} Quick Test</span>
            </h2>
            <p className="text-xs text-[#5C5952]">
              {t('stepSubtitleProfile', 'Demographics, caste, gender, location & education')}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-full border border-[#4F6D44]/30">
            {t('activeVenture', 'Active:')} {profile.fullName} ({profile.socialCategory})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SAMPLE_PRESET_PROFILES.map((preset, idx) => {
            const isSelected = profile.fullName === preset.profile.fullName;
            return (
              <button
                key={idx}
                id={`preset-btn-${idx}`}
                onClick={() => {
                  if (preset.profile) {
                    setProfile(preset.profile as EntrepreneurProfile);
                  }
                }}
                className={`p-3 rounded-lg text-left transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-[#E0E7D8]/60 border-[#4F6D44] ring-2 ring-[#4F6D44]/20'
                    : 'bg-[#FAF9F6] hover:bg-[#F0EEE6] border-[#E0DED7]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-[#2D332A] truncate">
                    {preset.profile.fullName}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#4F6D44] font-bold" />}
                </div>
                <div className="text-[11px] text-[#5C5952] space-y-0.5">
                  <p className="font-medium text-[#2D332A]">{preset.profile.businessName}</p>
                  <p className="text-[#5C5952]">{preset.profile.socialCategory} • {preset.profile.sector}</p>
                  <p className="text-[#96938A] font-mono">₹{(Number(preset.profile.estimatedProjectCost) / 100000).toFixed(1)}L Cost</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 12 Core Capabilities Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">{t('dashboardTitle', 'Comprehensive Gov-Tech Suite')}</h2>
            <p className="text-xs text-[#5C5952]">{t('dashboardSubtitle', 'Each module is designed to provide complete transparency.')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Scheme Matching */}
          <div
            onClick={() => setActiveTab('matching')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabMatching', 'Scheme Matching')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleMatching', 'Filter verified central & state schemes tailored by sector, project cost, and quota.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('actionExploreSchemes', 'Explore Schemes')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 2: Deterministic Eligibility */}
          <div
            onClick={() => setActiveTab('eligibility')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabEligibility', 'Eligibility Engine')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleEligibility', 'Strict deterministic logic checks age, caste category, location, and documents against verified scheme criteria.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('actionCheckEligibility', 'Run Rule Evaluation')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 3: Gap Analyzer */}
          <div
            onClick={() => setActiveTab('gap-analyzer')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#D48C45] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center mb-3 group-hover:bg-[#D48C45] group-hover:text-white transition-colors">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#D48C45]">
                {t('tabGapAnalyzer', 'Gap Analyzer')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleGapAnalyzer', 'Detailed gap breakdown explaining failing conditions with estimated time and exact steps to fix.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#D48C45] group-hover:translate-x-1 transition-transform">
              <span>{t('actionFixGaps', { count: 0 })}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 4: Financial Planner */}
          <div
            onClick={() => setActiveTab('financial-planner')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabFinancialPlanner', 'Financial Planner')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleFinance', 'Calculate promoter margin money, upfront/back-ended capital subsidies, moratorium savings, and monthly EMI.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('actionCalculate', 'Calculate Loan & EMI')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 5: Combination Optimizer */}
          <div
            onClick={() => setActiveTab('combination-optimizer')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#D48C45] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center mb-3 group-hover:bg-[#D48C45] group-hover:text-white transition-colors">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#D48C45]">
                {t('tabCombinationOptimizer', 'Combination Optimizer')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleCombination', 'Stack multiple schemes safely without violating dual-subsidy restrictions.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#D48C45] group-hover:translate-x-1 transition-transform">
              <span>{t('tabCombinationOptimizer', 'Optimizer')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 6: Application Readiness */}
          <div
            onClick={() => setActiveTab('readiness-score')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabReadinessScore', 'Readiness Score')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleReadiness', 'Track readiness from 0 to 100% across KYC, compliance, DPR quality, and bank documentation checklist.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('tabReadinessScore', 'Readiness Score')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 7: Fraud Shield */}
          <div
            onClick={() => setActiveTab('scam-detection')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#D48C45] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center mb-3 group-hover:bg-[#D48C45] group-hover:text-white transition-colors">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#D48C45]">
                {t('tabScamDetection', 'Fraud Shield')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('footerHelplineText', 'Verify suspicious messages, unauthorized broker fees, and access verified directory.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#D48C45] group-hover:translate-x-1 transition-transform">
              <span>{t('actionVerifyLink', 'Verify SMS / Link')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 8: Nearest Support Centers */}
          <div
            onClick={() => setActiveTab('support-centers')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabSupportCenters', 'Support Centers')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleSupportCenters', 'Locate your District Industries Centre (DIC), CSC Seva Kendras, and Lead District Manager (LDM).')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('tabSupportCenters', 'Find Centers Near Me')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>

          {/* Card 9: AI Sahayak Assistant */}
          <div
            onClick={() => setActiveTab('ai-assistant')}
            className="group bg-white p-5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mb-3 group-hover:bg-[#4F6D44] group-hover:text-white transition-colors">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2D332A] group-hover:text-[#4F6D44]">
                {t('tabAIAssistant', 'AI Sahayak')}
              </h3>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">
                {t('stepSubtitleAIAssistant', 'Ask in any Indian language. Explains DPR preparation, subsidy lock-in rules, and bank loan steps.')}
              </p>
            </div>
            <div className="mt-4 flex items-center text-xs font-semibold text-[#4F6D44] group-hover:translate-x-1 transition-transform">
              <span>{t('tabAIAssistant', 'Start Multilingual Chat')}</span> <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Schemes Showcase */}
      <section className="bg-[#F7F6F2] border border-[#E0DED7] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-[#2D332A] font-serif">{t('stepTitleMatching', 'Top Central Government Flagship Schemes')}</h2>
            <p className="text-xs text-[#5C5952]">{t('stepSubtitleMatching', 'Verified official schemes with active subsidy disbursement quotas.')}</p>
          </div>
          <button
            onClick={() => setActiveTab('matching')}
            className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
          >
            {t('actionExploreSchemes', 'View All Schemes')} ({VERIFIED_SCHEMES.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {VERIFIED_SCHEMES.slice(0, 3).map((scheme) => {
            return (
              <div key={scheme.id} className="bg-white rounded-lg p-4 border border-[#E0DED7] flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44]">
                      {scheme.code}
                    </span>
                    <span className="text-xs font-bold text-[#D48C45]">
                      Up to {Math.max(...Object.values(scheme.subsidyRate).map(Number))}% Subsidy
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#2D332A] line-clamp-1">{scheme.name}</h3>
                  <p className="text-xs text-[#5C5952] mt-1 line-clamp-2">{scheme.shortSummary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
                  <span className="text-[#5C5952] font-medium">Max: ₹{(scheme.maxProjectCost / 100000).toFixed(0)}L</span>
                  <button
                    onClick={() => {
                      if (setSelectedSchemeForRoadmap) setSelectedSchemeForRoadmap(scheme);
                      setActiveTab('action-roadmap');
                    }}
                    className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
                  >
                    {t('actionViewRoadmap', 'Roadmap')} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
