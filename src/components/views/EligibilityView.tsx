import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  Percent,
  Coins,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ExternalLink,
  Info
} from 'lucide-react';
import { Scheme, EligibilityResult, EntrepreneurProfile } from '../../types';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { useLanguage } from '../../context/LanguageContext';

interface EligibilityViewProps {
  profile: EntrepreneurProfile;
  evaluations: EligibilityResult[];
  onCheckGaps?: (scheme: Scheme) => void;
  onViewRoadmap?: (scheme: Scheme) => void;
  onPlanFinance?: (scheme: Scheme) => void;
  setActiveTab: (tab: string) => void;
}

export const EligibilityView: React.FC<EligibilityViewProps> = ({
  profile,
  evaluations,
  onCheckGaps,
  onViewRoadmap,
  onPlanFinance,
  setActiveTab
}) => {
  const { t } = useLanguage();
  const [expandedSchemeCode, setExpandedSchemeCode] = useState<string | null>(
    evaluations.length > 0 ? evaluations[0].schemeCode : null
  );

  const eligibleSchemes = evaluations.filter(e => e.isEligible);
  const partialSchemes = evaluations.filter(e => !e.isEligible);

  const toggleExpand = (code: string) => {
    setExpandedSchemeCode(expandedSchemeCode === code ? null : code);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="eligibility"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
              <CheckCircle className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">
                {t('stepTitleEligibility', 'Rule-Based Eligibility Verification')}
              </h1>
              <p className="text-xs text-[#5C5952]">
                {t('stepSubtitleEligibility', 'Deterministic algorithmic verification. AI is never the final authority; all eligibility is verified against official Ministry Gazette norms.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#FAF9F6] border border-[#E0DED7] text-[#2D332A] px-3 py-1.5 rounded-lg text-xs font-bold">
            {t('total_evaluated_schemes', { count: evaluations.length })}
          </div>
          <button
            onClick={() => setActiveTab('gap-analyzer')}
            className="px-4 py-2 bg-[#D48C45] hover:bg-[#B87532] text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{t('tabGapAnalyzer', 'Open Gap Analyzer')}</span>
          </button>
        </div>
      </div>

      {/* Summary Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#4F6D44] text-white p-5 rounded-xl border border-[#3E5635] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#E0E7D8] uppercase tracking-wider">{t('fully_eligible', 'Fully Eligible')}</span>
            <CheckCircle className="w-5 h-5 text-[#E0E7D8]" />
          </div>
          <div className="text-3xl font-extrabold text-white font-serif">
            {t('schemesFoundCount', { count: eligibleSchemes.length })}
          </div>
          <p className="text-xs text-[#E0E7D8]/90 mt-1">{t('statusEligible', '100% criteria passed. Ready for immediate bank application.')}</p>
        </div>

        <div className="bg-[#D48C45] text-white p-5 rounded-xl border border-[#B87532] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#F8EFE6] uppercase tracking-wider">{t('actionable_gaps', 'Gaps Found (Fixable)')}</span>
            <AlertTriangle className="w-5 h-5 text-[#F8EFE6]" />
          </div>
          <div className="text-3xl font-extrabold text-white font-serif">
            {t('schemesFoundCount', { count: partialSchemes.length })}
          </div>
          <p className="text-xs text-[#F8EFE6]/90 mt-1">{t('actionFixGaps', { count: partialSchemes.length })}</p>
        </div>

        <div className="bg-[#2D332A] text-white p-5 rounded-xl border border-[#3E4639] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#D1CFCA] uppercase tracking-wider">{t('personaLabel', 'Applicant Persona')}</span>
            <ShieldCheck className="w-5 h-5 text-[#D48C45]" />
          </div>
          <div className="text-lg font-bold text-white truncate font-serif">{profile.fullName}</div>
          <p className="text-xs text-[#D1CFCA] mt-1">{profile.socialCategory} • {profile.sector} • {profile.isRuralArea ? t('fieldRural', 'Rural') : t('fieldUrban', 'Urban')}</p>
        </div>
      </div>

      {/* Evaluation Results Accordion List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#2D332A] font-serif">{t('stepTitleEligibility', 'Deterministic Eligibility Breakdown by Scheme')}</h2>

        {evaluations.map((result) => {
          const scheme = VERIFIED_SCHEMES.find(s => s.code === result.schemeCode || s.id === result.schemeId);
          if (!scheme) return null;

          const isExpanded = expandedSchemeCode === result.schemeCode;

          return (
            <div
              key={result.schemeCode}
              id={`eligibility-row-${result.schemeCode.toLowerCase()}`}
              className={`bg-white rounded-xl border transition-all shadow-xs ${
                result.isEligible
                  ? 'border-[#4F6D44] ring-1 ring-[#4F6D44]/30'
                  : 'border-[#E0DED7]'
              }`}
            >
              {/* Accordion Top Header */}
              <div
                onClick={() => toggleExpand(result.schemeCode)}
                className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer select-none hover:bg-[#FAF9F6] rounded-xl"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                      result.isEligible
                        ? 'bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/40'
                        : 'bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/40'
                    }`}
                  >
                    {result.isEligible ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span>{result.matchScore}%</span>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] font-mono">
                        {result.schemeCode}
                      </span>
                      <span className="text-xs font-semibold text-[#5C5952]">
                        {scheme.category}
                      </span>
                      {result.isEligible ? (
                        <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-0.5 rounded-full border border-[#4F6D44]/30 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> {t('statusEligible', '100% Eligible')}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#D48C45] bg-[#F8EFE6] px-2.5 py-0.5 rounded-full border border-[#D48C45]/30 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> {result.failedCriteria.length} {t('whatIsMissing', 'Criteria Missing')}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#2D332A] font-serif">{result.schemeName}</h3>
                    <p className="text-xs text-[#5C5952]">{scheme.ministry}</p>
                  </div>
                </div>

                {/* Right quick financial pill & expand icon */}
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <span className="text-xs text-[#5C5952] block">{t('statEstimatedSubsidy', 'Potential Govt Subsidy')}</span>
                    <span className="text-sm font-bold text-[#4F6D44] font-mono">
                      {(result.potentialSubsidyAmount || 0) > 0
                        ? `₹${(result.potentialSubsidyAmount || 0).toLocaleString('en-IN')}`
                        : t('collateralFreeBadge', 'Concessional Loan')}
                    </span>
                  </div>

                  <div className="p-1 rounded-full bg-[#FAF9F6] text-[#5C5952]">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {/* Expanded Details Pane */}
              {isExpanded && (
                <div className="p-5 pt-0 border-t border-[#F0EEE6] space-y-5 bg-[#FAF9F6]/60 rounded-b-xl">
                  {/* Financial & Benefits Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 text-xs">
                    <div className="bg-white p-3 rounded-lg border border-[#E0DED7]">
                      <span className="text-[#5C5952] block font-medium">{t('bankLoan', 'Estimated Loan')}</span>
                      <span className="text-sm font-bold text-[#2D332A] font-mono">
                        ₹{(result.potentialLoanAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-[#E0DED7]">
                      <span className="text-[#5C5952] block font-medium">{t('ownContribution', 'Promoter Margin (Own)')}</span>
                      <span className="text-sm font-bold text-[#4F6D44] font-mono">
                        ₹{(result.requiredOwnContribution || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-[#E0DED7]">
                      <span className="text-[#5C5952] block font-medium">{t('statMonthlyEmi', 'Estimated Monthly EMI')}</span>
                      <span className="text-sm font-bold text-[#2D332A] font-mono">
                        ₹{(result.estimatedEmiMonthly || 0).toLocaleString('en-IN')} / mo
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-[#E0DED7]">
                      <span className="text-[#5C5952] block font-medium">{t('collateralFreeBadge', 'Collateral Requirement')}</span>
                      <span className="text-sm font-bold text-[#4F6D44]">
                        {scheme.collateralFree ? `✅ 100% ${t('collateralFreeBadge', 'Collateral-Free')}` : 'Standard Norms'}
                      </span>
                    </div>
                  </div>

                  {/* Criteria Inspection Grid: Passed vs Failed */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Passed Criteria */}
                    <div className="bg-white p-4 rounded-xl border border-[#4F6D44]/30 shadow-2xs">
                      <h4 className="text-xs font-bold text-[#4F6D44] uppercase tracking-wider mb-3 flex items-center gap-1.5 font-serif">
                        <CheckCircle className="w-4 h-4 text-[#4F6D44]" />
                        <span>{t('whatYouNeed', 'Passed Rule Criteria')} ({result.passedCriteria.length})</span>
                      </h4>
                      <div className="space-y-2 text-xs">
                        {result.passedCriteria.map((c, i) => (
                          <div key={i} className="p-2 rounded bg-[#E0E7D8]/40 border border-[#4F6D44]/20 flex items-start gap-2">
                            <span className="text-[#4F6D44] font-bold mt-0.5">✓</span>
                            <div>
                              <strong className="text-[#2D332A] font-semibold">{c.criterion}:</strong>{' '}
                              <span className="text-[#5C5952]">{c.valueFound}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Failed Criteria / Gaps */}
                    <div className="bg-white p-4 rounded-xl border border-[#D48C45]/30 shadow-2xs">
                      <h4 className="text-xs font-bold text-[#D48C45] uppercase tracking-wider mb-3 flex items-center gap-1.5 font-serif">
                        <AlertTriangle className="w-4 h-4 text-[#D48C45]" />
                        <span>{t('whatIsMissing', 'Failed Requirements & Actionable Gaps')} ({result.failedCriteria.length})</span>
                      </h4>
                      {result.failedCriteria.length === 0 ? (
                        <div className="p-4 rounded-lg bg-[#E0E7D8]/60 text-[#4F6D44] text-xs font-medium text-center">
                          🎉 {t('statusEligible', 'Zero criteria gaps! All statutory requirements are satisfied based on your profile inputs.')}
                        </div>
                      ) : (
                        <div className="space-y-3.5 text-xs">
                          {result.failedCriteria.map((gap, i) => (
                            <div key={i} className="p-3.5 rounded-lg bg-[#FDF8F3] border border-[#D48C45]/30 space-y-2.5">
                              {/* Header & Status */}
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EEE6] pb-2">
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-[#D48C45]"></span>
                                  <span className="font-bold text-[#2D332A] text-sm font-serif">{gap.criterion}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#FDE8E8] text-[#C53030] px-2 py-0.5 rounded border border-[#C53030]/20">
                                    {t('statusIneligible', 'Status: Not Satisfied')}
                                  </span>
                                  <span className="text-[10px] font-semibold bg-[#D48C45] text-white px-2 py-0.5 rounded">
                                    Timeline: {gap.fixTimeline}
                                  </span>
                                </div>
                              </div>

                              {/* Requirement Table: User's Value vs Required Value */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white p-2.5 rounded-lg border border-[#E0DED7]">
                                <div className="space-y-0.5">
                                  <span className="text-[11px] font-semibold text-[#5C5952] block">👤 User's Registered Value:</span>
                                  <span className="font-mono font-bold text-[#C53030] text-xs">
                                    {gap.currentValue || 'Not provided'}
                                  </span>
                                </div>
                                <div className="space-y-0.5 sm:border-l sm:border-[#E0DED7] sm:pl-3">
                                  <span className="text-[11px] font-semibold text-[#5C5952] block">📋 Required Statutory Value:</span>
                                  <span className="font-mono font-bold text-[#2D6A4F] text-xs">
                                    {gap.requiredValue || 'Mandatory standard'}
                                  </span>
                                </div>
                              </div>

                              {/* Official Reason */}
                              <div className="text-[#5C5952] leading-relaxed text-xs">
                                <strong className="text-[#2D332A]">Official Gazette Reason:</strong> {gap.reason}
                              </div>

                              {/* Useful Next Steps */}
                              <div className="text-[11px] text-[#2D332A] bg-white p-2.5 rounded border border-[#D48C45]/20 space-y-1.5">
                                <div className="flex items-center gap-1.5 text-[#D48C45] font-bold text-xs">
                                  <ArrowRight className="w-3.5 h-3.5" />
                                  <span>{t('howToFix', 'Recommended Next Steps to Qualify')}:</span>
                                </div>
                                <p className="text-[#5C5952] pl-5">{gap.howToFix}</p>
                                {gap.actionSteps && gap.actionSteps.length > 0 && (
                                  <ul className="list-disc pl-9 space-y-1 text-[#5C5952] mt-1">
                                    {gap.actionSteps.map((step, sIdx) => (
                                      <li key={sIdx}>{step}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              {/* Alternative Schemes Recommendations if available */}
                              {gap.alternativeSchemes && gap.alternativeSchemes.length > 0 && (
                                <div className="bg-[#FAF9F6] p-2.5 rounded border border-[#CCC8BE] text-[11px] space-y-1.5">
                                  <span className="font-bold text-[#2D332A] block">
                                    💡 {t('actionExploreSchemes', 'Immediate Alternative Schemes')}:
                                  </span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {gap.alternativeSchemes.map((alt, aIdx) => (
                                      <div key={aIdx} className="bg-white p-2 rounded border border-[#E0DED7]">
                                        <div className="flex items-center justify-between mb-0.5">
                                          <span className="font-bold text-[#2D6A4F]">{alt.schemeCode}</span>
                                          <span className="text-[10px] font-semibold text-[#D48C45] font-mono">{alt.matchScore}% Match</span>
                                        </div>
                                        <div className="text-[10px] text-[#5C5952] line-clamp-1">{alt.schemeName}</div>
                                        <div className="text-[10px] text-[#4F6D44] font-medium mt-1">✨ {alt.advantage}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (onViewRoadmap) onViewRoadmap(scheme);
                          setActiveTab('action-roadmap');
                        }}
                        className="px-3.5 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>{t('actionViewRoadmap', 'View Step-by-Step Roadmap')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (onPlanFinance) onPlanFinance(scheme);
                          setActiveTab('financial-planner');
                        }}
                        className="px-3.5 py-2 bg-[#2D332A] hover:bg-[#3E4639] text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Coins className="w-3.5 h-3.5 text-[#D48C45]" />
                        <span>{t('actionEMIPlan', 'Simulate EMI & Subsidy')}</span>
                      </button>
                    </div>

                    {result.failedCriteria.length > 0 && onCheckGaps && (
                      <button
                        onClick={() => {
                          onCheckGaps(scheme);
                          setActiveTab('gap-analyzer');
                        }}
                        className="px-3.5 py-2 bg-[#F8EFE6] hover:bg-[#F0EEE6] text-[#D48C45] font-bold text-xs rounded-lg flex items-center gap-1.5 border border-[#D48C45]/40 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#D48C45]" />
                        <span>{t('actionFixGaps', { count: result.failedCriteria.length })}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="eligibility"
        setActiveTab={setActiveTab}
        nextStepOverride="gap-analyzer"
        prevStepOverride="matching"
      />
    </div>
  );
};
