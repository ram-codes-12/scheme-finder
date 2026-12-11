import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  XCircle,
  SlidersHorizontal,
  ArrowUpDown,
  FileSpreadsheet,
  ExternalLink,
  Table as TableIcon,
  LayoutGrid,
  Award,
  ChevronDown,
  ChevronUp,
  Info,
  Building2,
  Calendar,
  Layers,
  Banknote,
  Percent,
  Check,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { Scheme, EligibilityResult, EntrepreneurProfile, EligibilityStatus } from '../../types';
import { SchemeCard } from '../SchemeCard';
import { getVerifiedSchemeLink, safeOpenExternalLink } from '../../utils/externalLinks';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import { getTopSchemeRecommendations } from '../../services/rulesEngine';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { useLanguage } from '../../context/LanguageContext';

interface MatchingViewProps {
  profile: EntrepreneurProfile;
  evaluations: EligibilityResult[];
  onSelectScheme?: (scheme: Scheme) => void;
  onCheckGaps?: (scheme: Scheme) => void;
  onViewRoadmap?: (scheme: Scheme) => void;
  onPlanFinance?: (scheme: Scheme) => void;
  setActiveTab: (tab: string) => void;
}

export const MatchingView: React.FC<MatchingViewProps> = ({
  profile,
  evaluations,
  onSelectScheme,
  onCheckGaps,
  onViewRoadmap,
  onPlanFinance,
  setActiveTab
}) => {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'recommendations' | 'database_table' | 'cards'>('recommendations');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGovLevel, setSelectedGovLevel] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [onlyCollateralFree, setOnlyCollateralFree] = useState(false);
  const [onlyFullyEligible, setOnlyFullyEligible] = useState(false);
  const [sortBy, setSortBy] = useState<'match' | 'subsidy' | 'funding'>('match');
  const [expandedFactorSchemeId, setExpandedFactorSchemeId] = useState<string | null>(null);

  // Top 3 to 5 recommendations computed by rule-based engine
  const topRecommendations = useMemo(() => {
    return getTopSchemeRecommendations(profile, VERIFIED_SCHEMES, 5);
  }, [profile]);

  const categories = [
    'All',
    'Subsidy & Grant',
    'Credit Support',
    'Women Empowerment',
    'Artisan & Craft',
    'SC/ST Special',
    'Agro & Food Processing'
  ];

  const govLevels = ['All', 'Central', 'State', 'UT'];

  const filteredSchemes = useMemo(() => {
    return VERIFIED_SCHEMES.filter((scheme) => {
      const evalItem = evaluations.find(e => e.schemeId === scheme.id || e.schemeCode === scheme.code);

      if (onlyFullyEligible && evalItem && !evalItem.isEligible) {
        return false;
      }

      if (selectedGovLevel !== 'All' && scheme.governmentLevel !== selectedGovLevel) {
        return false;
      }

      if (selectedCategory !== 'All' && scheme.category !== selectedCategory) {
        return false;
      }

      if (selectedSector !== 'All' && scheme.rules.allowedSectors && !scheme.rules.allowedSectors.includes(selectedSector as any)) {
        return false;
      }

      if (onlyCollateralFree && !scheme.collateralFree) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesText =
          (scheme.name || '').toLowerCase().includes(q) ||
          (scheme.code || '').toLowerCase().includes(q) ||
          (scheme.ministry || '').toLowerCase().includes(q) ||
          (scheme.description || '').toLowerCase().includes(q) ||
          (scheme.state ? scheme.state.toLowerCase().includes(q) : false) ||
          (scheme.targetBeneficiaries ? scheme.targetBeneficiaries.some(b => (b || '').toLowerCase().includes(q)) : false) ||
          (scheme.tags ? scheme.tags.some(t => (t || '').toLowerCase().includes(q)) : false);
        if (!matchesText) return false;
      }

      return true;
    }).sort((a, b) => {
      const evalA = evaluations.find(e => e.schemeId === a.id || e.schemeCode === a.code);
      const evalB = evaluations.find(e => e.schemeId === b.id || e.schemeCode === b.code);

      if (sortBy === 'match') {
        const scoreA = evalA ? evalA.matchScore : 0;
        const scoreB = evalB ? evalB.matchScore : 0;
        return scoreB - scoreA;
      }

      if (sortBy === 'subsidy') {
        const subA = Math.max(...Object.values(a.subsidyRate));
        const subB = Math.max(...Object.values(b.subsidyRate));
        return subB - subA;
      }

      if (sortBy === 'funding') {
        return (b.maxFunding || b.maxProjectCost) - (a.maxFunding || a.maxProjectCost);
      }

      return 0;
    });
  }, [searchQuery, selectedGovLevel, selectedCategory, selectedSector, onlyCollateralFree, onlyFullyEligible, sortBy, evaluations]);

  const eligibleCount = evaluations.filter(e => e.isEligible).length;

  const renderStatusBadge = (status: EligibilityStatus) => {
    switch (status) {
      case 'Eligible':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] border border-[#4F6D44]/40 px-2.5 py-1 rounded-full">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{t('statusEligible', 'Eligible')}</span>
          </span>
        );
      case 'Partially Eligible':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D48C45] bg-[#F8EFE6] border border-[#D48C45]/40 px-2.5 py-1 rounded-full">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{t('statusPartiallyEligible', 'Partially Eligible')}</span>
          </span>
        );
      case 'Not Eligible':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A8422B] bg-[#FDECE8] border border-[#A8422B]/40 px-2.5 py-1 rounded-full">
            <XCircle className="w-3.5 h-3.5" />
            <span>{t('statusIneligible', 'Not Eligible')}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="matching"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">{t('stepTitleMatching', 'AI Scheme Matching & Discovery Engine')}</h1>
              <p className="text-xs text-[#5C5952]">
                {t('stepSubtitleMatching', 'Deterministic 8-factor evaluation against verified Government Database.')} Matched for: <strong className="text-[#2D332A]">{profile.fullName}</strong> ({profile.socialCategory} • {profile.sector} • {profile.state} • ₹{((profile.estimatedProjectCost || 0) / 100000).toFixed(1)}L).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Switcher */}
          <div className="bg-[#F0EEE6] p-1 rounded-lg flex items-center gap-1 text-xs font-semibold">
            <button
              id="view-top-recommendations"
              onClick={() => setViewMode('recommendations')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'recommendations'
                  ? 'bg-white text-[#2D332A] shadow-xs'
                  : 'text-[#5C5952] hover:text-[#2D332A]'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-[#4F6D44]" />
              <span>{t('tabTopRecommendations', 'Top Recommendations')}</span>
            </button>
            <button
              id="view-database-table"
              onClick={() => setViewMode('database_table')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'database_table'
                  ? 'bg-white text-[#2D332A] shadow-xs'
                  : 'text-[#5C5952] hover:text-[#2D332A]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5 text-[#D48C45]" />
              <span>{t('tabDatabaseTable', 'Schemes Database Table')}</span>
            </button>
            <button
              id="view-cards-grid"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-[#2D332A] shadow-xs'
                  : 'text-[#5C5952] hover:text-[#2D332A]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#5C5952]" />
              <span>{t('tabAllCards', 'All Cards')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* VIEW MODE 1: TOP RECOMMENDATIONS SHOWCASE                     */}
      {/* ------------------------------------------------------------- */}
      {viewMode === 'recommendations' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#2D332A] font-serif flex items-center gap-2">
                <Award className="w-5 h-5 text-[#4F6D44]" />
                <span>{t('topRecommendedTitle', 'Top Recommended Schemes for Your Profile')}</span>
              </h2>
              <p className="text-xs text-[#5C5952]">
                {t('topRecommendedSubtitle', 'Ranked using 8-factor deterministic rule engine (Age, Location, Category, Sector, Stage, Funding, Income, Documents).')}
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-[#E0E7D8] text-[#4F6D44] rounded-full border border-[#4F6D44]/30">
              {t('topRecommendationsCount', 'Top {count} Recommendations', { count: topRecommendations.length })}
            </span>
          </div>

          <div className="space-y-6">
            {topRecommendations.map(({ scheme, eligibility }, idx) => {
              const isFactorExpanded = expandedFactorSchemeId === scheme.id;
              const funding = eligibility.fundingSupportAvailable;

              return (
                <div
                  key={scheme.id}
                  id={`rec-card-${scheme.code.toLowerCase()}`}
                  className="bg-white rounded-xl border border-[#E0DED7] shadow-xs hover:shadow-md transition-all overflow-hidden"
                >
                  {/* Top Bar with Ranking Ribbon */}
                  <div className="bg-[#FAF9F6] p-5 border-b border-[#F0EEE6] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#2D332A] text-white flex items-center justify-center font-bold text-sm font-serif">
                        #{idx + 1}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
                            {scheme.code}
                          </span>
                          <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#F0EEE6] text-[#5C5952]">
                            {scheme.governmentLevel || 'Central'} Govt • {scheme.state || 'All India'}
                          </span>
                          <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#FAF9F6] text-[#5C5952] border border-[#E0DED7]">
                            {scheme.category}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#2D332A] mt-1 font-serif">
                          {scheme.name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xs text-[#5C5952] font-medium">{t('ruleMatchScore', 'Rule Match Score')}</div>
                        <div className="text-xl font-extrabold text-[#2D332A] font-serif">
                          {eligibility.matchScore}%
                        </div>
                      </div>
                      {renderStatusBadge(eligibility.eligibilityStatus)}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-6">
                    {/* Description */}
                    <p className="text-xs text-[#5C5952] leading-relaxed">
                      {scheme.description}
                    </p>

                    {/* Three Columns: Why It Matches, Benefits, Funding/Support */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Column 1: Why it Matches */}
                      <div className="bg-[#FAF9F6] rounded-lg p-4 border border-[#E0DED7]/80 space-y-2.5">
                        <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-1.5 font-serif">
                          <CheckCircle className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span>{t('whyItMatches', 'Why It Matches')}</span>
                        </h4>
                        <ul className="space-y-1.5 text-xs text-[#5C5952]">
                          {(eligibility.whyItMatches || []).slice(0, 4).map((reason, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#4F6D44] shrink-0 mt-0.5" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Column 2: Benefits */}
                      <div className="bg-[#FAF9F6] rounded-lg p-4 border border-[#E0DED7]/80 space-y-2.5">
                        <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-1.5 font-serif">
                          <Sparkles className="w-3.5 h-3.5 text-[#D48C45]" />
                          <span>{t('schemeBenefits', 'Scheme Benefits')}</span>
                        </h4>
                        <ul className="space-y-1.5 text-xs text-[#5C5952]">
                          {(eligibility.benefits || eligibility.keyBenefits || []).map((benefit, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D48C45] shrink-0 mt-1.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Column 3: Funding / Support Available */}
                      <div className="bg-[#FAF9F6] rounded-lg p-4 border border-[#E0DED7]/80 space-y-2.5">
                        <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-1.5 font-serif">
                          <Banknote className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span>{t('fundingSupportAvailable', 'Funding & Support Available')}</span>
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between items-center py-1 border-b border-[#E0DED7]/50">
                            <span className="text-[#5C5952]">{t('maxFundingCap', 'Max Funding Cap')}</span>
                            <span className="font-bold text-[#2D332A]">
                              ₹{((funding?.maxFundingAmount || scheme.maxFunding || scheme.maxProjectCost || 0) / 100000).toFixed(1)} Lakhs
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-[#E0DED7]/50">
                            <span className="text-[#5C5952]">{t('subsidyAvailable', 'Subsidy Available')}</span>
                            <span className="font-bold text-[#4F6D44]">
                              {funding?.subsidyPercentage || 0}% (₹{((funding?.maxSubsidyAmount || 0) / 100000).toFixed(2)}L)
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-[#E0DED7]/50">
                            <span className="text-[#5C5952]">{t('promoterMargin', 'Promoter Margin')}</span>
                            <span className="font-bold text-[#2D332A]">
                              {funding?.promoterMarginPercentage || 10}% own funds
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <span className="text-[#5C5952]">{t('estimatedEMI', 'Estimated EMI')}</span>
                            <span className="font-bold text-[#2D332A]">
                              {funding?.estimatedMonthlyEmi ? `₹${funding.estimatedMonthlyEmi.toLocaleString('en-IN')}/mo` : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Missing Requirements Alert Box (if any) */}
                    {eligibility.missingRequirements && eligibility.missingRequirements.length > 0 && (
                      <div className="bg-[#F8EFE6] border border-[#D48C45]/40 rounded-lg p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#D48C45] font-serif">
                          <AlertTriangle className="w-4 h-4 text-[#D48C45]" />
                          <span>{t('missingRequirementsToQualify', 'Missing Requirements & Action Steps to Qualify ({count})', { count: eligibility.missingRequirements.length })}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                          {eligibility.missingRequirements.map((gap, gIdx) => (
                            <div key={gIdx} className="bg-white/80 rounded p-2.5 border border-[#D48C45]/20 text-xs space-y-1">
                              <div className="font-bold text-[#2D332A]">{gap.requirement}</div>
                              <div className="text-[#5C5952]">
                                <span className="font-semibold text-[#D48C45]">{t('remedyLabel', 'Remedy:')}</span> {gap.remedyAction}
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[#96938A] pt-1">
                                <span>{t('timelineLabel', 'Timeline:')} {gap.estimatedTimeline}</span>
                                <span>{t('costLabel', 'Cost:')} {gap.estimatedCost}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 8-Factor Breakdown Collapsible */}
                    <div className="border-t border-[#F0EEE6] pt-4">
                      <button
                        onClick={() => setExpandedFactorSchemeId(isFactorExpanded ? null : scheme.id)}
                        className="text-xs font-bold text-[#4F6D44] hover:text-[#3E5635] flex items-center gap-1.5 cursor-pointer"
                      >
                        {isFactorExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        <span>{isFactorExpanded ? t('hideBreakdown', 'Hide') : t('viewBreakdown', 'View')} {t('factorScoreBreakdownTitle', 'Detailed 8-Factor Score Breakdown')}</span>
                      </button>

                      {isFactorExpanded && eligibility.factorBreakdown && (
                        <div className="mt-4 bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-4 overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[#E0DED7] text-[#5C5952] font-semibold">
                                <th className="py-2 px-3">{t('evaluationFactor', 'Evaluation Factor')}</th>
                                <th className="py-2 px-3">{t('status', 'Status')}</th>
                                <th className="py-2 px-3">{t('scoreWeight', 'Score / Weight')}</th>
                                <th className="py-2 px-3">{t('ruleFindings', 'Rule Logic & Applicant Match Findings')}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E0DED7]/60">
                              {eligibility.factorBreakdown.map((fb, fIdx) => (
                                <tr key={fIdx} className="hover:bg-white/60">
                                  <td className="py-2.5 px-3 font-semibold text-[#2D332A]">{fb.factorName}</td>
                                  <td className="py-2.5 px-3">
                                    {fb.status === 'pass' && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                                        <CheckCircle className="w-3 h-3" /> {t('passBadge', 'Pass')}
                                      </span>
                                    )}
                                    {fb.status === 'partial' && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D48C45] bg-[#F8EFE6] px-2 py-0.5 rounded">
                                        <AlertCircle className="w-3 h-3" /> {t('partialBadge', 'Partial')}
                                      </span>
                                    )}
                                    {fb.status === 'fail' && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A8422B] bg-[#FDECE8] px-2 py-0.5 rounded">
                                        <XCircle className="w-3 h-3" /> {t('ineligibleBadge', 'Ineligible')}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-[#2D332A]">
                                    {fb.score} / {fb.maxScore} pts
                                  </td>
                                  <td className="py-2.5 px-3 text-[#5C5952]">{fb.details}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="bg-[#FAF9F6] px-6 py-4 border-t border-[#F0EEE6] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {onViewRoadmap && (
                        <button
                          onClick={() => onViewRoadmap(scheme)}
                          className="px-3 py-1.5 bg-white border border-[#D1CFCA] hover:bg-[#F0EEE6] text-[#2D332A] text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span>{t('viewStepByStepRoadmap', 'View Step-by-Step Roadmap')}</span>
                        </button>
                      )}
                      {onPlanFinance && (
                        <button
                          onClick={() => onPlanFinance(scheme)}
                          className="px-3 py-1.5 bg-white border border-[#D1CFCA] hover:bg-[#F0EEE6] text-[#2D332A] text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Percent className="w-3.5 h-3.5 text-[#D48C45]" />
                          <span>{t('calculateEmiSubsidy', 'Calculate EMI & Subsidy')}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {(() => {
                        const linkStatus = getVerifiedSchemeLink(scheme);
                        return linkStatus.isValid ? (
                          <a
                            id={`official-link-${scheme.code.toLowerCase()}`}
                            href={linkStatus.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => safeOpenExternalLink(linkStatus.url, scheme.name, e)}
                            className="px-4 py-2 bg-[#2D332A] hover:bg-[#1E231C] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                            title={`Open Official Portal: ${linkStatus.url}`}
                          >
                            <span>{t('actionOfficialPortal', 'Official Portal')}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span
                            id={`official-unverified-${scheme.code.toLowerCase()}`}
                            className="px-3 py-2 bg-[#F0EEE6] text-[#96938A] text-xs font-medium rounded-lg italic"
                            title={linkStatus.unverifiedMessage}
                          >
                            {t('linkNotVerified', 'Official application link not verified')}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* VIEW MODE 2: COMPLETE GOVERNMENT SCHEMES DATABASE TABLE       */}
      {/* ------------------------------------------------------------- */}
      {viewMode === 'database_table' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#2D332A] font-serif flex items-center gap-2">
                <TableIcon className="w-4 h-4 text-[#D48C45]" />
                <span>{t('masterDatabaseTableTitle', 'Government Schemes Master Database Table')}</span>
              </h2>
              <p className="text-xs text-[#5C5952]">
                {t('masterDatabaseTableSubtitle', 'Comprehensive verified database repository covering Central, State, and UT industrial assistance policies.')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#96938A] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('filterTablePlaceholder', 'Filter table...')}
                  className="pl-8 pr-3 py-1.5 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none"
                />
              </div>

              {/* Gov Level Filter */}
              <select
                value={selectedGovLevel}
                onChange={(e) => setSelectedGovLevel(e.target.value)}
                className="py-1.5 px-2 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A]"
              >
                {govLevels.map(lvl => (
                  <option key={lvl} value={lvl}>{t('levelLabel', 'Level:')} {lvl === 'All' ? t('allLevel', 'All') : lvl}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E0DED7] shadow-xs overflow-hidden">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAF9F6] sticky top-0 z-10 border-b border-[#E0DED7] text-[#2D332A] font-bold font-serif">
                  <tr>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thSchemeNameCode', 'Scheme Name & Code')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thGovtLevel', 'Govt Level')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thStateCoverage', 'State / Coverage')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thMaxFunding', 'Max Funding')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thSupportType', 'Support Type')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thTargetBeneficiaries', 'Target Beneficiaries')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thSupportedSectors', 'Supported Sectors')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thAgeLimits', 'Age Limits')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thIncomeCriteria', 'Income Criteria')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thBusinessStage', 'Business Stage')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thRequiredDocuments', 'Required Documents')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thOfficialLink', 'Official Link')}</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">{t('thVerifiedDate', 'Verified Date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0DED7]">
                  {filteredSchemes.map((scheme) => (
                    <tr key={scheme.id} className="hover:bg-[#FAF9F6]/80 transition-colors">
                      <td className="py-3 px-3.5 font-medium text-[#2D332A] max-w-[200px]">
                        <div className="font-bold font-serif">{scheme.code}</div>
                        <div className="text-[11px] text-[#5C5952] line-clamp-1">{scheme.name}</div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          scheme.governmentLevel === 'Central' ? 'bg-[#E0E7D8] text-[#4F6D44]' :
                          scheme.governmentLevel === 'State' ? 'bg-[#F8EFE6] text-[#D48C45]' :
                          'bg-[#F0EEE6] text-[#5C5952]'
                        }`}>
                          {scheme.governmentLevel || 'Central'}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-medium text-[#2D332A]">
                        {scheme.state || 'All India'}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-bold text-[#4F6D44]">
                        ₹{((scheme.maxFunding || scheme.maxProjectCost) / 100000).toFixed(1)} Lakhs
                      </td>
                      <td className="py-3 px-3.5 text-[#5C5952] max-w-[180px] text-[11px]">
                        {scheme.supportType || `${scheme.category} / Concessional Loan`}
                      </td>
                      <td className="py-3 px-3.5 text-[#5C5952] max-w-[180px]">
                        <div className="flex flex-wrap gap-1">
                          {(scheme.targetBeneficiaries || ['General']).slice(0, 3).map((tb, i) => (
                            <span key={i} className="text-[10px] px-1.5 py-0.2 bg-[#F0EEE6] rounded text-[#5C5952]">
                              {tb}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 text-[#5C5952] max-w-[180px]">
                        <div className="flex flex-wrap gap-1">
                          {(scheme.supportedSectors || scheme.rules.allowedSectors || []).slice(0, 3).map((sec, i) => (
                            <span key={i} className="text-[10px] px-1.5 py-0.2 bg-[#FAF9F6] border border-[#E0DED7] rounded text-[#2D332A]">
                              {sec}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-[#5C5952]">
                        {scheme.minAge || scheme.rules.minAge || 18} - {scheme.maxAge || scheme.rules.maxAge || 70} yrs
                      </td>
                      <td className="py-3 px-3.5 text-[#5C5952] max-w-[160px] text-[11px]">
                        {scheme.incomeCriteria || t('noFamilyIncomeLimit', 'No family income limit')}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-[#5C5952] capitalize">
                        {((scheme.businessStage && scheme.businessStage.length > 0) ? scheme.businessStage : (scheme.rules?.allowedStages && scheme.rules.allowedStages.length > 0 ? scheme.rules.allowedStages : ['Greenfield'])).map(s => (s || '').replace('_', ' ')).join(', ')}
                      </td>
                      <td className="py-3 px-3.5 text-[#5C5952] max-w-[200px] text-[11px]">
                        {((scheme.requiredDocumentsList && scheme.requiredDocumentsList.length > 0) ? scheme.requiredDocumentsList : ['Aadhaar', 'PAN', 'DPR']).slice(0, 3).join(', ')}...
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        {(() => {
                          const linkStatus = getVerifiedSchemeLink(scheme);
                          return linkStatus.isValid ? (
                            <a
                              id={`table-apply-link-${scheme.code.toLowerCase()}`}
                              href={linkStatus.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => safeOpenExternalLink(linkStatus.url, scheme.name, e)}
                              className="text-[#4F6D44] hover:text-[#3E5635] inline-flex items-center gap-1 font-bold"
                              title={`Apply on Official Portal: ${linkStatus.url}`}
                            >
                              <span>{t('applyNow', 'Apply Now')}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span
                              className="text-[#96938A] text-xs italic"
                              title={linkStatus.unverifiedMessage}
                            >
                              {t('notVerified', 'Not Verified')}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-[#96938A] text-[11px]">
                        {scheme.lastVerifiedDate || '2025-02-15'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* VIEW MODE 3: ALL CARDS GRID VIEW                              */}
      {/* ------------------------------------------------------------- */}
      {viewMode === 'cards' && (
        <div className="space-y-6">
          {/* Filter and Search Controls */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Search Input */}
              <div className="relative md:col-span-2">
                <Search className="w-4 h-4 text-[#96938A] absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchSchemePlaceholder', 'Search scheme name, ministry, tag (e.g. PMEGP, Subsidy, Food, Toolkit, Mudra)...')}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A]"
                />
              </div>

              {/* Sort By */}
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-[#96938A]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full py-2 px-3 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] font-medium"
                >
                  <option value="match">{t('sortByRuleMatch', 'Sort by: Rule Match Score')}</option>
                  <option value="subsidy">{t('sortByHighestSubsidy', 'Sort by: Highest Capital Subsidy %')}</option>
                  <option value="funding">{t('sortByMaxFunding', 'Sort by: Max Project Funding Cap')}</option>
                </select>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="text-[#5C5952] font-semibold flex items-center gap-1 shrink-0 mr-1">
                <Filter className="w-3.5 h-3.5 text-[#4F6D44]" /> {t('categoryFilterLabel', 'Category:')}
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#2D332A] text-white shadow-xs'
                      : 'bg-[#F0EEE6] text-[#5C5952] hover:bg-[#E0DED7]'
                  }`}
                >
                  {cat === 'All' ? t('categoryAll', 'All') : cat}
                </button>
              ))}
            </div>

            {/* Checkbox Toggles */}
            <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#F0EEE6] text-xs gap-3">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-[#2D332A] font-medium">
                  <input
                    type="checkbox"
                    checked={onlyFullyEligible}
                    onChange={(e) => setOnlyFullyEligible(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                  />
                  <span>{t('showFullyEligibleOnly', 'Show 100% Eligible Schemes Only')}</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-[#2D332A] font-medium">
                  <input
                    type="checkbox"
                    checked={onlyCollateralFree}
                    onChange={(e) => setOnlyCollateralFree(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                  />
                  <span>{t('collateralFreeOnly', '100% Collateral-Free Only')}</span>
                </label>
              </div>

              <span className="text-[#5C5952] font-medium">
                {t('showingVerifiedSchemes', 'Showing')} <strong className="text-[#2D332A]">{filteredSchemes.length}</strong> {t('verifiedSchemesCountLabel', 'verified schemes')}
              </span>
            </div>
          </div>

          {/* Scheme Cards Grid */}
          {filteredSchemes.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E0DED7] p-12 text-center shadow-xs">
              <SlidersHorizontal className="w-8 h-8 text-[#96938A] mx-auto mb-2" />
              <h3 className="text-base font-bold text-[#2D332A] font-serif">{t('noMatchingSchemesFound', 'No matching schemes found')}</h3>
              <p className="text-xs text-[#5C5952] max-w-md mx-auto mt-1">
                {t('noMatchingSchemesDesc', 'Try adjusting your search criteria, switching category filter to "All", or adjusting your enterprise stage in Profile.')}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedGovLevel('All');
                  setOnlyCollateralFree(false);
                  setOnlyFullyEligible(false);
                }}
                className="mt-4 px-4 py-2 bg-[#4F6D44] text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                {t('resetFilters', 'Reset Filters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchemes.map((scheme) => {
                const evalItem = evaluations.find(e => e.schemeId === scheme.id || e.schemeCode === scheme.code);
                return (
                  <SchemeCard
                    key={scheme.id}
                    scheme={scheme}
                    evaluation={evalItem}
                    onSelectScheme={onSelectScheme}
                    onCheckGaps={onCheckGaps}
                    onViewRoadmap={onViewRoadmap}
                    onPlanFinance={onPlanFinance}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="matching"
        setActiveTab={setActiveTab}
        nextStepOverride="eligibility"
        prevStepOverride="financial-planner"
      />
    </div>
  );
};
