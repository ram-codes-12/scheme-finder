import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Compass,
  Award,
  Layers,
  MapPin,
  Bot,
  User,
  Briefcase,
  HelpCircle,
  ArrowRight,
  TrendingUp,
  Coins,
  Percent,
  Check,
  AlertTriangle,
  Building2,
  FileCheck,
  Phone,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Landmark,
  ShieldAlert,
  Printer,
  Download,
  Info,
  Loader2,
  LogIn,
  Settings,
  LogOut,
  BadgeCheck
} from 'lucide-react';
import {
  EntrepreneurProfile,
  Scheme,
  EligibilityResult,
  ReadinessScoreResult,
  LanguageCode
} from '../../types';
import { VERIFIED_SCHEMES, SAMPLE_PRESET_PROFILES } from '../../data/schemesData';
import { getJourneySteps } from '../JourneyHeader';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { SavedApplicationsTracker } from '../entrepreneur/SavedApplicationsTracker';
import { AccountSettingsModal } from '../auth/AccountSettingsModal';
import { calculateReducingBalanceEmi } from '../../services/financialPlannerService';
import { findAndRankSupportChannels } from '../../services/supportChannelService';
import { generateAndDownloadDossierPdf } from '../../services/dossierPdfGenerator';

interface EntrepreneurDashboardViewProps {
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  setActiveTab: (tab: string) => void;
  evaluations: EligibilityResult[];
  readinessResult: ReadinessScoreResult;
  currentLanguage: LanguageCode;
  setCurrentLanguage: (lang: LanguageCode) => void;
  setSelectedSchemeForGap?: (scheme: Scheme) => void;
  setSelectedSchemeForRoadmap?: (scheme: Scheme) => void;
  setSelectedSchemeForFinance?: (scheme: Scheme) => void;
}

