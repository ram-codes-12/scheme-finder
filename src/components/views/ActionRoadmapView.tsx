import React, { useState } from 'react';
import {
  Compass,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Building,
  Landmark,
  ShieldCheck,
  ArrowRight,
  Printer,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Award,
  Loader2,
  Download
} from 'lucide-react';
import { Scheme, EntrepreneurProfile } from '../../types';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import { getVerifiedSchemeLink, safeOpenExternalLink } from '../../utils/externalLinks';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { generateAndDownloadDossierPdf } from '../../services/dossierPdfGenerator';

interface ActionRoadmapViewProps {
  profile: EntrepreneurProfile;
  selectedSchemeForRoadmap?: Scheme | null;
  setActiveTab: (tab: string) => void;
}

export const ActionRoadmapView: React.FC<ActionRoadmapViewProps> = ({
  profile,
  selectedSchemeForRoadmap,
  setActiveTab
}) => {
  const [activeSchemeCode, setActiveSchemeCode] = useState<string>(
    selectedSchemeForRoadmap?.code || 'PMEGP'
  );
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const activeScheme = VERIFIED_SCHEMES.find(s => s.code === activeSchemeCode) || VERIFIED_SCHEMES[0];

  const toggleStep = (stepKey: string) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepKey]: !prev[stepKey]
    }));
  };

  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleExportPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await generateAndDownloadDossierPdf({ profile });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const totalChecklistItems = activeScheme.milestones.reduce((acc, m) => {
    const list = m.checklist || m.mandatoryDocs || [];
    return acc + list.length;
  }, 0);
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercent = totalChecklistItems > 0 ? Math.round((completedCount / totalChecklistItems) * 100) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="action-roadmap"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">Personalized Action Roadmap</h1>
              <p className="text-xs text-[#5C5952]">
                Chronological milestone checklist from initial DPR preparation to Task Force approval, bank sanction, and subsidy release.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPdf}
            disabled={isExporting}
            className="px-3.5 py-2 bg-[#FAF9F6] hover:bg-[#F0EEE6] text-[#2D332A] text-xs font-semibold rounded-lg border border-[#E0DED7] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-[#4F6D44] animate-spin" />
                <span>Generating Dossier PDF...</span>
              </>
            ) : downloadSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span className="text-[#2D6A4F]">Dossier Downloaded ✓</span>
              </>
            ) : (
              <>
                <Printer className="w-3.5 h-3.5 text-[#5C5952]" />
                <span>Export Official Dossier</span>
              </>
            )}
          </button>

          <button
            onClick={() => setActiveTab('support-centers')}
            className="px-3.5 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Find District DIC Office →</span>
          </button>
        </div>
      </div>

      {/* Scheme Selector Tabs */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-4 shadow-xs">
        <label className="text-xs font-bold text-[#2D332A] block mb-2 font-serif">
          Select Scheme for Step-by-Step Roadmap:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {VERIFIED_SCHEMES.map((s) => (
            <button
              key={s.code}
              onClick={() => setActiveSchemeCode(s.code)}
              className={`px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                activeSchemeCode === s.code
                  ? 'bg-[#4F6D44] text-white shadow-xs'
                  : 'bg-[#FAF9F6] text-[#5C5952] hover:bg-[#F0EEE6] border border-[#E0DED7]'
              }`}
            >
              <span>{s.code}</span>
              <span className="text-[10px] font-normal opacity-80">({s.milestones.length} Milestones)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scheme Header Summary & Progress Meter */}
      <div className="bg-[#2D332A] text-white rounded-xl p-6 shadow-md border border-[#3E4639] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#3E4639] text-[#D48C45] border border-[#4F6D44]/30">
                {activeScheme.code}
              </span>
              <span className="text-xs text-[#D1CFCA]">{activeScheme.ministry}</span>
            </div>
            <h2 className="text-lg font-bold text-white font-serif">{activeScheme.name}</h2>
            <p className="text-xs text-[#FAF9F6]/80 mt-1 max-w-2xl">
              Nodal Agency: <strong className="text-white">{activeScheme.nodalAgency}</strong> • Official Portal:{' '}
              {(() => {
                const linkStatus = getVerifiedSchemeLink(activeScheme);
                return linkStatus.isValid ? (
                  <a
                    id={`roadmap-header-link-${activeScheme.code.toLowerCase()}`}
                    href={linkStatus.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => safeOpenExternalLink(linkStatus.url, activeScheme.name, e)}
                    className="text-[#D48C45] hover:text-[#E8A55E] underline font-medium inline-flex items-center gap-1"
                    title={`Visit Official Portal: ${linkStatus.url}`}
                  >
                    <span>{linkStatus.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-[#96938A] italic">Official application link not verified</span>
                );
              })()}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-[#D1CFCA] uppercase font-serif">Roadmap Progress</span>
            <div className="text-2xl font-extrabold text-[#D48C45] font-mono">
              {progressPercent}% <span className="text-xs font-normal text-[#96938A]">({completedCount}/{totalChecklistItems} tasks)</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#1F231D] h-2.5 rounded-full overflow-hidden">
          <div
            style={{ width: `${progressPercent}%` }}
            className="h-full bg-[#4F6D44] rounded-full transition-all duration-300"
          />
        </div>
      </div>

      {/* Milestones Vertical Step-by-Step Flow */}
      <div className="space-y-6">
        {activeScheme.milestones.map((milestone, idx) => {
          const stepNum = milestone.stepNumber || milestone.step || idx + 1;
          const itemsList = milestone.checklist || milestone.mandatoryDocs || [];
          const estDays = milestone.expectedDurationDays || milestone.estimatedDays || 5;
          const nodal = milestone.authorityName || milestone.nodalOffice || 'Nodal Office';

          return (
            <div
              key={stepNum}
              className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs relative"
            >
              {/* Step Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4 border-b border-[#F0EEE6] pb-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#4F6D44] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    {stepNum}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#2D332A] font-serif">{milestone.title}</h3>
                    <p className="text-xs text-[#5C5952] mt-0.5 leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1 text-[#5C5952] bg-[#FAF9F6] px-2.5 py-1 rounded-md font-medium border border-[#E0DED7]">
                    <Clock className="w-3.5 h-3.5 text-[#96938A]" />
                    <span>Est: <strong className="text-[#2D332A]">{estDays} Days</strong></span>
                  </div>
                  <div className="flex items-center gap-1 text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-md font-semibold border border-[#4F6D44]/30">
                    <Building className="w-3.5 h-3.5 text-[#4F6D44]" />
                    <span>{nodal}</span>
                  </div>
                </div>
              </div>

              {/* Checklist Items */}
              <div className="space-y-2.5 text-xs">
                <span className="font-bold text-[#2D332A] uppercase tracking-wider text-[11px] block font-serif">
                  Required Action Checklist:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {itemsList.map((item, cIdx) => {
                    const stepKey = `${activeScheme.code}-${stepNum}-${cIdx}`;
                    const isDone = Boolean(completedSteps[stepKey]);

                    return (
                      <div
                        key={cIdx}
                        onClick={() => toggleStep(stepKey)}
                        className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                          isDone
                            ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A] line-through opacity-80'
                            : 'bg-[#FAF9F6] border-[#E0DED7] text-[#2D332A] hover:bg-[#F0EEE6]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => {}}
                          className="mt-0.5 h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                        />
                        <span className="leading-snug font-medium">{item}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Portal Direct Action link */}
              {stepNum === 3 && (() => {
                const linkStatus = getVerifiedSchemeLink(activeScheme);
                return linkStatus.isValid ? (
                  <div className="mt-4 pt-3 border-t border-[#F0EEE6] flex items-center justify-between text-xs">
                    <span className="text-[#5C5952]">Ready to submit online?</span>
                    <a
                      id={`roadmap-step3-link-${activeScheme.code.toLowerCase()}`}
                      href={linkStatus.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => safeOpenExternalLink(linkStatus.url, activeScheme.name, e)}
                      className="px-3 py-1.5 bg-[#4F6D44] text-white font-bold rounded-lg flex items-center gap-1 hover:bg-[#3E5635] cursor-pointer shadow-xs"
                      title={`Open official portal: ${linkStatus.url}`}
                    >
                      <span>Open {activeScheme.code} Official Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ) : null;
              })()}
            </div>
          );
        })}
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="action-roadmap"
        setActiveTab={setActiveTab}
        nextStepOverride="readiness-score"
        prevStepOverride="gap-analyzer"
      />
    </div>
  );
};
