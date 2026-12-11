import React from 'react';
import {
  User,
  Briefcase,
  Calculator,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Compass,
  Award,
  Layers,
  MapPin,
  Bot,
  LayoutDashboard,
  Check,
  ChevronRight
} from 'lucide-react';
import { EntrepreneurProfile, EligibilityResult, ReadinessScoreResult, LanguageCode } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getTranslation } from '../utils/translations';

export interface JourneyStepDef {
  number: number;
  id: string;
  tabKey: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const getJourneySteps = (lang: LanguageCode = 'en'): JourneyStepDef[] => {
  const t = getTranslation(lang);

  return [
    {
      number: 1,
      id: 'profile-personal',
      tabKey: 'profile',
      title: t.stepTitleProfile,
      shortTitle: t.tabProfile || '1. Profile',
      subtitle: t.stepSubtitleProfile,
      icon: User
    },
    {
      number: 2,
      id: 'business-requirements',
      tabKey: 'business-req',
      title: t.stepTitleBusinessReq,
      shortTitle: t.tabBusinessReq || '2. Requirements',
      subtitle: t.stepSubtitleBusinessReq,
      icon: Briefcase
    },
    {
      number: 3,
      id: 'financial-planner',
      tabKey: 'financial-planner',
      title: t.stepTitleFinance,
      shortTitle: `3. ${t.tabFinancialPlanner}`,
      subtitle: t.stepSubtitleFinance,
      icon: Calculator
    },
    {
      number: 4,
      id: 'scheme-matcher',
      tabKey: 'matching',
      title: t.stepTitleMatching,
      shortTitle: `4. ${t.tabMatching}`,
      subtitle: t.stepSubtitleMatching,
      icon: Sparkles
    },
    {
      number: 5,
      id: 'eligibility-engine',
      tabKey: 'eligibility',
      title: t.stepTitleEligibility,
      shortTitle: `5. ${t.tabEligibility}`,
      subtitle: t.stepSubtitleEligibility,
      icon: CheckCircle
    },
    {
      number: 6,
      id: 'gap-analyzer',
      tabKey: 'gap-analyzer',
      title: t.stepTitleGapAnalyzer,
      shortTitle: `6. ${t.tabGapAnalyzer}`,
      subtitle: t.stepSubtitleGapAnalyzer,
      icon: HelpCircle
    },
    {
      number: 7,
      id: 'action-plan',
      tabKey: 'action-roadmap',
      title: t.stepTitleActionPlan,
      shortTitle: `7. ${t.tabActionRoadmap}`,
      subtitle: t.stepSubtitleActionPlan,
      icon: Compass
    },
    {
      number: 8,
      id: 'readiness-score',
      tabKey: 'readiness-score',
      title: t.stepTitleReadiness,
      shortTitle: `8. ${t.tabReadinessScore}`,
      subtitle: t.stepSubtitleReadiness,
      icon: Award
    },
    {
      number: 9,
      id: 'combination-optimizer',
      tabKey: 'combination-optimizer',
      title: t.stepTitleCombination,
      shortTitle: `9. ${t.tabCombinationOptimizer}`,
      subtitle: t.stepSubtitleCombination,
      icon: Layers
    },
    {
      number: 10,
      id: 'support-centers',
      tabKey: 'support-centers',
      title: t.stepTitleSupportCenters,
      shortTitle: `10. ${t.tabSupportCenters}`,
      subtitle: t.stepSubtitleSupportCenters,
      icon: MapPin
    },
    {
      number: 11,
      id: 'ai-assistant',
      tabKey: 'ai-assistant',
      title: t.stepTitleAIAssistant,
      shortTitle: `11. ${t.tabAIAssistant}`,
      subtitle: t.stepSubtitleAIAssistant,
      icon: Bot
    }
  ];
};

export const JOURNEY_STEPS: JourneyStepDef[] = getJourneySteps('en');

interface JourneyHeaderProps {
  currentTab: string;
  setActiveTab: (tab: string) => void;
  profile: EntrepreneurProfile;
  evaluations?: EligibilityResult[];
  readinessResult?: ReadinessScoreResult;
  currentLanguage?: LanguageCode;
}

export const JourneyHeader: React.FC<JourneyHeaderProps> = ({
  currentTab,
  setActiveTab,
  profile,
  evaluations,
  readinessResult,
  currentLanguage
}) => {
  const { currentLanguage: ctxLang, t } = useLanguage();
  const lang = currentLanguage || ctxLang;
  const steps = getJourneySteps(lang);

  // Determine current step index
  const currentStep = steps.find(
    s => s.tabKey === currentTab || (currentTab === 'profile' && s.number === 1)
  ) || steps[0];

  const currentStepIndex = currentStep ? currentStep.number : 1;

  // Check completion flags for each step
  const getStepStatus = (stepNum: number) => {
    switch (stepNum) {
      case 1:
        return Boolean(profile.fullName && profile.age >= 18 && profile.socialCategory && profile.state);
      case 2:
        return Boolean(profile.sector && profile.estimatedProjectCost > 0);
      case 3:
        return Boolean(profile.estimatedProjectCost > 0);
      case 4:
        return Boolean(evaluations && evaluations.length > 0);
      case 5:
        return Boolean(evaluations && evaluations.some(e => e.isEligible));
      case 6:
        return Boolean(evaluations && evaluations.some(e => !e.isEligible));
      case 7:
        return true;
      case 8:
        return (readinessResult?.overallScore ?? 0) > 0;
      case 9:
        return true;
      case 10:
        return Boolean(profile.district);
      case 11:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="gov-card rounded-2xl mb-6 overflow-hidden border border-[#E2E0D8] shadow-xs">
      {/* Top Banner with Title, Step Badge & Hub Button */}
      <div className="bg-[#F8F7F3] px-4 sm:px-6 py-3.5 border-b border-[#E2E0D8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            id="journey-return-to-dashboard"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1F261C] text-white hover:bg-[#2F392B] text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>{t('journeyCentralHubBtn', 'Central Hub')}</span>
          </button>
          <div className="h-4 w-px bg-[#E2E0D8] hidden sm:block" />
          <span className="text-xs font-bold text-[#2D6A4F] bg-[#E8F5E9] px-3 py-0.5 rounded-full border border-[#2D6A4F]/30 font-mono">
            {t('journeyStepCounter', { current: currentStepIndex, total: 11 })}
          </span>
          <span className="text-xs font-bold text-[#1E241C] hidden md:inline truncate max-w-xs font-display">
            {currentStep.title}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#5C6157]">
          <span className="hidden lg:inline text-[#858A80]">{t('personaLabel', 'Beneficiary:')}</span>
          <span className="font-semibold text-[#1E241C] bg-white px-2.5 py-1 rounded-lg border border-[#E2E0D8] shadow-2xs">
            {profile.fullName || t('newApplicant', 'New Applicant')} ({profile.socialCategory} • {profile.district || t('districtPlaceholder', 'District')})
          </span>
        </div>
      </div>

      {/* Horizontal Scrollable Step Stepper */}
      <div className="p-3 sm:p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-[#D1CFCA] bg-white">
        <div className="flex items-center gap-2 min-w-max pb-1">
          {steps.map((step) => {
            const isCurrent = step.tabKey === currentTab || (currentTab === 'profile' && step.number === 1 && currentStep.number === 1);
            const isDone = getStepStatus(step.number);

            return (
              <button
                key={step.id}
                id={`journey-step-btn-${step.number}`}
                onClick={() => setActiveTab(step.tabKey)}
                className={`group flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs transition-all border text-left cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1F261C] text-white border-[#1F261C] shadow-md ring-2 ring-[#2D6A4F]/30'
                    : isDone
                    ? 'bg-[#F8F7F3] hover:bg-[#E8F5E9] text-[#1E241C] border-[#D5D3CB]'
                    : 'bg-white hover:bg-[#F8F7F3] text-[#858A80] border-[#E2E0D8]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-transform ${
                    isCurrent
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : isDone
                      ? 'bg-[#2D6A4F] text-white'
                      : 'bg-[#E2E0D8] text-[#5C6157]'
                  }`}
                >
                  {isDone && !isCurrent ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step.number}
                </div>

                <div className="truncate">
                  <div className="font-semibold whitespace-nowrap">{step.shortTitle}</div>
                </div>

                {step.number < 11 && (
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 opacity-40 ${
                      isCurrent ? 'text-[#FBBF24]' : 'text-[#858A80]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
