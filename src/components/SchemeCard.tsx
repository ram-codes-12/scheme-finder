import React from 'react';
import { Shield, ArrowRight, CheckCircle, AlertCircle, ExternalLink, HelpCircle, FileSpreadsheet, Percent, Coins, Landmark } from 'lucide-react';
import { Scheme, EligibilityResult } from '../types';
import { getVerifiedSchemeLink, safeOpenExternalLink } from '../utils/externalLinks';
import { useLanguage } from '../context/LanguageContext';

interface SchemeCardProps {
  scheme: Scheme;
  evaluation?: EligibilityResult;
  onSelectScheme?: (scheme: Scheme) => void;
  onCheckGaps?: (scheme: Scheme) => void;
  onViewRoadmap?: (scheme: Scheme) => void;
  onPlanFinance?: (scheme: Scheme) => void;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({
  scheme,
  evaluation,
  onSelectScheme,
  onCheckGaps,
  onViewRoadmap,
  onPlanFinance,
}) => {
  const { t } = useLanguage();
  const isEligible = evaluation ? evaluation.isEligible : undefined;
  const matchScore = evaluation ? evaluation.matchScore : undefined;

  // Maximum potential subsidy rate
  const maxSubsidy = Math.max(
    scheme.subsidyRate.generalUrban,
    scheme.subsidyRate.generalRural,
    scheme.subsidyRate.specialUrban,
    scheme.subsidyRate.specialRural
  );

  const schemeCodeLower = (scheme.code || scheme.id || 'scheme').toLowerCase();
  const linkStatus = getVerifiedSchemeLink(scheme);

  return (
    <div
      id={`scheme-card-${schemeCodeLower}`}
      className="bg-white rounded-xl border border-[#E0DED7] shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between overflow-hidden"
    >
      {/* Card Header & Badge Strip */}
      <div className="p-5 border-b border-[#F0EEE6]">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
              {scheme.code}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F0EEE6] text-[#5C5952]">
              {scheme.category}
            </span>
            {scheme.collateralFree && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/30 flex items-center gap-1">
                <Shield className="w-3 h-3 text-[#D48C45]" /> {t('collateralFreeBadge', 'Collateral-Free')}
              </span>
            )}
          </div>

          {/* Eligibility Tag if available */}
          {evaluation !== undefined && (
            <div>
              {isEligible ? (
                <div className="flex items-center gap-1 text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] border border-[#4F6D44]/40 px-2.5 py-1 rounded-full">
                  <CheckCircle className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('statusEligible', 'Eligible (100%)')}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs font-bold text-[#D48C45] bg-[#F8EFE6] border border-[#D48C45]/40 px-2.5 py-1 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5 text-[#D48C45]" />
                  <span>{matchScore}% {t('statusModerateMatch', 'Match')} ({evaluation.failedCriteria.length} {t('actionable_gaps', 'Gaps')})</span>
                </div>
              )}
            </div>
          )}
        </div>

        <h3 className="text-base font-bold text-[#2D332A] line-clamp-1 hover:text-[#4F6D44] transition-colors font-serif">
          {scheme.name}
        </h3>
        <p className="text-xs text-[#5C5952] font-medium mt-0.5 flex items-center gap-1">
          <Landmark className="w-3 h-3 text-[#96938A]" />
          {scheme.ministry}
        </p>

        <p className="text-xs text-[#5C5952] mt-2.5 line-clamp-2 leading-relaxed">
          {scheme.shortSummary || scheme.description}
        </p>
      </div>

      {/* Financial Key Highlights Grid */}
      <div className="grid grid-cols-3 gap-2 p-4 bg-[#FAF9F6] border-b border-[#F0EEE6] text-xs">
        <div>
          <span className="text-[11px] text-[#5C5952] font-medium block">{t('maxFunding', 'Max Funding')}</span>
          <span className="font-bold text-[#2D332A] text-sm">
            ₹{((scheme.maxFunding || scheme.maxProjectCost) / 100000).toFixed(1)} L
          </span>
        </div>
        <div>
          <span className="text-[11px] text-[#5C5952] font-medium block">{t('govtSubsidy', 'Govt Subsidy')}</span>
          <span className="font-bold text-[#4F6D44] text-sm">
            {maxSubsidy > 0 ? `Up to ${maxSubsidy}%` : 'Concessional'}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-[#5C5952] font-medium block">{t('promoterMargin', 'Promoter Margin')}</span>
          <span className="font-bold text-[#2D332A] text-sm">
            {scheme.marginMoneyPercent.special}% - {scheme.marginMoneyPercent.general}%
          </span>
        </div>
      </div>

      {/* Key Benefits or Gap Warning */}
      <div className="p-4 flex-1">
        {evaluation && evaluation.failedCriteria.length > 0 ? (
          <div className="bg-[#F8EFE6] border border-[#D48C45]/30 rounded-lg p-2.5 text-xs text-[#2D332A] mb-3">
            <span className="font-semibold block text-[#D48C45] mb-1">
              {t('topActionableGap', 'Top Actionable Gap:')}
            </span>
            <p className="line-clamp-2 text-[#5C5952]">
              {evaluation.failedCriteria[0].criterion}: {evaluation.failedCriteria[0].howToFix}
            </p>
          </div>
        ) : (
          <div className="space-y-1 text-xs text-[#5C5952] mb-3">
            <div className="flex items-center gap-1.5 font-medium text-[#2D332A]">
              <Coins className="w-3.5 h-3.5 text-[#D48C45]" />
              <span>
                {t('repaymentPeriod', {
                  years: scheme.repaymentPeriodYears,
                  moratorium: scheme.moratoriumMonths
                })}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[#5C5952]">
              <Percent className="w-3.5 h-3.5 text-[#4F6D44]" />
              <span>{t('nodalAgency', 'Nodal Agency')}: {scheme.nodalAgency}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="p-4 pt-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EEE6] mt-auto bg-white">
        <div className="flex items-center gap-2">
          {onViewRoadmap && (
            <button
              id={`btn-roadmap-${schemeCodeLower}`}
              onClick={() => onViewRoadmap(scheme)}
              className="text-xs font-semibold text-[#4F6D44] hover:text-[#3E5635] flex items-center gap-1 px-2 py-1.5 rounded hover:bg-[#E0E7D8]/50 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{t('actionViewRoadmap', 'Roadmap')}</span>
            </button>
          )}
          {onPlanFinance && (
            <button
              id={`btn-finance-${schemeCodeLower}`}
              onClick={() => onPlanFinance(scheme)}
              className="text-xs font-semibold text-[#5C5952] hover:text-[#2D332A] flex items-center gap-1 px-2 py-1.5 rounded hover:bg-[#F0EEE6] transition-colors cursor-pointer"
            >
              <Percent className="w-3.5 h-3.5" />
              <span>{t('actionEMIPlan', 'EMI Plan')}</span>
            </button>
          )}
          {linkStatus.isValid ? (
            <a
              id={`link-official-${schemeCodeLower}`}
              href={linkStatus.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => safeOpenExternalLink(linkStatus.url, scheme.name, e)}
              className="text-xs text-[#4F6D44] hover:text-[#3E5635] px-2 py-1.5 rounded hover:bg-[#E0E7D8]/60 transition-colors flex items-center gap-1 font-semibold"
              title={`Visit Official Portal: ${linkStatus.url}`}
            >
              <span>{t('actionOfficialPortal', 'Official Portal')}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span
              id={`link-unverified-${schemeCodeLower}`}
              className="text-[11px] text-[#96938A] italic px-1 py-1"
              title={linkStatus.unverifiedMessage}
            >
              Official application link not verified
            </span>
          )}
        </div>

        <div>
          {evaluation && !evaluation.isEligible && onCheckGaps ? (
            <button
              id={`btn-fix-gaps-${schemeCodeLower}`}
              onClick={() => onCheckGaps(scheme)}
              className="text-xs font-bold text-white bg-[#D48C45] hover:bg-[#B87532] px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-white" />
              <span>{t('actionFixGaps', { count: evaluation.failedCriteria.length })}</span>
            </button>
          ) : (
            <button
              id={`btn-apply-check-${schemeCodeLower}`}
              onClick={() => onSelectScheme ? onSelectScheme(scheme) : (onViewRoadmap ? onViewRoadmap(scheme) : null)}
              className="text-xs font-bold text-white bg-[#4F6D44] hover:bg-[#3E5635] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
            >
              <span>{t('actionViewDetails', 'View Details')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