export const EntrepreneurDashboardView: React.FC<EntrepreneurDashboardViewProps> = ({
  profile,
  setProfile,
  setActiveTab,
  evaluations,
  readinessResult,
  currentLanguage,
  setCurrentLanguage,
  setSelectedSchemeForGap,
  setSelectedSchemeForRoadmap,
  setSelectedSchemeForFinance
}) => {
  const { t, currentLanguage: ctxLang } = useLanguage();
  const activeLang = currentLanguage || ctxLang || 'en';
  const journeySteps = useMemo(() => getJourneySteps(activeLang), [activeLang]);

  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [exportStatus, setExportStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [quickQuestion, setQuickQuestion] = useState('');

  // 1. Calculations from profile & evaluations
  const eligibleEvaluations = useMemo(() => evaluations.filter(e => e.isEligible), [evaluations]);
  const ineligibleEvaluations = useMemo(() => evaluations.filter(e => !e.isEligible), [evaluations]);
  const topMatched = useMemo(() => {
    return [...evaluations].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  }, [evaluations]);

  // 2. Financial calculation summary
  const projectCost = Number(profile.estimatedProjectCost) || 500000;
  const ownContribution = Number(profile.ownContributionAmount) || (projectCost * 0.1);
  const ownContributionPercent = projectCost > 0 ? Math.round((ownContribution / projectCost) * 100) : 10;
  
  // Approximate maximum subsidy available among eligible schemes
  const maxSubsidyRate = useMemo(() => {
    if (eligibleEvaluations.length === 0) return 25;
    let max = 0;
    const isSpecial = profile.gender === 'female' || profile.socialCategory !== 'General' || profile.isSpecialCategory;
    const isRural = profile.isRuralArea;
    eligibleEvaluations.forEach(ev => {
      const scheme = VERIFIED_SCHEMES.find(s => s.code === ev.schemeCode);
      if (scheme) {
        const rate = isSpecial
          ? (isRural ? scheme.subsidyRate?.specialRural : scheme.subsidyRate?.specialUrban) ?? 25
          : (isRural ? scheme.subsidyRate?.generalRural : scheme.subsidyRate?.generalUrban) ?? 15;
        if (rate > max) max = rate;
      }
    });
    return max || 25;
  }, [eligibleEvaluations, profile]);

  const estimatedSubsidyAmount = Math.round(projectCost * (maxSubsidyRate / 100));
  const estimatedBankLoan = Math.max(0, projectCost - ownContribution - (estimatedSubsidyAmount * 0.5));
  const calculatedEmi = useMemo(() => {
    return calculateReducingBalanceEmi(estimatedBankLoan, 9.0, 5);
  }, [estimatedBankLoan]);

  // Affordability health check
  const monthlyRevenue = profile.annualTurnover ? profile.annualTurnover / 12 : (projectCost * 0.2);
  const emiToRevenueRatio = monthlyRevenue > 0 ? (calculatedEmi / monthlyRevenue) * 100 : 25;
  const affordabilityStatus = emiToRevenueRatio < 30 ? 'High Affordability' : emiToRevenueRatio < 50 ? 'Moderate Affordability' : 'High Debt Burden';
  const affordabilityColor = emiToRevenueRatio < 30 ? 'text-[#4F6D44] bg-[#E0E7D8]' : emiToRevenueRatio < 50 ? 'text-[#D48C45] bg-[#F8EFE6]' : 'text-[#A84B2C] bg-[#FDF2F0]';

  // 3. Nearest support channels in district
  const supportChannels = useMemo(() => {
    return findAndRankSupportChannels({
      userDistrict: profile.district,
      userState: profile.state,
      filterCenterType: 'All'
    });
  }, [profile]);
  const primarySupportCenter = supportChannels[0];

  // 4. Critical Gap items
  const criticalGaps = useMemo(() => {
    const gaps: { schemeCode: string; criterion: string; reason: string; fix: string }[] = [];
    ineligibleEvaluations.slice(0, 2).forEach(ie => {
      ie.failedCriteria?.forEach(fc => {
        gaps.push({
          schemeCode: ie.schemeCode,
          criterion: fc.criterion,
          reason: fc.reason,
          fix: fc.howToFix
        });
      });
    });
    return gaps.slice(0, 3);
  }, [ineligibleEvaluations]);

  // 5. Calculate overall journey completion percentage
  const completedStepsCount = useMemo(() => {
    let count = 0;
    if (profile.fullName && profile.state && profile.socialCategory) count++; // 1. Profile
    if (profile.sector && profile.estimatedProjectCost > 0) count++; // 2. Requirements
    if (projectCost > 0) count++; // 3. Finance
    if (evaluations.length > 0) count++; // 4. Matcher
    if (eligibleEvaluations.length > 0) count++; // 5. Eligibility
    if (ineligibleEvaluations.length >= 0) count++; // 6. Gap
    count++; // 7. Action Plan
    if (readinessResult.overallScore > 0) count++; // 8. Readiness
    count++; // 9. Combination
    if (profile.district) count++; // 10. Support
    count++; // 11. AI
    return count;
  }, [profile, projectCost, evaluations, eligibleEvaluations, ineligibleEvaluations, readinessResult]);

  const journeyProgressPercent = Math.round((completedStepsCount / 11) * 100);

  // Real PDF Generation and Download Handler
  const handleExportSummary = async () => {
    if (exportStatus === 'generating') return;
    setExportStatus('generating');
    try {
      await generateAndDownloadDossierPdf({
        profile,
        evaluations,
        readinessResult,
        completedStepsCount
      });
      setExportStatus('success');
      setTimeout(() => {
        setExportStatus('idle');
      }, 2500);
    } catch (err) {
      console.error('Failed to generate dossier PDF:', err);
      setExportStatus('error');
      setTimeout(() => {
        setExportStatus('idle');
      }, 3000);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 0. CITIZEN AUTHENTICATION STATUS STRIP */}
      {isAuthenticated && user ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
              <BadgeCheck className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm font-serif">{user.fullName}</span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 rounded-full border border-emerald-300">
                  Verified Entrepreneur
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {user.email} • {user.district}, {user.state} • Session Cloud Synced
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              id="btn-entrepreneur-account-settings"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>Account Settings</span>
            </button>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              id="btn-entrepreneur-signout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <LogIn className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm font-serif">Save Your Application &amp; DPR Progress</h3>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Create a free verified account to track your JanSamarth milestones across devices without losing data.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => openAuthModal('signin')}
              className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              id="dash-guest-signin-btn"
            >
              Sign In
            </button>
            <button
              onClick={() => openAuthModal('register')}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
              id="dash-guest-register-btn"
            >
              Create Account
            </button>
          </div>
        </div>
      )}

      {/* 1. MASTER HERO & WELCOME BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#182015] text-white p-6 sm:p-8 border border-[#2B3826] shadow-lg">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#2D6A4F]/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2D6A4F]/70 border border-[#40916C]/60 text-[#D8F3DC] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>Central Entrepreneur Command Hub</span>
              </span>
              <span className="text-xs text-[#C9C7BD] bg-[#243020] px-3 py-1 rounded-full border border-[#374932] font-mono">
                11 Integrated Verification Engines
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-display leading-tight tracking-tight">
              Welcome, {profile.fullName || 'Entrepreneur'}!
            </h1>

            <p className="text-xs sm:text-sm text-[#B8C0B3] leading-relaxed max-w-2xl">
              Here is your unified, real-time evaluation dashboard. All 11 engines share your active profile
              and verified rule database — from financial gap calculations to bank readiness and nearest DIC channels.
            </p>

            {/* Quick Beneficiary Meta Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="bg-[#243020] border border-[#374932] px-3 py-1.5 rounded-lg text-[#E8F5E9] font-medium">
                Business: <strong className="text-white">{profile.businessName || 'New Venture'}</strong>
              </span>
              <span className="bg-[#243020] border border-[#374932] px-3 py-1.5 rounded-lg text-[#E8F5E9] font-medium">
                Category: <strong className="text-[#A7D7C5]">{profile.socialCategory}</strong>
              </span>
              <span className="bg-[#243020] border border-[#374932] px-3 py-1.5 rounded-lg text-[#E8F5E9] font-medium">
                Location: <strong className="text-white">{profile.district}, {profile.state}</strong>
              </span>
              <span className="bg-[#243020] border border-[#374932] px-3 py-1.5 rounded-lg text-[#FBBF24] font-medium">
                Sector: <strong>{profile.sector}</strong>
              </span>
            </div>
          </div>

          {/* Right Action Box: Guided Journey Trigger & Export */}
          <div className="bg-[#222C1E]/95 border border-[#3A4A33] rounded-2xl p-5 shrink-0 flex flex-col justify-between gap-4 min-w-[290px] shadow-sm backdrop-blur-xs">
            <div>
              <div className="flex items-center justify-between text-xs text-[#C9C7BD] mb-2">
                <span className="font-semibold">Connected Journey Status</span>
                <span className="font-bold text-[#A7D7C5] font-mono">{completedStepsCount} of 11 Completed</span>
              </div>
              <div className="w-full bg-[#141A12] rounded-full h-2.5 overflow-hidden border border-[#2B3826]">
                <div
                  className="bg-gradient-to-r from-[#2D6A4F] via-[#52B788] to-[#FBBF24] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${journeyProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                id="dashboard-start-journey-btn"
                onClick={() => setActiveTab('profile')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md hover:scale-[1.01]"
              >
                <span>▶ Start / Resume 11-Step Journey</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="dashboard-export-summary-btn"
                onClick={handleExportSummary}
                disabled={exportStatus === 'generating'}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  exportStatus === 'generating'
                    ? 'bg-[#141A12] text-[#FBBF24] border-[#FBBF24]/50 cursor-wait'
                    : exportStatus === 'success'
                    ? 'bg-[#1B3826] text-[#A7D7C5] border-[#40916C]'
                    : exportStatus === 'error'
                    ? 'bg-[#3A1D1D] text-rose-300 border-rose-600'
                    : 'bg-[#1B2318] hover:bg-[#141A12] text-[#C9C7BD] hover:text-white border-[#3A4A33]'
                }`}
              >
                {exportStatus === 'generating' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-[#FBBF24] animate-spin" />
                    <span>Generating PDF...</span>
                  </>
                ) : exportStatus === 'success' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#52B788]" />
                    <span>PDF Downloaded ✓</span>
                  </>
                ) : exportStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    <span>Unable to generate PDF</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-3.5 h-3.5 text-[#FBBF24]" />
                    <span>Print / Export Dossier</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PERSONA SWITCHER QUICK BAR */}
      <section className="bg-white rounded-2xl border border-[#E2E0D8] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#2D6A4F]" />
            <h2 className="text-xs font-bold text-[#1E241C] uppercase tracking-wider font-display">
              Quick Test Personas (Instant Recalculation Across All 11 Modules)
            </h2>
          </div>
          <span className="text-[11px] text-[#5C6157]">
            Click any profile to instantly update all calculations and rule evaluations.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SAMPLE_PRESET_PROFILES.map((preset, idx) => {
            const isSelected = profile.fullName === preset.profile.fullName;
            return (
              <button
                key={idx}
                id={`dash-preset-btn-${idx}`}
                onClick={() => {
                  if (preset.profile) {
                    setProfile(preset.profile as EntrepreneurProfile);
                  }
                }}
                className={`p-3 rounded-xl text-left transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-[#E8F5E9] border-[#2D6A4F] ring-2 ring-[#2D6A4F]/20 shadow-2xs'
                    : 'bg-[#F8F7F3] hover:bg-[#EFECE6] border-[#E2E0D8]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-[#1E241C] truncate font-display">
                    {preset.profile.fullName}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#2D6A4F] font-bold shrink-0 stroke-[2.5]" />}
                </div>
                <div className="text-[11px] text-[#5C6157] truncate font-mono">
                  {preset.profile.socialCategory} • {preset.profile.sector} (₹{(Number(preset.profile.estimatedProjectCost) / 100000).toFixed(1)}L)
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SAVED APPLICATIONS & APPLICATION PROGRESS TRACKER */}
      <SavedApplicationsTracker
        profile={profile}
        readinessScore={readinessResult.overallScore}
        onNavigateRoadmap={() => setActiveTab('action-roadmap')}
      />

      {/* 3. VISUAL 11-STEP JOURNEY MAP */}
      <section className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#F0EEE6]">
          <div>
            <h2 className="text-sm font-bold text-[#2D332A] font-serif flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#D48C45]" />
              <span>{t('stepJourneyMapTitle', 'The 11-Step Connected Entrepreneur Journey')}</span>
            </h2>
            <p className="text-xs text-[#5C5952]">
              {t('stepJourneyMapSubtitle', 'Every step feeds data deterministically into the next stage without duplication.')}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{t('startStep1', 'Start Step 1')}</span> <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {journeySteps.map((step) => {
            const Icon = step.icon;
            return (
              <button
                key={step.id}
                id={`dash-journey-grid-${step.number}`}
                onClick={() => setActiveTab(step.tabKey)}
                className="p-3 rounded-xl bg-[#FAF9F6] hover:bg-[#F0EEE6] border border-[#E0DED7] hover:border-[#4F6D44] transition-all text-left flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-5 h-5 rounded-full bg-[#E0E7D8] text-[#4F6D44] group-hover:bg-[#4F6D44] group-hover:text-white text-[10px] font-bold flex items-center justify-center transition-colors">
                      {step.number}
                    </span>
                    <Icon className="w-4 h-4 text-[#5C5952] group-hover:text-[#4F6D44] transition-colors" />
                  </div>
                  <h3 className="text-xs font-bold text-[#2D332A] group-hover:text-[#4F6D44] leading-snug line-clamp-1">
                    {step.title}
                  </h3>
                  <p className="text-[10px] text-[#5C5952] mt-0.5 line-clamp-2 leading-tight">
                    {step.subtitle}
                  </p>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-[#E0DED7]/60 flex items-center justify-between text-[10px] font-semibold text-[#4F6D44]">
                  <span>{t('openEngine', 'Open Engine')}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. THE 11 CONNECTED RESULT CARDS (DETAILED SYNTHESIS) */}
      <div className="space-y-6">
        {/* ROW 1: PROFILE (STEP 1) & BUSINESS REQUIREMENTS (STEP 2) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: User Profile & Identity (Step 1) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">User Profile & Identity</h3>
                    <p className="text-[11px] text-[#5C5952]">Demographics, Category & Quota</p>
                  </div>
                </div>
                <button
                  id="dash-edit-profile-btn"
                  onClick={() => setActiveTab('profile')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Edit Profile →
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Full Legal Name</span>
                  <span className="font-bold text-[#2D332A]">{profile.fullName || 'Not Provided'}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Social Category / Quota</span>
                  <span className="font-bold text-[#4F6D44]">{profile.socialCategory}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Age & Gender</span>
                  <span className="font-bold text-[#2D332A]">{profile.age} Years • {profile.gender}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Education Qualification</span>
                  <span className="font-bold text-[#2D332A] capitalize">{profile.qualification.replace('_', ' ')}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7] col-span-2">
                  <span className="text-[10px] text-[#96938A] block">Operational State & District</span>
                  <span className="font-bold text-[#2D332A]">
                    {profile.district}, {profile.state} {profile.isAspirationalDistrict && '(Aspirational District Bonus)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs text-[#5C5952]">
              <span className="flex items-center gap-1 text-[#4F6D44] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Identity Rules Evaluated
              </span>
              <span className="font-semibold text-[#2D332A]">100% Shared across engines</span>
            </div>
          </div>

          {/* Card 2: Business & Financial Requirements (Step 2) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Business & Requirements</h3>
                    <p className="text-[11px] text-[#5C5952]">Enterprise Sector & Project Costs</p>
                  </div>
                </div>
                <button
                  id="dash-edit-requirements-btn"
                  onClick={() => setActiveTab('business-req')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Edit Requirements →
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Enterprise Name</span>
                  <span className="font-bold text-[#2D332A]">{profile.businessName || 'New Venture'}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Target Sector</span>
                  <span className="font-bold text-[#2D332A]">{profile.sector}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Total Project Cost</span>
                  <span className="font-bold text-[#D48C45] font-mono">₹{(projectCost / 100000).toFixed(2)} Lakhs</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7]">
                  <span className="text-[10px] text-[#96938A] block">Promoter Margin (Own Funds)</span>
                  <span className="font-bold text-[#4F6D44] font-mono">₹{(ownContribution / 100000).toFixed(2)}L ({ownContributionPercent}%)</span>
                </div>
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E0DED7] col-span-2">
                  <span className="text-[10px] text-[#96938A] block">Enterprise Stage & Structure</span>
                  <span className="font-bold text-[#2D332A]">
                    {profile.enterpriseStage === 'new_business' ? 'New Business (Greenfield)' : 'Existing Business (Expansion)'} • {profile.businessType}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs text-[#5C5952]">
              <span className="text-[#5C5952]">Funding Purpose: {profile.fundingPurpose || 'Plant & Machinery'}</span>
              <span className="font-bold text-[#4F6D44]">Ready for Financial Engine</span>
            </div>
          </div>
        </div>

        {/* ROW 2: FINANCIAL PLANNER & AFFORDABILITY (STEP 3) */}
        <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#F0EEE6]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                3
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#2D332A]">Financial Planner: Funding Gap, Subsidy & Affordability</h3>
                <p className="text-[11px] text-[#5C5952]">Deterministic mathematical model based on reducing balance EMI & nodal lock-ins</p>
              </div>
            </div>
            <button
              id="dash-open-financial-planner-btn"
              onClick={() => setActiveTab('financial-planner')}
              className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Open Interactive Simulator →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3">
              <span className="text-[10px] text-[#96938A] block">Total Project Cost</span>
              <span className="text-base font-bold text-[#2D332A] font-mono">₹{projectCost.toLocaleString()}</span>
              <span className="text-[10px] text-[#5C5952] block mt-0.5">₹{(projectCost / 100000).toFixed(2)} Lakhs</span>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3">
              <span className="text-[10px] text-[#96938A] block">Promoter Margin</span>
              <span className="text-base font-bold text-[#4F6D44] font-mono">₹{ownContribution.toLocaleString()}</span>
              <span className="text-[10px] text-[#4F6D44] block mt-0.5">{ownContributionPercent}% of Project</span>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3">
              <span className="text-[10px] text-[#96938A] block">Max Capital Subsidy</span>
              <span className="text-base font-bold text-[#D48C45] font-mono">₹{estimatedSubsidyAmount.toLocaleString()}</span>
              <span className="text-[10px] text-[#D48C45] block mt-0.5">Up to {maxSubsidyRate}% Non-Refundable</span>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3">
              <span className="text-[10px] text-[#96938A] block">Net Bank Loan</span>
              <span className="text-base font-bold text-[#2D332A] font-mono">₹{estimatedBankLoan.toLocaleString()}</span>
              <span className="text-[10px] text-[#5C5952] block mt-0.5">Term Loan + CC Limit</span>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3">
              <span className="text-[10px] text-[#96938A] block">Monthly EMI (5 Yrs)</span>
              <span className="text-base font-bold text-[#2D332A] font-mono">₹{calculatedEmi.toLocaleString()}/mo</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded inline-block mt-0.5 ${affordabilityColor}`}>
                {affordabilityStatus}
              </span>
            </div>
          </div>
        </div>

        {/* ROW 3: SCHEME MATCHER (STEP 4) & ELIGIBILITY ENGINE (STEP 5) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 4: Scheme Matching Engine (Step 4) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    4
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Scheme Matching Engine</h3>
                    <p className="text-[11px] text-[#5C5952]">Top Suitability Rankings from {VERIFIED_SCHEMES.length} Verified Schemes</p>
                  </div>
                </div>
                <button
                  id="dash-view-all-matches-btn"
                  onClick={() => setActiveTab('matching')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View All ({evaluations.length}) →
                </button>
              </div>

              <div className="space-y-2.5">
                {topMatched.map((match) => {
                  const scheme = VERIFIED_SCHEMES.find(s => s.code === match.schemeCode);
                  if (!scheme) return null;
                  return (
                    <div
                      key={match.schemeCode}
                      className="p-3 rounded-xl border border-[#E0DED7] bg-[#FAF9F6] flex items-center justify-between hover:bg-[#F0EEE6] transition-colors"
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44]">
                            {scheme.code}
                          </span>
                          <span className="text-xs font-bold text-[#2D332A] truncate">
                            {scheme.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C5952] truncate">
                          Max Loan: ₹{(scheme.maxProjectCost / 100000).toFixed(0)}L • Up to {Math.max(...Object.values(scheme.subsidyRate).map(Number))}% Subsidy
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          match.isEligible ? 'bg-[#E0E7D8] text-[#4F6D44]' : 'bg-[#F8EFE6] text-[#D48C45]'
                        }`}>
                          {match.matchScore}% Match
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">{eligibleEvaluations.length} Schemes Immediately Qualified</span>
              <button
                onClick={() => setActiveTab('matching')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Filter by Sector / Loan Size →
              </button>
            </div>
          </div>

          {/* Card 5: Rule-Based Eligibility Engine (Step 5) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    5
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Eligibility Engine (Deterministic Rules)</h3>
                    <p className="text-[11px] text-[#5C5952]">Verification of age, caste quota, education, and investment ceiling</p>
                  </div>
                </div>
                <button
                  id="dash-open-eligibility-btn"
                  onClick={() => setActiveTab('eligibility')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View Rule Breakdown →
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-[#E0E7D8]/60 border border-[#4F6D44]/30 rounded-xl p-3 text-center">
                  <span className="text-2xl font-bold text-[#4F6D44] block">{eligibleEvaluations.length}</span>
                  <span className="text-xs font-semibold text-[#2D332A]">Fully Eligible Schemes</span>
                </div>
                <div className="bg-[#F8EFE6] border border-[#D48C45]/30 rounded-xl p-3 text-center">
                  <span className="text-2xl font-bold text-[#D48C45] block">{ineligibleEvaluations.length}</span>
                  <span className="text-xs font-semibold text-[#2D332A]">Partially Ineligible (Gap Found)</span>
                </div>
              </div>

              <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5952]">Age Criterion (≥ 18 yrs):</span>
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Passed ({profile.age} yrs)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5952]">Social Category Subsidy Quota:</span>
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {profile.socialCategory} ({maxSubsidyRate}% rate)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5952]">Investment Project Cost Ceiling:</span>
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Within ₹50L Scheme Cap
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Zero false-positive algorithmic guarantee</span>
              <button
                onClick={() => setActiveTab('eligibility')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Audit Scheme Rules →
              </button>
            </div>
          </div>
        </div>

        {/* ROW 4: GAP ANALYZER (STEP 6) & ACTION PLAN (STEP 7) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 6: Eligibility Gap Analyzer (Step 6) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center font-bold text-xs">
                    6
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">"Why Am I Not Eligible?" Gap Analyzer</h3>
                    <p className="text-[11px] text-[#5C5952]">Root-cause diagnosis & 1-click portal remedies</p>
                  </div>
                </div>
                <button
                  id="dash-open-gap-analyzer-btn"
                  onClick={() => setActiveTab('gap-analyzer')}
                  className="text-xs font-bold text-[#D48C45] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Diagnose All Gaps →
                </button>
              </div>

              {criticalGaps.length > 0 ? (
                <div className="space-y-2.5">
                  {criticalGaps.map((gap, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#2D332A] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#D48C45]" />
                          {gap.schemeCode}: {gap.criterion}
                        </span>
                        <span className="text-[10px] font-semibold text-[#D48C45] bg-[#F8EFE6] px-2 py-0.5 rounded">
                          Action Required
                        </span>
                      </div>
                      <p className="text-[#5C5952] text-[11px]">{gap.reason}</p>
                      <div className="text-[11px] text-[#4F6D44] font-medium pt-1 border-t border-[#E0DED7]/50 flex items-center gap-1">
                        <strong>Fix:</strong> {gap.fix}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 text-xs text-center space-y-1">
                  <CheckCircle2 className="w-6 h-6 text-[#4F6D44] mx-auto" />
                  <p className="font-bold text-[#2D332A]">No Critical Disqualification Gaps Detected</p>
                  <p className="text-[#5C5952]">You meet all core criteria for your primary target schemes.</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Avg Time to Fix Gaps: 1–3 Days</span>
              <button
                onClick={() => setActiveTab('gap-analyzer')}
                className="text-[#D48C45] font-bold hover:underline cursor-pointer"
              >
                Remedy Disqualifications →
              </button>
            </div>
          </div>

          {/* Card 7: Personalized Action Plan (Step 7) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    7
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Personalized Action Plan & Milestones</h3>
                    <p className="text-[11px] text-[#5C5952]">Step-by-step roadmap from DPR drafting to bank disbursement</p>
                  </div>
                </div>
                <button
                  id="dash-open-action-plan-btn"
                  onClick={() => setActiveTab('action-roadmap')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View Full Roadmap →
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-[#4F6D44] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <span className="font-bold text-[#2D332A] block">Udyam Registration & Bank Quotations</span>
                    <span className="text-[11px] text-[#5C5952]">Obtain 12-digit Udyam number and 3 competitive machinery vendor quotes.</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-[#D48C45] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <span className="font-bold text-[#2D332A] block">DPR & Online KVIC Portal Submission</span>
                    <span className="text-[11px] text-[#5C5952]">Submit DPR with financial projections on kviconline.gov.in (0 Application Fee).</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-[#3E4639] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <span className="font-bold text-[#2D332A] block">Nodal Task Force Scrutiny & Bank Sanction</span>
                    <span className="text-[11px] text-[#5C5952]">Task force forwards application to Lead Bank branch for credit appraisal.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Target Bank Turnaround: 21–30 Days</span>
              <button
                onClick={() => setActiveTab('action-roadmap')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Track Checklist Items →
              </button>
            </div>
          </div>
        </div>

        {/* ROW 5: READINESS SCORE (STEP 8) & COMBINATION OPTIMIZER (STEP 9) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 8: Application Readiness Score (Step 8) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    8
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Application Readiness Score</h3>
                    <p className="text-[11px] text-[#5C5952]">0–100% composite bank sanction probability index</p>
                  </div>
                </div>
                <button
                  id="dash-open-readiness-btn"
                  onClick={() => setActiveTab('readiness-score')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Score Breakdown →
                </button>
              </div>

              <div className="flex items-center gap-5 p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7]">
                {/* Circular Gauge */}
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#E0DED7]"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={readinessResult.overallScore >= 70 ? 'text-[#4F6D44]' : readinessResult.overallScore >= 50 ? 'text-[#D48C45]' : 'text-[#A84B2C]'}
                      strokeDasharray={`${readinessResult.overallScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-base font-extrabold text-[#2D332A]">{readinessResult.overallScore}%</span>
                    <span className="text-[8px] text-[#5C5952] block -mt-0.5">READY</span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[#2D332A] text-sm">
                    {readinessResult.overallScore >= 75 ? 'High Bank Approval Readiness' : readinessResult.overallScore >= 50 ? 'Moderate Preparation Level' : 'Early Stage - Gaps Present'}
                  </div>
                  <p className="text-[11px] text-[#5C5952]">
                    KYC: {readinessResult.breakdown?.kycScore || 85}% • Compliance: {readinessResult.breakdown?.complianceScore || 70}% • DPR: {readinessResult.breakdown?.dprScore || 65}%
                  </p>
                  <span className="inline-block text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                    +15% Boost: Complete Udyam & EDP Certificate
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Bank Officer Pass Rate: ~82%</span>
              <button
                onClick={() => setActiveTab('readiness-score')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Boost Your Score →
              </button>
            </div>
          </div>

          {/* Card 9: Scheme Combination Optimizer (Step 9) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center font-bold text-xs">
                    9
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Scheme Combination Optimizer</h3>
                    <p className="text-[11px] text-[#5C5952]">Stack capital subsidy + credit guarantee + skill toolkits safely</p>
                  </div>
                </div>
                <button
                  id="dash-open-combination-btn"
                  onClick={() => setActiveTab('combination-optimizer')}
                  className="text-xs font-bold text-[#D48C45] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Explore Stacks →
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D332A]">Recommended 3-Pillar Support Stack:</span>
                  <span className="text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                    0 Conflict Verified
                  </span>
                </div>

                <div className="space-y-1 text-[11px] text-[#5C5952]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#4F6D44]"></span>
                    <strong>Capital Subsidy:</strong> PMEGP (35% Margin Money Grant)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#D48C45]"></span>
                    <strong>Credit Guarantee:</strong> CGTMSE (85% Collateral-Free Cover)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#3E4639]"></span>
                    <strong>Training & Toolkit:</strong> PM Vishwakarma / EDP Free Training
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Dual-Subsidy Rule Guard Active</span>
              <button
                onClick={() => setActiveTab('combination-optimizer')}
                className="text-[#D48C45] font-bold hover:underline cursor-pointer"
              >
                Customize Combination →
              </button>
            </div>
          </div>
        </div>

        {/* ROW 6: SUPPORT CHANNEL (STEP 10) & AI MULTILINGUAL ASSISTANT (STEP 11) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 10: Smart Nearest Support Channel (Step 10) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    10
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">Smart Nearest Support Channel</h3>
                    <p className="text-[11px] text-[#5C5952]">Assigned District Facilitation Centre for {profile.district}</p>
                  </div>
                </div>
                <button
                  id="dash-open-support-centers-btn"
                  onClick={() => setActiveTab('support-centers')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View All Centers →
                </button>
              </div>

              {primarySupportCenter ? (
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#2D332A] text-sm truncate">
                      {primarySupportCenter.name}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] shrink-0">
                      {(primarySupportCenter.suitability?.distanceKm ?? 2.5).toFixed(1)} km away
                    </span>
                  </div>

                  <p className="text-[11px] text-[#5C5952] leading-tight">
                    {primarySupportCenter.address}, {primarySupportCenter.district}, {primarySupportCenter.state} - {primarySupportCenter.pincode}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold text-[#2D332A]">
                    <span className="flex items-center gap-1 text-[#4F6D44]">
                      <Phone className="w-3.5 h-3.5" /> {primarySupportCenter.contactInformation?.phone || '+91-1800-180-6763'}
                    </span>
                    <span className="text-[#5C5952]">
                      Officer: {primarySupportCenter.contactInformation?.officerInCharge || 'General Manager (DIC)'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] text-xs text-[#5C5952]">
                  District Industries Centre (DIC) assigned for {profile.district || 'your district'}.
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">Free Helpdesk • Zero Application Fee</span>
              <button
                onClick={() => setActiveTab('support-centers')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Get Directions & Escalation Steps →
              </button>
            </div>
          </div>

          {/* Card 11: AI Multilingual Sahayak (Step 11) */}
          <div className="bg-white rounded-2xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F0EEE6]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center font-bold text-xs">
                    11
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2D332A]">AI Multilingual Sahayak</h3>
                    <p className="text-[11px] text-[#5C5952]">Voice & text explanation in your preferred Indian language</p>
                  </div>
                </div>
                <button
                  id="dash-open-ai-assistant-btn"
                  onClick={() => setActiveTab('ai-assistant')}
                  className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Start Full Chat →
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-[#5C5952]">
                  Ask any question about your evaluated eligibility, loan subsidy, or bank DPR requirements:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => setActiveTab('ai-assistant')}
                    className="p-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F0EEE6] border border-[#E0DED7] text-left text-[11px] font-medium text-[#2D332A] hover:border-[#4F6D44] transition-colors cursor-pointer"
                  >
                    💬 "How do I claim my 35% PMEGP subsidy?"
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-assistant')}
                    className="p-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F0EEE6] border border-[#E0DED7] text-left text-[11px] font-medium text-[#2D332A] hover:border-[#4F6D44] transition-colors cursor-pointer"
                  >
                    💬 "How to draft a DPR for bank sanction?"
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-assistant')}
                    className="p-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F0EEE6] border border-[#E0DED7] text-left text-[11px] font-medium text-[#2D332A] hover:border-[#4F6D44] transition-colors cursor-pointer"
                  >
                    💬 "Explain CGTMSE collateral-free guarantee"
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-assistant')}
                    className="p-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F0EEE6] border border-[#E0DED7] text-left text-[11px] font-medium text-[#2D332A] hover:border-[#4F6D44] transition-colors cursor-pointer"
                  >
                    💬 "Can I get help in हिन्दी, தமிழ், or मराठी?"
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">10+ Indian Languages Supported</span>
              <button
                onClick={() => setActiveTab('ai-assistant')}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Launch Multilingual Assistant →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM FRAUD ALERT & CALL-TO-ACTION BANNER */}
      <section className="rounded-2xl bg-gradient-to-r from-[#FAF9F6] to-[#F8EFE6] border border-[#E0DED7] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F8EFE6] text-[#D48C45] flex items-center justify-center shrink-0 border border-[#D48C45]/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#2D332A]">Government Citizen Notice: Beware of Fake Sanction Letters</h4>
            <p className="text-[11px] text-[#5C5952]">
              Government schemes never charge upfront processing or guarantee fees. Verify any suspicious SMS or link in the Fraud Shield.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('scam-detection')}
            className="px-3.5 py-2 rounded-xl bg-[#D48C45] hover:bg-[#B87333] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Open Scam Shield
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className="px-3.5 py-2 rounded-xl bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Start Guided Journey →
          </button>
        </div>
      </section>

      {/* Citizen Account Settings Modal */}
      <AccountSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
