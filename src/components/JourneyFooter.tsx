import React from 'react';
import { ArrowLeft, ArrowRight, LayoutDashboard, CheckCircle2 } from 'lucide-react';
import { getJourneySteps } from './JourneyHeader';
import { useLanguage } from '../context/LanguageContext';
import { LanguageCode } from '../types';

interface JourneyFooterProps {
  currentTab: string;
  setActiveTab: (tab: string) => void;
  nextStepOverride?: string;
  prevStepOverride?: string;
  currentLanguage?: LanguageCode;
}

export const JourneyFooter: React.FC<JourneyFooterProps> = ({
  currentTab,
  setActiveTab,
  nextStepOverride,
  prevStepOverride,
  currentLanguage
}) => {
  const { currentLanguage: ctxLang, t } = useLanguage();
  const lang = currentLanguage || ctxLang;
  const steps = getJourneySteps(lang);

  const currentStep = steps.find(s => s.tabKey === currentTab) || steps[0];
  const currentIndex = currentStep.number;

  const prevStep = prevStepOverride
    ? steps.find(s => s.tabKey === prevStepOverride)
    : currentIndex > 1
    ? steps[currentIndex - 2]
    : null;

  const nextStep = nextStepOverride
    ? steps.find(s => s.tabKey === nextStepOverride)
    : currentIndex < 11
    ? steps[currentIndex]
    : null;

  return (
    <div className="mt-10 pt-6 border-t border-[#E2E0D8] bg-white rounded-2xl p-5 border shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Previous Button */}
        <div>
          {prevStep ? (
            <button
              id="journey-footer-prev-btn"
              onClick={() => setActiveTab(prevStep.tabKey)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D5D3CB] bg-[#F8F7F3] hover:bg-[#EFECE6] text-[#1E241C] text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4 text-[#5C6157]" />
              <div className="text-left">
                <div className="text-[10px] text-[#858A80] font-normal">
                  {t('journeyPrevBtn', { number: prevStep.number })}
                </div>
                <div className="font-display">{prevStep.title}</div>
              </div>
            </button>
          ) : (
            <button
              id="journey-footer-home-btn"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D5D3CB] bg-[#F8F7F3] hover:bg-[#EFECE6] text-[#1E241C] text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <LayoutDashboard className="w-4 h-4 text-[#D97706]" />
              <span>{t('journeyCentralHubBtn', 'Central Hub')}</span>
            </button>
          )}
        </div>

        {/* Center: State Synchronization Badge & Return to Hub */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2D6A4F] text-[11px] font-semibold border border-[#2D6A4F]/30 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t('journeyDatabaseSynced', 'Shared Database Synced')}</span>
          </div>

          <button
            onClick={() => setActiveTab('home')}
            className="text-xs font-semibold text-[#5C6157] hover:text-[#1E241C] underline cursor-pointer transition-colors"
          >
            {t('journeyBackToHub', 'Back to Dashboard Hub')}
          </button>
        </div>

        {/* Next Button */}
        <div>
          {nextStep ? (
            <button
              id="journey-footer-next-btn"
              onClick={() => setActiveTab(nextStep.tabKey)}
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold transition-all shadow-sm cursor-pointer hover:shadow-md hover:scale-[1.01]"
            >
              <div className="text-right">
                <div className="text-[10px] text-[#A7D7C5] font-normal">
                  {t('journeyNextBtn', { number: nextStep.number })}
                </div>
                <div className="font-display">{nextStep.title}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          ) : (
            <button
              id="journey-footer-complete-btn"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F261C] hover:bg-[#2F392B] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4 text-[#FBBF24]" />
              <div className="text-right">
                <div className="text-[10px] text-[#A5A399] font-normal">
                  {t('journeyCompleteBtn', 'Journey Completed')}
                </div>
                <div className="font-display">{t('journeyCentralHubBtn', 'View Central Hub')}</div>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
