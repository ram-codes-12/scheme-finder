import React, { useState, useMemo } from 'react';
import {
  Layers,
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  Sparkles,
  Info,
  ArrowRight,
  TrendingUp,
  Percent,
  Coins,
  GraduationCap,
  Wrench,
  Megaphone,
  Users,
  FileCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Calendar,
  Building,
  RefreshCw,
  Sliders,
  ChevronRight,
  ExternalLink,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import {
  Scheme,
  EntrepreneurProfile,
  SchemeCompatibilityStatus,
  SupportDimensionType,
  EvaluatedSupportPlan,
  SequencedRoadmapStep
} from '../../types';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import {
  SCHEME_SUPPORT_OFFERINGS,
  PAIRWISE_COMPATIBILITY_DATABASE,
  evaluateBundleCompatibility,
  calculateSupportCoverage,
  generateSequencedRoadmap,
  evaluateSupportPlan,
  optimizeSupportCombinations
} from '../../services/combinationOptimizerService';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';

interface CombinationOptimizerViewProps {
  profile: EntrepreneurProfile;
  setActiveTab: (tab: string) => void;
}

export const CombinationOptimizerView: React.FC<CombinationOptimizerViewProps> = ({
  profile,
  setActiveTab
}) => {
  // Active custom selected schemes in sandbox
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['PMEGP', 'CGTMSE']);
  // Support dimension filter
  const [activeDimensionFilter, setActiveDimensionFilter] = useState<string>('all');
  // Selected bundle for detailed modal or drawer view
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  // Search query for pairwise database
  const [pairSearchQuery, setPairSearchQuery] = useState<string>('');
  const [pairFilterStatus, setPairFilterStatus] = useState<string>('all');

  // Run full optimization analysis
  const optimization = useMemo(() => {
    return optimizeSupportCombinations(profile, VERIFIED_SCHEMES);
  }, [profile]);

  const bestPlan = optimization.bestRecommendedPlan;

  // Real-time custom sandbox evaluation
  const customPlan = useMemo(() => {
    return evaluateSupportPlan(selectedCodes, profile, VERIFIED_SCHEMES);
  }, [selectedCodes, profile]);

  const handleToggleScheme = (code: string) => {
    if (selectedCodes.includes(code)) {
      if (selectedCodes.length > 1) {
        setSelectedCodes(selectedCodes.filter(c => c !== code));
      }
    } else {
      if (selectedCodes.length < 5) {
        setSelectedCodes([...selectedCodes, code]);
      }
    }
  };

  const handleLoadPlan = (codes: string[]) => {
    setSelectedCodes(codes);
    // Scroll smoothly to sandbox
    const el = document.getElementById('combination-sandbox-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filtered schemes based on support dimension
  const filteredSchemesForSandbox = useMemo(() => {
    if (activeDimensionFilter === 'all') return VERIFIED_SCHEMES;
    return VERIFIED_SCHEMES.filter(scheme => {
      const caps = SCHEME_SUPPORT_OFFERINGS[scheme.code];
      if (!caps) return false;
      if (activeDimensionFilter === 'loan') return caps.hasLoan;
      if (activeDimensionFilter === 'subsidy') return caps.hasSubsidy;
      if (activeDimensionFilter === 'training') return caps.hasTraining;
      if (activeDimensionFilter === 'equipment') return caps.hasEquipmentSupport;
      if (activeDimensionFilter === 'marketing') return caps.hasMarketingSupport;
      if (activeDimensionFilter === 'mentorship') return caps.hasMentorship;
      return true;
    });
  }, [activeDimensionFilter]);

  // Filtered Pairwise database records
  const filteredPairRecords = useMemo(() => {
    const q = (pairSearchQuery || '').toLowerCase().trim();
    return PAIRWISE_COMPATIBILITY_DATABASE.filter(rec => {
      const matchesSearch =
        !q ||
        (rec.schemeA || '').toLowerCase().includes(q) ||
        (rec.schemeB || '').toLowerCase().includes(q) ||
        (rec.reason || '').toLowerCase().includes(q) ||
        (rec.ruleSource || '').toLowerCase().includes(q);
      
      const matchesStatus =
        pairFilterStatus === 'all' || rec.status === pairFilterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [pairSearchQuery, pairFilterStatus]);

  const renderStatusBadge = (status: SchemeCompatibilityStatus) => {
    if (status === 'CAN_COMBINE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Can Potentially Be Combined
        </span>
      );
    } else if (status === 'REQUIRES_VERIFICATION') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FBF0D9] text-[#B87333] border border-[#D48C45]/40">
          <HelpCircle className="w-3.5 h-3.5 text-[#B87333]" />
          Requires Further Verification
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FCE8E6] text-[#C53929] border border-[#C53929]/30">
          <XCircle className="w-3.5 h-3.5" />
          Cannot Be Combined
        </span>
      );
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="combination-optimizer"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Header Bar */}
      <div id="optimizer-header-card" className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="p-2.5 rounded-xl bg-[#E0E7D8] text-[#4F6D44] shrink-0 mt-0.5">
              <Layers className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[#2D332A] font-serif">Scheme Combination Optimizer</h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#4F6D44] border border-[#E0DED7]">
                  Multi-Support Stacking Engine
                </span>
              </div>
              <p className="text-sm text-[#5C5952] mt-1 max-w-3xl leading-relaxed">
                Analyze how loans, subsidies, skill training, equipment grants, marketing linkages, and mentorship complement each other. Verify statutory compatibility and generate a phased step-by-step roadmap.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="goto-financial-planner-btn"
              onClick={() => setActiveTab('financial-planner')}
              className="px-3.5 py-2 text-xs font-semibold text-[#4F6D44] bg-[#E0E7D8]/60 hover:bg-[#E0E7D8] rounded-lg border border-[#4F6D44]/30 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Coins className="w-4 h-4" />
              <span>Financial Planner</span>
            </button>
            <button
              id="goto-gap-analyzer-btn"
              onClick={() => setActiveTab('gap-analyzer')}
              className="px-3.5 py-2 text-xs font-semibold text-[#5C5952] bg-[#FAF9F6] hover:bg-[#F0EEE6] rounded-lg border border-[#E0DED7] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Gap Analyzer</span>
            </button>
          </div>
        </div>

        {/* 6 Support Pillars Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-6 pt-5 border-t border-[#E0DED7]">
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <Coins className="w-4 h-4 text-[#4F6D44] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">1. Loan</span>
            <span className="text-[10px] text-[#5C5952]">Institutional Term & CC</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <Percent className="w-4 h-4 text-[#D48C45] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">2. Subsidy</span>
            <span className="text-[10px] text-[#5C5952]">15% - 50% Capital Grant</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <GraduationCap className="w-4 h-4 text-[#2E6F40] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">3. Training</span>
            <span className="text-[10px] text-[#5C5952]">EDP & Skill Certification</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <Wrench className="w-4 h-4 text-[#4A5D4E] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">4. Equipment</span>
            <span className="text-[10px] text-[#5C5952]">Machinery & Toolkits</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <Megaphone className="w-4 h-4 text-[#9C5A24] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">5. Marketing</span>
            <span className="text-[10px] text-[#5C5952]">ODOP & GeM Tenders</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] text-center">
            <Users className="w-4 h-4 text-[#3E5635] mx-auto mb-1" />
            <span className="text-[11px] font-bold text-[#2D332A] block">6. Mentorship</span>
            <span className="text-[10px] text-[#5C5952]">DIC & DRP Handholding</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: RECOMMENDED BEST SUPPORT PLAN HERO */}
      {bestPlan && (
        <div id="recommended-best-plan-card" className="bg-white rounded-xl border-2 border-[#4F6D44] p-6 lg:p-8 shadow-sm relative overflow-hidden">
          {/* Top highlight ribbon */}
          <div className="absolute top-0 right-0 bg-[#4F6D44] text-white px-5 py-1.5 rounded-bl-xl text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#FBF0D9]" />
            Recommended Best Support Plan for Your Profile
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] font-mono">
                  Rank #{bestPlan.recommendationRank} Optimal Strategy
                </span>
                {renderStatusBadge(bestPlan.compatibilityStatus)}
              </div>
              <h2 className="text-2xl font-bold text-[#2D332A] font-serif">{bestPlan.title}</h2>
              <p className="text-sm font-semibold text-[#4F6D44] mt-1">{bestPlan.strategyName}</p>
              <p className="text-xs text-[#5C5952] mt-1 leading-relaxed">{bestPlan.tagline}</p>
            </div>

            {/* Coverage Summary Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E0DED7]">
                <div className="flex items-center justify-between text-[#5C5952] mb-1">
                  <span className="text-[11px] font-semibold">1. Funding Coverage</span>
                  <Coins className="w-3.5 h-3.5 text-[#4F6D44]" />
                </div>
                <div className="text-lg font-bold font-mono text-[#4F6D44]">
                  {bestPlan.coverage.fundingCoveragePercent}%
                </div>
                <span className="text-[10px] text-[#5C5952] block mt-0.5">
                  ₹{(bestPlan.coverage.maxLoanAccessible / 100000).toFixed(1)}L Loan • ₹{(bestPlan.coverage.maxSubsidyAccessible / 100000).toFixed(1)}L Subsidy
                </span>
              </div>

              <div className="bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E0DED7]">
                <div className="flex items-center justify-between text-[#5C5952] mb-1">
                  <span className="text-[11px] font-semibold">2. Training Coverage</span>
                  <GraduationCap className="w-3.5 h-3.5 text-[#2E6F40]" />
                </div>
                <div className="text-lg font-bold font-mono text-[#2E6F40]">
                  {bestPlan.coverage.trainingCoveragePercent}%
                </div>
                <span className="text-[10px] text-[#5C5952] block mt-0.5 line-clamp-1">
                  {bestPlan.coverage.trainingProgramsIncluded[0]?.split(':')[1] || 'Mandatory EDP Covered'}
                </span>
              </div>

              <div className="bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E0DED7]">
                <div className="flex items-center justify-between text-[#5C5952] mb-1">
                  <span className="text-[11px] font-semibold">3. Equipment Coverage</span>
                  <Wrench className="w-3.5 h-3.5 text-[#D48C45]" />
                </div>
                <div className="text-lg font-bold font-mono text-[#D48C45]">
                  {bestPlan.coverage.equipmentCoveragePercent}%
                </div>
                <span className="text-[10px] text-[#5C5952] block mt-0.5 line-clamp-1">
                  {bestPlan.coverage.equipmentBenefitsIncluded[0]?.split(':')[1] || 'Plant/Tools Subsidized'}
                </span>
              </div>

              <div className="bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E0DED7]">
                <div className="flex items-center justify-between text-[#5C5952] mb-1">
                  <span className="text-[11px] font-semibold">4. Other Needs Coverage</span>
                  <Megaphone className="w-3.5 h-3.5 text-[#3E5635]" />
                </div>
                <div className="text-lg font-bold font-mono text-[#3E5635]">
                  {bestPlan.coverage.marketingCoveragePercent > 0 || bestPlan.coverage.mentorshipCoveragePercent > 0 ? '100%' : '50%'}
                </div>
                <span className="text-[10px] text-[#5C5952] block mt-0.5">
                  Marketing & Mentorship Linkage
                </span>
              </div>
            </div>

            {/* Stepped Sequenced Roadmap Display */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#4F6D44]" />
                  <span>Sequenced Implementation Roadmap (Recommended Order)</span>
                </h3>
                <span className="text-xs text-[#5C5952]">Phased Execution to Prevent Rejections</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {bestPlan.roadmap.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white font-bold text-xs flex items-center justify-center font-mono">
                          {step.stepNumber}
                        </span>
                        <span className="text-[10px] font-bold text-[#5C5952] bg-white px-2 py-0.5 rounded border border-[#E0DED7]">
                          {step.timeframe}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#2D332A] font-serif leading-snug">
                        Step {step.stepNumber}: {step.title}
                      </h4>
                      <p className="text-[11px] text-[#5C5952] mt-1.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#E0DED7]">
                      <span className="text-[10px] font-bold text-[#4F6D44] block">Authority: {step.authorityName}</span>
                      <ul className="text-[10px] text-[#5C5952] space-y-1">
                        {step.actionItems.slice(0, 2).map((action, aIdx) => (
                          <li key={aIdx} className="flex items-start gap-1">
                            <span className="text-[#4F6D44] font-bold">✓</span>
                            <span className="line-clamp-2">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stacking Synergy & Warnings */}
            <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#E0DED7] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="space-y-1 max-w-2xl">
                <span className="font-bold text-[#2D332A] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
                  Why this plan works best:
                </span>
                <p className="text-[#5C5952] leading-relaxed">
                  {bestPlan.compatibilityReason}
                </p>
              </div>

              <button
                id="load-best-plan-sandbox-btn"
                onClick={() => handleLoadPlan(bestPlan.schemeCodes)}
                className="px-4 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>Test in Interactive Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CURATED SYNERGY BUNDLES GRID */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Verified Support Combinations</h2>
            <p className="text-xs text-[#5C5952]">
              Explore candidate support bundles tailored for different entrepreneur profiles and commercial objectives.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {optimization.allEvaluatedPlans?.map((plan, pIdx) => {
            const isCurrentSelected =
              plan.schemeCodes.length === selectedCodes.length &&
              plan.schemeCodes.every(c => selectedCodes.includes(c));

            return (
              <div
                key={plan.id || pIdx}
                className={`bg-white rounded-xl p-5 border transition-all flex flex-col justify-between space-y-4 shadow-xs ${
                  isCurrentSelected
                    ? 'border-[#4F6D44] ring-1 ring-[#4F6D44] bg-[#FAF9F6]'
                    : 'border-[#E0DED7] hover:border-[#4F6D44]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#2D332A] border border-[#E0DED7]">
                      {(plan.schemeCodes || []).join(' + ')}
                    </span>
                    {renderStatusBadge(plan.compatibilityStatus)}
                  </div>

                  <h3 className="text-sm font-bold text-[#2D332A] font-serif leading-snug">{plan.title}</h3>
                  <span className="text-xs text-[#4F6D44] font-semibold block mt-0.5">{plan.strategyName}</span>
                  <p className="text-xs text-[#5C5952] mt-2 leading-relaxed line-clamp-2">{plan.tagline}</p>
                </div>

                {/* 4 Coverage Metrics Pills */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[#E0DED7]">
                  <div className="bg-[#FAF9F6] p-2 rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">Funding Cover</span>
                    <strong className="text-[#4F6D44] font-mono text-xs">
                      {plan.coverage.fundingCoveragePercent}%
                    </strong>
                    <span className="text-[9px] text-[#5C5952] block truncate">
                      ₹{(plan.coverage.maxSubsidyAccessible / 100000).toFixed(1)}L Sub
                    </span>
                  </div>
                  <div className="bg-[#FAF9F6] p-2 rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">Training Cover</span>
                    <strong className="text-[#2E6F40] font-mono text-xs">
                      {plan.coverage.trainingCoveragePercent}%
                    </strong>
                    <span className="text-[9px] text-[#5C5952] block">
                      {plan.coverage.trainingCoveragePercent > 0 ? 'EDP Included' : 'None'}
                    </span>
                  </div>
                  <div className="bg-[#FAF9F6] p-2 rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">Equipment</span>
                    <strong className="text-[#D48C45] font-mono text-xs">
                      {plan.coverage.equipmentCoveragePercent}%
                    </strong>
                    <span className="text-[9px] text-[#5C5952] block">
                      {plan.coverage.equipmentCoveragePercent > 0 ? 'Subsidized' : 'None'}
                    </span>
                  </div>
                  <div className="bg-[#FAF9F6] p-2 rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">Other Needs</span>
                    <strong className="text-[#3E5635] font-mono text-xs">
                      {plan.coverage.marketingCoveragePercent > 0 || plan.coverage.mentorshipCoveragePercent > 0 ? '100%' : '50%'}
                    </strong>
                    <span className="text-[9px] text-[#5C5952] block truncate">
                      {plan.coverage.marketingCoveragePercent > 0 ? 'ODOP/GeM' : 'Mentorship'}
                    </span>
                  </div>
                </div>

                {/* Warning if unverified or conflict */}
                {plan.unverifiedWarning && (
                  <div className="p-2.5 rounded-lg bg-[#FBF0D9]/70 border border-[#D48C45]/40 text-[11px] text-[#B87333] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="leading-snug">{plan.unverifiedWarning}</span>
                  </div>
                )}

                <button
                  onClick={() => handleLoadPlan(plan.schemeCodes)}
                  className={`w-full py-2 font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    isCurrentSelected
                      ? 'bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30'
                      : 'bg-[#4F6D44] hover:bg-[#3E5635] text-white'
                  }`}
                >
                  <span>{isCurrentSelected ? 'Currently Loaded' : 'Load into Sandbox'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: INTERACTIVE COMBINATION SANDBOX */}
      <div id="combination-sandbox-section" className="bg-white rounded-xl border border-[#E0DED7] p-6 lg:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#2D332A] font-serif">Interactive Scheme Stacking Sandbox</h2>
              <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-0.5 rounded-full">
                {selectedCodes.length} Selected
              </span>
            </div>
            <p className="text-xs text-[#5C5952] mt-1">
              Select 2 to 4 support programs to calculate live compatibility, holistic coverage, and generate a customized roadmap.
            </p>
          </div>

          {/* Filter by Support Dimension */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[#5C5952] text-[11px] mr-1">Filter Offerings:</span>
            {[
              { id: 'all', label: 'All Schemes' },
              { id: 'loan', label: 'Loan' },
              { id: 'subsidy', label: 'Subsidy' },
              { id: 'training', label: 'Training' },
              { id: 'equipment', label: 'Equipment' },
              { id: 'marketing', label: 'Marketing' },
              { id: 'mentorship', label: 'Mentorship' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveDimensionFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeDimensionFilter === tab.id
                    ? 'bg-[#4F6D44] text-white'
                    : 'bg-[#FAF9F6] text-[#5C5952] hover:bg-[#F0EEE6] border border-[#E0DED7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scheme Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {filteredSchemesForSandbox.map(scheme => {
            const isChecked = selectedCodes.includes(scheme.code);
            const offerings = SCHEME_SUPPORT_OFFERINGS[scheme.code];

            return (
              <div
                key={scheme.code}
                onClick={() => handleToggleScheme(scheme.code)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isChecked
                    ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A] font-semibold ring-1 ring-[#4F6D44]'
                    : 'bg-[#FAF9F6] border-[#E0DED7] text-[#5C5952] hover:bg-[#F0EEE6]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#F0EEE6] text-[#2D332A]">
                      {scheme.code}
                    </span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                    />
                  </div>
                  <div className="text-xs font-bold text-[#2D332A] line-clamp-1">{scheme.name}</div>
                  <div className="text-[11px] text-[#5C5952] mt-0.5">
                    Max ₹{(scheme.maxProjectCost / 100000).toFixed(0)}L • {scheme.category}
                  </div>
                </div>

                {/* Offerings badges */}
                {offerings && (
                  <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-[#E0DED7]/70 text-[9px]">
                    {offerings.hasLoan && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#4F6D44]">Loan</span>}
                    {offerings.hasSubsidy && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#D48C45]">Subsidy</span>}
                    {offerings.hasTraining && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#2E6F40]">Training</span>}
                    {offerings.hasEquipmentSupport && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#4A5D4E]">Equipment</span>}
                    {offerings.hasMarketingSupport && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#9C5A24]">Marketing</span>}
                    {offerings.hasMentorship && <span className="px-1.5 py-0.5 bg-white rounded border border-[#E0DED7] text-[#3E5635]">Mentor</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Evaluated Sandbox Result Banner */}
        <div className="pt-2 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2D332A] font-serif">
              Live Sandbox Evaluation Result
            </span>
            {renderStatusBadge(customPlan.compatibilityStatus)}
          </div>

          {/* Compatibility Status Detailed Box */}
          <div
            className={`p-4 rounded-xl border text-xs ${
              customPlan.compatibilityStatus === 'CAN_COMBINE'
                ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A]'
                : customPlan.compatibilityStatus === 'REQUIRES_VERIFICATION'
                ? 'bg-[#FBF0D9] border-[#D48C45] text-[#2D332A]'
                : 'bg-[#FCE8E6] border-[#C53929] text-[#2D332A]'
            }`}
          >
            <div className="flex items-start gap-3">
              {customPlan.compatibilityStatus === 'CAN_COMBINE' ? (
                <ShieldCheck className="w-5 h-5 text-[#4F6D44] shrink-0 mt-0.5" />
              ) : customPlan.compatibilityStatus === 'REQUIRES_VERIFICATION' ? (
                <HelpCircle className="w-5 h-5 text-[#B87333] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#C53929] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5">
                <span className="font-bold text-sm block font-serif">
                  {customPlan.compatibilityStatus === 'CAN_COMBINE'
                    ? 'Verified Synergistic Combination'
                    : customPlan.compatibilityStatus === 'REQUIRES_VERIFICATION'
                    ? 'Unverified Bilateral Compatibility Warning'
                    : 'Statutory Incompatibility Conflict'}
                </span>
                <p className="text-xs text-[#5C5952] leading-relaxed">
                  {customPlan.compatibilityReason}
                </p>

                {/* Explicit unverified warning notice */}
                {customPlan.compatibilityStatus === 'REQUIRES_VERIFICATION' && (
                  <div className="p-2.5 rounded-lg bg-white/80 border border-[#D48C45]/40 text-[11px] text-[#B87333] font-medium mt-2 flex items-start gap-1.5">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Warning:</strong> Stacking financial benefits from both programs has not been officially published in joint circulars. Never commit capital without formal written sanction from the District Task Force Committee (DTFC) or Lead District Manager (LDM).
                    </span>
                  </div>
                )}

                {/* Conflict warning notice */}
                {customPlan.conflictWarning && (
                  <div className="p-2.5 rounded-lg bg-white/80 border border-[#C53929]/40 text-[11px] text-[#C53929] font-medium mt-2 flex items-start gap-1.5">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Anti-Double Dipping Rule:</strong> Central ministries prohibit claiming dual capital subsidies on identical plant and machinery.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Calculated Coverage Gauges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E0DED7]">
              <div className="flex items-center justify-between text-[#5C5952] mb-1">
                <span className="text-[11px] font-semibold">Funding Coverage</span>
                <Coins className="w-3.5 h-3.5 text-[#4F6D44]" />
              </div>
              <div className="text-base font-bold font-mono text-[#4F6D44]">
                {customPlan.coverage.fundingCoveragePercent}%
              </div>
              <span className="text-[10px] text-[#5C5952] block mt-0.5 truncate">
                ₹{(customPlan.coverage.maxLoanAccessible / 100000).toFixed(1)}L Loan • ₹{(customPlan.coverage.maxSubsidyAccessible / 100000).toFixed(1)}L Sub
              </span>
            </div>

            <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E0DED7]">
              <div className="flex items-center justify-between text-[#5C5952] mb-1">
                <span className="text-[11px] font-semibold">Training Coverage</span>
                <GraduationCap className="w-3.5 h-3.5 text-[#2E6F40]" />
              </div>
              <div className="text-base font-bold font-mono text-[#2E6F40]">
                {customPlan.coverage.trainingCoveragePercent}%
              </div>
              <span className="text-[10px] text-[#5C5952] block mt-0.5 truncate">
                {customPlan.coverage.trainingProgramsIncluded[0]?.split(':')[0] || 'None'}
              </span>
            </div>

            <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E0DED7]">
              <div className="flex items-center justify-between text-[#5C5952] mb-1">
                <span className="text-[11px] font-semibold">Equipment Coverage</span>
                <Wrench className="w-3.5 h-3.5 text-[#D48C45]" />
              </div>
              <div className="text-base font-bold font-mono text-[#D48C45]">
                {customPlan.coverage.equipmentCoveragePercent}%
              </div>
              <span className="text-[10px] text-[#5C5952] block mt-0.5 truncate">
                {customPlan.coverage.equipmentBenefitsIncluded[0]?.split(':')[0] || 'None'}
              </span>
            </div>

            <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E0DED7]">
              <div className="flex items-center justify-between text-[#5C5952] mb-1">
                <span className="text-[11px] font-semibold">Other Needs Cover</span>
                <Megaphone className="w-3.5 h-3.5 text-[#3E5635]" />
              </div>
              <div className="text-base font-bold font-mono text-[#3E5635]">
                {customPlan.coverage.marketingCoveragePercent > 0 || customPlan.coverage.mentorshipCoveragePercent > 0 ? '100%' : '50%'}
              </div>
              <span className="text-[10px] text-[#5C5952] block mt-0.5 truncate">
                {customPlan.coverage.marketingCoveragePercent > 0 ? 'Marketing Included' : 'Self-guided'}
              </span>
            </div>
          </div>

          {/* Dynamic Sequenced Roadmap for Sandbox Selection */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#4F6D44]" />
              <span>Step-by-Step Implementation Roadmap for Current Selection</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {customPlan.roadmap.map((step) => (
                <div
                  key={step.stepNumber}
                  className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#4F6D44] text-white font-bold text-[11px] flex items-center justify-center font-mono">
                      {step.stepNumber}
                    </span>
                    <span className="text-[10px] font-mono text-[#5C5952] bg-white px-1.5 py-0.5 rounded border border-[#E0DED7]">
                      {step.timeframe}
                    </span>
                  </div>
                  <h4 className="font-bold text-[#2D332A] font-serif leading-snug">
                    Step {step.stepNumber}: {step.title}
                  </h4>
                  <p className="text-[11px] text-[#5C5952] leading-relaxed">
                    {step.description}
                  </p>
                  <div className="text-[10px] font-semibold text-[#4F6D44] pt-1">
                    Authority: {step.authorityName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: SEARCHABLE COMPATIBILITY RULES KNOWLEDGE BASE */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
              <span>Statutory Pairwise Compatibility Knowledge Base & Rules Registry</span>
            </h2>
            <p className="text-xs text-[#5C5952] mt-0.5">
              Verified bilateral rules from MoMSME, MoFPI, KVIC, and State Industrial Guidelines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search scheme code or rule..."
              value={pairSearchQuery}
              onChange={e => setPairSearchQuery(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E0DED7] text-xs bg-[#FAF9F6] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            />
            <select
              value={pairFilterStatus}
              onChange={e => setPairFilterStatus(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E0DED7] text-xs bg-[#FAF9F6] text-[#2D332A] focus:outline-none"
            >
              <option value="all">All Compatibility Statuses</option>
              <option value="CAN_COMBINE">Can Potentially Be Combined</option>
              <option value="CANNOT_COMBINE">Cannot Be Combined (Disallowed)</option>
              <option value="REQUIRES_VERIFICATION">Requires Verification</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {filteredPairRecords.map((rec, rIdx) => (
            <div
              key={rIdx}
              className={`p-4 rounded-xl border space-y-2 text-[#2D332A] ${
                rec.status === 'CAN_COMBINE'
                  ? 'bg-[#FAF9F6] border-[#E0DED7]'
                  : rec.status === 'REQUIRES_VERIFICATION'
                  ? 'bg-[#FBF0D9]/50 border-[#D48C45]/40'
                  : 'bg-[#FCE8E6]/50 border-[#C53929]/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#E0DED7]">
                  {rec.schemeA} {rec.status === 'CAN_COMBINE' ? '➕' : rec.status === 'REQUIRES_VERIFICATION' ? '❓' : '❌'} {rec.schemeB}
                </span>
                {renderStatusBadge(rec.status)}
              </div>

              <p className="text-xs text-[#5C5952] leading-relaxed">{rec.reason}</p>

              {rec.statutoryWarning && (
                <div className="text-[11px] text-[#C53929] bg-white/80 p-2 rounded border border-[#C53929]/20 flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{rec.statutoryWarning}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] text-[#5C5952] pt-1.5 border-t border-[#E0DED7]/60">
                <span className="font-mono">{rec.ruleSource}</span>
                <span>Verified: {rec.verifiedDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="combination-optimizer"
        setActiveTab={setActiveTab}
        nextStepOverride="support-centers"
        prevStepOverride="readiness-score"
      />
    </div>
  );
};
