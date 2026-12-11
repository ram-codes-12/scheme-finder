import React, { useState, useMemo } from 'react';
import {
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  Coins,
  ExternalLink,
  Bot,
  RefreshCw,
  Sliders,
  Wrench,
  Hourglass,
  ArrowUpRight,
  ShieldCheck,
  Building2,
  FileCheck,
  Check,
  RotateCcw,
  Info,
  Layers,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import {
  Scheme,
  EligibilityResult,
  EntrepreneurProfile,
  DocumentChecklist,
  FailedCriterion,
  GapClassification,
  AlternativeSchemeRecommendation
} from '../../types';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import { evaluateSchemeEligibility } from '../../services/rulesEngine';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { useLanguage } from '../../context/LanguageContext';

interface GapAnalyzerViewProps {
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  evaluations: EligibilityResult[];
  selectedSchemeForGap?: Scheme | null;
  setSelectedSchemeForGap?: (scheme: Scheme) => void;
  setActiveTab: (tab: string) => void;
}

export const GapAnalyzerView: React.FC<GapAnalyzerViewProps> = ({
  profile,
  setProfile,
  evaluations,
  selectedSchemeForGap,
  setSelectedSchemeForGap,
  setActiveTab
}) => {
  const { t, currentLanguage } = useLanguage();
  const [activeSchemeCode, setActiveSchemeCode] = useState<string>(
    selectedSchemeForGap?.code || (evaluations.find(e => !e.isEligible)?.schemeCode || 'PMEGP')
  );

  const [filterGapType, setFilterGapType] = useState<'ALL' | GapClassification>('ALL');
  const [aiExplanation, setAiExplanation] = useState<{ [gapIdx: number]: string }>({});
  const [loadingAiIdx, setLoadingAiIdx] = useState<number | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // -------------------------------------------------------------
  // SIMULATOR STATE
  // -------------------------------------------------------------
  const [simulatorActive, setSimulatorActive] = useState<boolean>(false);
  const [simulatedDocs, setSimulatedDocs] = useState<DocumentChecklist>({ ...profile.documents });
  const [simulatedCost, setSimulatedCost] = useState<number>(profile.estimatedProjectCost || 2500000);
  const [simulatedCoFounder, setSimulatedCoFounder] = useState<boolean>(false);
  const [simulatedAge, setSimulatedAge] = useState<number>(profile.age || 25);
  const [simulatedStage, setSimulatedStage] = useState<string>(profile.stage || 'new_business');

  // Active scheme and evaluation data
  const currentEvaluation = useMemo(() => {
    return evaluations.find(e => e.schemeCode === activeSchemeCode) || evaluations[0];
  }, [evaluations, activeSchemeCode]);

  const currentScheme = useMemo(() => {
    return VERIFIED_SCHEMES.find(s => s.code === activeSchemeCode) || VERIFIED_SCHEMES[0];
  }, [activeSchemeCode]);

  // Simulated Profile Clone for real-time recalculation
  const simulatedProfile: EntrepreneurProfile = useMemo(() => {
    return {
      ...profile,
      age: simulatedAge,
      documents: { ...simulatedDocs },
      estimatedProjectCost: simulatedCost,
      requestedLoanAmount: Math.max(0, simulatedCost * 0.9),
      stage: simulatedStage as any,
      socialCategory: simulatedCoFounder ? 'SC' : profile.socialCategory,
      gender: simulatedCoFounder ? 'female' : profile.gender
    };
  }, [profile, simulatedDocs, simulatedCost, simulatedCoFounder, simulatedAge, simulatedStage]);

  // Recalculated Simulated Eligibility Result
  const simulatedEvaluation = useMemo(() => {
    if (!currentScheme) return currentEvaluation;
    return evaluateSchemeEligibility(currentScheme, simulatedProfile);
  }, [currentScheme, simulatedProfile, currentEvaluation]);

  // Track simulated modifications for the "Changes Made" panel
  const simulatedChangesList = useMemo(() => {
    const changes: string[] = [];
    
    // Check documents
    if (!profile.documents.udyamRegistration && simulatedDocs.udyamRegistration) changes.push('+ Udyam MSME Registered');
    if (!profile.documents.panCard && simulatedDocs.panCard) changes.push('+ PAN Card Added');
    if (!profile.documents.projectReportDPR && simulatedDocs.projectReportDPR) changes.push('+ DPR Generated');
    if (!profile.documents.casteCertificate && simulatedDocs.casteCertificate) changes.push('+ Caste Certificate Acquired');
    if (!profile.documents.bankStatement6Months && simulatedDocs.bankStatement6Months) changes.push('+ 6M Bank Statement Uploaded');
    if (!profile.documents.gstRegistration && simulatedDocs.gstRegistration) changes.push('+ GSTIN Registered');
    if (!profile.documents.skillTrainingCertificate && simulatedDocs.skillTrainingCertificate) changes.push('+ EDP Training Completed');
    if (!profile.documents.incomeCertificate && simulatedDocs.incomeCertificate) changes.push('+ Income Certificate Acquired');

    // Check cost
    if (simulatedCost !== profile.estimatedProjectCost) {
      changes.push(`Project Cost: ₹${(simulatedCost / 100000).toFixed(1)}L (was ₹${((profile.estimatedProjectCost || 0) / 100000).toFixed(1)}L)`);
    }

    // Check co-founder
    if (simulatedCoFounder) {
      changes.push('+ Eligible Co-Founder/Partner Added (51%+ Equity)');
    }

    // Check age
    if (simulatedAge !== profile.age) {
      changes.push(`Simulated Age: ${simulatedAge} Years`);
    }

    return changes;
  }, [profile, simulatedDocs, simulatedCost, simulatedCoFounder, simulatedAge]);

  // Quick fix document handler
  const handleFixDocument = (docKeyName: string) => {
    const docMap: Record<string, keyof DocumentChecklist> = {
      'Missing Document: Udyam MSME Certificate': 'udyamRegistration',
      'Missing Document: Detailed Project Report (DPR)': 'projectReportDPR',
      'Missing Document: Caste Certificate (SC/ST/OBC)': 'casteCertificate',
      'Missing Document: GSTIN Registration Certificate': 'gstRegistration',
      'Missing Document: Skill / EDP Training Certificate': 'skillTrainingCertificate',
      'Missing Document: 6 Months Bank Statement': 'bankStatement6Months',
      'Missing Document: Income Certificate': 'incomeCertificate',
      'Missing Document: Premises Lease/Rent Agreement': 'landOrRentAgreement',
      'Missing Document: PAN Card': 'panCard',
      'Missing Document: Aadhaar Card': 'aadhaarCard'
    };

    const targetKey = docMap[docKeyName];
    if (targetKey) {
      const updatedProfile = {
        ...profile,
        documents: {
          ...profile.documents,
          [targetKey]: true
        }
      };
      setProfile(updatedProfile);
      setSimulatedDocs(prev => ({ ...prev, [targetKey]: true }));
      setSaveSuccessMsg(`Updated: Marked ${docKeyName.replace('Missing Document: ', '')} as ready.`);
      setTimeout(() => setSaveSuccessMsg(null), 3500);

      // Persist to backend
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProfile)
      }).catch(err => console.warn('Failed auto-sync profile:', err));
    }
  };

  // Apply simulated changes to real profile
  const handleApplySimulatedChanges = async () => {
    const updated = {
      ...profile,
      documents: { ...simulatedDocs },
      estimatedProjectCost: simulatedCost,
      requestedLoanAmount: Math.max(0, simulatedCost * 0.9)
    };
    setProfile(updated);
    setSaveSuccessMsg('Successfully applied simulated improvements to your official dossier!');
    setTimeout(() => setSaveSuccessMsg(null), 4000);

    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Profile sync error:', err);
    }
  };

  // Reset simulator
  const handleResetSimulator = () => {
    setSimulatedDocs({ ...profile.documents });
    setSimulatedCost(profile.estimatedProjectCost || 2500000);
    setSimulatedCoFounder(false);
    setSimulatedAge(profile.age || 25);
    setSimulatedStage(profile.stage || 'new_business');
  };

  // Ask AI explainer
  const handleAskAiForGap = async (gap: FailedCriterion, idx: number) => {
    setLoadingAiIdx(idx);
    try {
      const res = await fetch('/api/ai/explain-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          gapItem: gap,
          schemeName: currentScheme?.name || activeSchemeCode,
          language: profile.role === 'entrepreneur' ? 'English & Simple Hindi' : 'English'
        })
      });
      const ct = res.headers.get('content-type') || '';
      let data: any = null;
      if (ct.includes('application/json')) {
        data = await res.json().catch(() => null);
      }
      if (data && data.success && data.explanation) {
        setAiExplanation(prev => ({ ...prev, [idx]: data.explanation }));
      }
    } catch (err) {
      setAiExplanation(prev => ({
        ...prev,
        [idx]: `Step 1: Visit the official portal or your local District Industries Centre (DIC). Step 2: Submit your verified identity. Step 3: Complete verification in ${gap.fixTimeline}.`
      }));
    } finally {
      setLoadingAiIdx(null);
    }
  };

  // Filtered gaps list based on classification
  const failedCriteriaList = currentEvaluation?.failedCriteria || [];
  
  const filteredGaps = useMemo(() => {
    if (filterGapType === 'ALL') return failedCriteriaList;
    return failedCriteriaList.filter(gap => gap.gapType === filterGapType);
  }, [failedCriteriaList, filterGapType]);

  const fixableCount = failedCriteriaList.filter(g => g.gapType === 'Fixable Gap').length;
  const timeCount = failedCriteriaList.filter(g => g.gapType === 'Time-Based Gap').length;
  const mismatchCount = failedCriteriaList.filter(g => g.gapType === 'Scheme Mismatch').length;

  return (
    <div className="space-y-6 pb-12" id="gap-analyzer-root">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="gap-analyzer"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Toast Notification */}
      {saveSuccessMsg && (
        <div className="bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30 px-4 py-3 rounded-xl flex items-center justify-between text-xs font-semibold shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F6D44]" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button onClick={() => setSaveSuccessMsg(null)} className="text-[#4F6D44] font-bold">✕</button>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-[#F8EFE6] text-[#D48C45]">
              <HelpCircle className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">
                {t('gapAnalyzerTitle', 'Eligibility Gap Analyzer & Action Roadmap')}
              </h1>
              <p className="text-xs text-[#5C5952]">
                {t('gapAnalyzerSubtitle', 'Detailed breakdown of exact statutory rules failed, root cause diagnosis, fix action plans, and what-if simulation.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="toggle-simulator-btn"
            onClick={() => setSimulatorActive(!simulatorActive)}
            className={`px-4 py-2 text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              simulatorActive
                ? 'bg-[#D48C45] text-white'
                : 'bg-[#FAF9F6] hover:bg-[#F0EEE6] text-[#2D332A] border border-[#E0DED7]'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{simulatorActive ? t('hideRecoverySimulator', 'Hide Recovery Simulator') : t('openRecoverySimulator', 'Open Recovery Simulator')}</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className="px-4 py-2 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-[#D48C45]" />
            <span>{t('editProfileData', 'Edit Profile Data')}</span>
          </button>
        </div>
      </div>

      {/* Profile Overview Strip */}
      <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C5952]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-semibold text-[#2D332A]">
            {t('currentApplicantProfile', 'Current Applicant Profile:')} <strong className="text-[#2D332A]">{profile.fullName || 'Entrepreneur'}</strong>
          </span>
          <span className="bg-white px-2.5 py-1 rounded border border-[#E0DED7]">
            {t('stateLabel', 'State:')} <strong className="text-[#2D332A]">{profile.state || 'All India'}</strong>
          </span>
          <span className="bg-white px-2.5 py-1 rounded border border-[#E0DED7]">
            {t('categoryLabel', 'Category:')} <strong className="text-[#2D332A]">{profile.socialCategory} ({profile.gender})</strong>
          </span>
          <span className="bg-white px-2.5 py-1 rounded border border-[#E0DED7]">
            {t('sectorLabel', 'Sector:')} <strong className="text-[#2D332A]">{profile.sector}</strong>
          </span>
          <span className="bg-white px-2.5 py-1 rounded border border-[#E0DED7]">
            {t('projectCostLabel', 'Project Cost:')} <strong className="text-[#2D332A]">₹{((profile.estimatedProjectCost || 0) / 100000).toFixed(2)} {t('lakhsUnit', 'Lakhs')}</strong>
          </span>
        </div>
        <button
          onClick={() => setActiveTab('profile')}
          className="text-[#4F6D44] hover:underline font-semibold flex items-center gap-1"
        >
          <span>{t('modifyCredentials', 'Modify Credentials')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Scheme Selector Tabs */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-4 shadow-xs">
        <label className="text-xs font-bold text-[#2D332A] block mb-2 font-serif">
          {t('selectSchemeToInspectGaps', 'Select Scheme to Inspect Gaps & Root Cause:')}
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {VERIFIED_SCHEMES.map((s) => {
            const evalItem = evaluations.find(e => e.schemeCode === s.code);
            const isSelected = activeSchemeCode === s.code;
            const hasGaps = evalItem && !evalItem.isEligible;
            const gapCount = evalItem?.failedCriteria.length || 0;

            return (
              <button
                key={s.code}
                id={`gap-tab-${s.code.toLowerCase()}`}
                onClick={() => {
                  setActiveSchemeCode(s.code);
                  if (setSelectedSchemeForGap) setSelectedSchemeForGap(s);
                }}
                className={`px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#2D332A] text-white shadow-xs'
                    : hasGaps
                    ? 'bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/30 hover:bg-[#F0EEE6]'
                    : 'bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30 hover:bg-[#D4DFCC]'
                }`}
              >
                <span>{s.code}</span>
                {hasGaps ? (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-[#D48C45] text-white' : 'bg-[#D48C45]/20 text-[#D48C45]'}`}>
                    {gapCount} {gapCount === 1 ? t('gapSingular', 'Gap') : t('gapPlural', 'Gaps')}
                  </span>
                ) : (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-[#4F6D44] text-white' : 'bg-[#4F6D44]/20 text-[#4F6D44]'}`}>
                    ✓ {t('eligibleStatus', 'Eligible')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* ELIGIBILITY RECOVERY SIMULATOR (WHAT-IF SANDBOX) */}
      {/* ========================================================= */}
      {simulatorActive && (
        <div className="bg-[#2D332A] text-white rounded-xl p-6 shadow-md border border-[#3E4639] space-y-6" id="recovery-simulator-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3E4639] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-[#D48C45]/20 text-[#D48C45]">
                <Sliders className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-bold font-serif text-[#FAF9F6] flex items-center gap-2">
                  <span>{t('eligibilityRecoverySimulator', 'Eligibility Recovery Simulator')}</span>
                  <span className="text-[10px] bg-[#D48C45] text-white px-2 py-0.5 rounded-full font-sans uppercase tracking-wider font-bold">
                    {t('whatIfEngineTag', 'What-If Engine')}
                  </span>
                </h3>
                <p className="text-xs text-[#FAF9F6]/70">
                  {t('simulatorDescription', 'Simulate obtaining pending documents or adjusting loan sizes. See how your eligibility and subsidies upgrade instantly.')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetSimulator}
                className="px-3 py-1.5 bg-[#3E4639] hover:bg-[#4E5748] text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#FAF9F6]/70" />
                <span>{t('resetSimulation', 'Reset Simulation')}</span>
              </button>

              <button
                onClick={handleApplySimulatedChanges}
                className="px-4 py-1.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t('applyChangesToRealProfile', 'Apply Changes to Real Profile')}</span>
              </button>
            </div>
          </div>

          {/* Interactive Simulation Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. Document Readiness Toggles */}
            <div className="bg-[#3E4639]/60 p-4 rounded-xl border border-[#4E5748] space-y-3">
              <span className="font-bold text-[#D48C45] block font-serif uppercase tracking-wider text-[11px]">
                1. {t('simulateDocumentAcquisition', 'Simulate Document Acquisition')}
              </span>
              <div className="space-y-2">
                {[
                  { key: 'udyamRegistration', label: t('docUdyamRegistration', 'Udyam MSME Certificate') },
                  { key: 'panCard', label: t('docPanCard', 'PAN Card') },
                  { key: 'projectReportDPR', label: t('docProjectReportDPR', 'Detailed Project Report (DPR)') },
                  { key: 'bankStatement6Months', label: t('docBankStatement6Months', '6 Months Bank Statement') },
                  { key: 'casteCertificate', label: t('docCasteCertificate', 'Caste / Special Category Proof') },
                  { key: 'gstRegistration', label: t('docGstRegistration', 'GSTIN Registration') },
                  { key: 'skillTrainingCertificate', label: t('docSkillTrainingCertificate', 'Skill / EDP Certificate') },
                  { key: 'incomeCertificate', label: t('docIncomeCertificate', 'Income Certificate') }
                ].map(({ key, label }) => {
                  const docKey = key as keyof DocumentChecklist;
                  const isChecked = Boolean(simulatedDocs[docKey]);

                  return (
                    <label
                      key={key}
                      className="flex items-center gap-2 cursor-pointer select-none hover:text-[#FAF9F6]"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          setSimulatedDocs(prev => ({ ...prev, [docKey]: e.target.checked }));
                        }}
                        className="rounded text-[#4F6D44] focus:ring-[#4F6D44] accent-[#4F6D44]"
                      />
                      <span className={isChecked ? 'text-white font-medium' : 'text-[#FAF9F6]/60'}>
                        {label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Project Cost & Scale Adjustment */}
            <div className="bg-[#3E4639]/60 p-4 rounded-xl border border-[#4E5748] space-y-3">
              <span className="font-bold text-[#D48C45] block font-serif uppercase tracking-wider text-[11px]">
                2. {t('adjustProjectCostBudget', 'Adjust Project Cost / Budget')}
              </span>
              <p className="text-[11px] text-[#FAF9F6]/70">
                {t('adjustProjectCostDesc', 'Phase project into a smaller initial ticket to meet scheme limits.')}
              </p>
              <div className="space-y-2 pt-1">
                <div className="flex justify-between font-mono font-bold text-xs">
                  <span>{t('currentLabel', 'Current:')} ₹{((simulatedCost || 0) / 100000).toFixed(1)}L</span>
                  <span className="text-[#D48C45]">
                    {simulatedCost <= (currentScheme.maxFunding || 5000000) ? `✓ ${t('withinLimit', 'Within Limit')}` : `⚠️ ${t('exceedsLimit', 'Exceeds Limit')}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={100000}
                  max={10000000}
                  step={100000}
                  value={simulatedCost}
                  onChange={(e) => setSimulatedCost(Number(e.target.value))}
                  className="w-full accent-[#D48C45] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#FAF9F6]/50">
                  <span>₹1 Lakh</span>
                  <span>₹50 Lakh</span>
                  <span>₹1 Crore</span>
                </div>
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {[500000, 1000000, 2000000, 5000000].map(amt => (
                    <button
                      key={amt}
                      onClick={() => setSimulatedCost(amt)}
                      className={`px-2 py-1 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                        simulatedCost === amt ? 'bg-[#D48C45] text-white font-bold' : 'bg-[#2D332A] text-[#FAF9F6]/80 hover:bg-[#4E5748]'
                      }`}
                    >
                      ₹{(amt / 100000)}L
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Demographic & Co-Applicant Simulator */}
            <div className="bg-[#3E4639]/60 p-4 rounded-xl border border-[#4E5748] space-y-3">
              <span className="font-bold text-[#D48C45] block font-serif uppercase tracking-wider text-[11px]">
                3. {t('coApplicantEquityPartner', 'Co-Applicant / Equity Partner')}
              </span>
              <p className="text-[11px] text-[#FAF9F6]/70">
                {t('coApplicantPartnerDesc', 'Adding a Woman or SC/ST co-founder (51%+ equity) unlocks enhanced subsidy (up to 35%) and Stand-Up India eligibility.')}
              </p>
              <label className="flex items-start gap-2 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulatedCoFounder}
                  onChange={(e) => setSimulatedCoFounder(e.target.checked)}
                  className="rounded text-[#4F6D44] focus:ring-[#4F6D44] accent-[#4F6D44] mt-0.5"
                />
                <div>
                  <span className="font-bold text-white block">{t('addCoFounderOption', 'Add Woman / SC / ST Co-Founder (51%+ Equity)')}</span>
                  <span className="text-[10px] text-[#FAF9F6]/60 block mt-0.5">
                    {t('coFounderBeneficiaryNote', 'Satisfies special beneficiary reservation & maximizes subsidy rates.')}
                  </span>
                </div>
              </label>

              <div className="pt-2 border-t border-[#4E5748]">
                <label className="block text-[11px] text-[#FAF9F6]/70 mb-1">{t('simulateAgeYears', 'Simulate Age (Years):')}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={16}
                    max={75}
                    value={simulatedAge}
                    onChange={(e) => setSimulatedAge(Number(e.target.value))}
                    className="w-20 bg-[#2D332A] border border-[#4E5748] rounded px-2 py-1 text-white font-mono text-xs"
                  />
                  <span className="text-[11px] text-[#FAF9F6]/60">
                    {t('minRequiredForScheme', 'Min required for')} {currentScheme.code}: {currentScheme.minAge || 18} {t('yearsShort', 'yrs')}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Enterprise Lifecycle Stage */}
            <div className="bg-[#3E4639]/60 p-4 rounded-xl border border-[#4E5748] space-y-3">
              <span className="font-bold text-[#D48C45] block font-serif uppercase tracking-wider text-[11px]">
                4. {t('enterpriseLifecycleStage', 'Enterprise Lifecycle Stage')}
              </span>
              <p className="text-[11px] text-[#FAF9F6]/70">
                {t('greenfieldMandateNote', 'PMEGP mandates Greenfield (New / Idea stage).')}
              </p>
              <div className="space-y-1.5 pt-1">
                {[
                  { id: 'idea', label: t('stageIdea', 'Idea / Project Formulation') },
                  { id: 'new_business', label: t('stageNewBusiness', 'New Business (Greenfield)') },
                  { id: 'existing_business', label: t('stageExistingBusiness', 'Existing Unit (Expansion)') }
                ].map(stg => (
                  <label key={stg.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="simulated_stage"
                      value={stg.id}
                      checked={simulatedStage === stg.id}
                      onChange={(e) => setSimulatedStage(e.target.value)}
                      className="text-[#D48C45] focus:ring-[#D48C45] accent-[#D48C45]"
                    />
                    <span className={simulatedStage === stg.id ? 'text-white font-bold' : 'text-[#FAF9F6]/70'}>
                      {stg.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Real-Time Comparative Outcome Visualizer */}
          <div className="bg-[#1F241D] rounded-xl p-5 border border-[#3E4639] space-y-4">
            <div className="flex items-center justify-between border-b border-[#3E4639] pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#D48C45] flex items-center gap-1.5 font-serif">
                <Sparkles className="w-4 h-4" />
                <span>{t('simulatedImpactTransformation', 'Simulated Impact Transformation for')} {currentScheme.code}</span>
              </h4>
              <span className="text-[11px] text-[#FAF9F6]/60">
                {t('liveDynamicCalculation', 'Live Dynamic Calculation')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Box 1: Current Real Status */}
              <div className="bg-[#2D332A] p-4 rounded-xl border border-[#3E4639] space-y-2">
                <span className="text-[11px] text-[#FAF9F6]/60 uppercase tracking-wider block">1. {t('currentStatusReal', 'Current Status (Real)')}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold font-serif text-base ${
                      currentEvaluation.isEligible ? 'text-[#4F6D44]' : 'text-[#D48C45]'
                    }`}
                  >
                    {currentEvaluation.eligibilityStatus}
                  </span>
                  <span className="text-xs text-[#FAF9F6]/60 font-mono">({currentEvaluation.matchScore}% {t('matchWord', 'Match')})</span>
                </div>
                <div className="text-[11px] text-[#FAF9F6]/80 pt-1 space-y-1">
                  <div>{t('unresolvedCriteriaGaps', 'Unresolved Criteria Gaps:')} <strong className="text-[#D48C45]">{currentEvaluation.failedCriteria.length}</strong></div>
                  <div>{t('estimatedSubsidy', 'Estimated Subsidy:')} <strong className="text-white">₹{(currentEvaluation.potentialSubsidyAmount / 100000).toFixed(2)}L</strong></div>
                </div>
              </div>

              {/* Box 2: Changes Made in Simulation */}
              <div className="bg-[#2D332A] p-4 rounded-xl border border-[#3E4639] space-y-2">
                <span className="text-[11px] text-[#FAF9F6]/60 uppercase tracking-wider block">2. {t('changesMadeInSimulator', 'Changes Made in Simulator')}</span>
                {simulatedChangesList.length === 0 ? (
                  <p className="text-[11px] text-[#FAF9F6]/50 italic pt-1">
                    {t('noModificationsYetDesc', 'No modifications yet. Toggle checkboxes or adjust cost slider above to test recovery.')}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {simulatedChangesList.map((chg, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-[#D48C45]/20 text-[#D48C45] text-[10px] font-semibold border border-[#D48C45]/30">
                        {chg}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Box 3: New Simulated Result */}
              <div className="bg-[#2D332A] p-4 rounded-xl border border-[#4F6D44]/50 space-y-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-[#4F6D44]/10 rounded-bl-full pointer-events-none" />
                <span className="text-[11px] text-[#FAF9F6]/60 uppercase tracking-wider block">3. {t('newSimulatedResult', 'New Simulated Result')}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold font-serif text-base ${
                      simulatedEvaluation.isEligible ? 'text-[#72A265]' : 'text-[#D48C45]'
                    }`}
                  >
                    {simulatedEvaluation.eligibilityStatus}
                  </span>
                  <span className="text-xs text-[#FAF9F6]/80 font-mono">({simulatedEvaluation.matchScore}% {t('matchWord', 'Match')})</span>
                </div>
                <div className="text-[11px] text-[#FAF9F6]/80 pt-1 space-y-1">
                  <div>{t('remainingGapsLabel', 'Remaining Gaps:')} <strong className={simulatedEvaluation.failedCriteria.length === 0 ? 'text-[#72A265]' : 'text-[#D48C45]'}>
                    {simulatedEvaluation.failedCriteria.length} {t('gapPlural', 'Gaps')}
                  </strong></div>
                  <div>{t('simulatedSubsidyLabel', 'Simulated Subsidy:')} <strong className="text-[#72A265]">₹{(simulatedEvaluation.potentialSubsidyAmount / 100000).toFixed(2)} {t('lakhsUnit', 'Lakhs')}</strong></div>
                </div>
              </div>
            </div>

            {/* Prominent Mandatory Disclaimer Banner */}
            <div className="bg-[#2D332A]/80 border border-[#D48C45]/40 rounded-lg p-3 text-[11px] text-[#FAF9F6]/80 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#D48C45] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>{t('disclaimerTitle', 'Statutory Verification Disclaimer:')}</strong> {t('statutoryDisclaimerText', 'Simulated results are rule-based estimates calculated against stored scheme criteria. Final eligibility, capital subsidy sanction, and credit underwriting depend strictly on official field inquiry, DTFC approval, and lending bank verification.')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ACTIVE SCHEME DIAGNOSTIC PANEL */}
      {/* ========================================================= */}
      {currentScheme && currentEvaluation && (
        <div className="space-y-6">
          {/* Scheme Diagnostic Summary Header Card */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EEE6] pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] font-mono">
                    {currentScheme.code}
                  </span>
                  <span className="text-xs font-semibold text-[#5C5952]">{currentScheme.ministry}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E0DED7] text-[#5C5952]">
                    {t('levelLabel', 'Level:')} {currentScheme.governmentLevel}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#2D332A] font-serif">{currentScheme.name}</h2>
              </div>

              <div className="text-right">
                <span className="text-xs text-[#5C5952] block">{t('currentEligibilityStatus', 'Current Eligibility Status')}</span>
                <div className="flex items-center justify-end gap-2">
                  <span
                    className={`text-lg font-extrabold font-serif ${
                      currentEvaluation.isEligible ? 'text-[#4F6D44]' : 'text-[#D48C45]'
                    }`}
                  >
                    {currentEvaluation.eligibilityStatus}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#5C5952]">
                    ({currentEvaluation.matchScore}% {t('matchWord', 'Match')})
                  </span>
                </div>
              </div>
            </div>

            {/* Gap Classification Metric Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3">
                <span className="text-[11px] text-[#5C5952] block">{t('totalCriteriaGaps', 'Total Criteria Gaps')}</span>
                <span className="text-base font-bold text-[#2D332A] font-mono">{failedCriteriaList.length}</span>
              </div>
              <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3">
                <span className="text-[11px] text-[#5C5952] flex items-center gap-1">
                  <Wrench className="w-3 h-3 text-[#4F6D44]" />
                  <span>{t('fixableGaps', 'Fixable Gaps')}</span>
                </span>
                <span className="text-base font-bold text-[#4F6D44] font-mono">{fixableCount}</span>
              </div>
              <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3">
                <span className="text-[11px] text-[#5C5952] flex items-center gap-1">
                  <Hourglass className="w-3 h-3 text-[#D48C45]" />
                  <span>{t('timeBasedGaps', 'Time-Based Gaps')}</span>
                </span>
                <span className="text-base font-bold text-[#D48C45] font-mono">{timeCount}</span>
              </div>
              <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3">
                <span className="text-[11px] text-[#5C5952] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-[#8C3A3A]" />
                  <span>{t('schemeMismatches', 'Scheme Mismatches')}</span>
                </span>
                <span className="text-base font-bold text-[#8C3A3A] font-mono">{mismatchCount}</span>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* ZERO GAPS CELEBRATION STATE */}
          {/* ========================================================= */}
          {currentEvaluation.isEligible ? (
            <div className="bg-white rounded-xl border border-[#4F6D44]/30 p-8 text-center space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-full bg-[#E0E7D8] text-[#4F6D44] flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#2D332A] font-serif">
                {t('zeroGapsCelebrationTitle', '100% Eligible! Zero Gaps Detected for')} {currentScheme.code}
              </h3>
              <p className="text-xs text-[#5C5952] max-w-xl mx-auto leading-relaxed">
                {t('zeroGapsCelebrationDesc', 'Your demographic profile, project scale, and mandatory credentials satisfy all statutory rules for')} <strong>{currentScheme.name}</strong>. {t('youQualifyForEstimated', 'You qualify for an estimated')} <strong>₹{(currentEvaluation.potentialSubsidyAmount / 100000).toFixed(2)} {t('lakhsUnit', 'Lakhs')}</strong> {t('directSubsidyText', 'direct subsidy.')}
              </p>

              <div className="pt-3 flex justify-center gap-3">
                <button
                  onClick={() => setActiveTab('action-roadmap')}
                  className="px-5 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{t('viewStepByStepRoadmap', 'View Step-by-Step Application Roadmap')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* ========================================================= */
            /* DETAILED GAPS COMPARISON & ACTION PLAN */
            /* ========================================================= */
            <div className="space-y-4">
              {/* Classification Filter Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#E0DED7]">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <button
                    onClick={() => setFilterGapType('ALL')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                      filterGapType === 'ALL'
                        ? 'bg-[#2D332A] text-white'
                        : 'bg-[#FAF9F6] hover:bg-[#F0EEE6] text-[#5C5952]'
                    }`}
                  >
                    {t('allGapsFilter', 'All Gaps')} ({failedCriteriaList.length})
                  </button>

                  <button
                    onClick={() => setFilterGapType('Fixable Gap')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                      filterGapType === 'Fixable Gap'
                        ? 'bg-[#4F6D44] text-white'
                        : 'bg-[#E0E7D8] text-[#4F6D44] hover:bg-[#D4DFCC]'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{t('fixableGaps', 'Fixable Gaps')} ({fixableCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterGapType('Time-Based Gap')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                      filterGapType === 'Time-Based Gap'
                        ? 'bg-[#D48C45] text-white'
                        : 'bg-[#F8EFE6] text-[#D48C45] hover:bg-[#F0EEE6]'
                    }`}
                  >
                    <Hourglass className="w-3.5 h-3.5" />
                    <span>{t('timeBasedFilter', 'Time-Based')} ({timeCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterGapType('Scheme Mismatch')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                      filterGapType === 'Scheme Mismatch'
                        ? 'bg-[#8C3A3A] text-white'
                        : 'bg-[#FCE8E8] text-[#8C3A3A] hover:bg-[#F9D6D6]'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t('schemeMismatches', 'Scheme Mismatches')} ({mismatchCount})</span>
                  </button>
                </div>

                <span className="text-[11px] text-[#5C5952] italic">
                  {t('showingCriteriaCount', 'Showing {count} criteria', { count: filteredGaps.length })}
                </span>
              </div>

              {/* Gaps Cards List */}
              <div className="space-y-4">
                {filteredGaps.map((gap, idx) => {
                  const isAiLoaded = Boolean(aiExplanation[idx]);
                  const isAiLoading = loadingAiIdx === idx;
                  const isFixable = gap.gapType === 'Fixable Gap';
                  const isTimeBased = gap.gapType === 'Time-Based Gap';
                  const isMismatch = gap.gapType === 'Scheme Mismatch';

                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4 transition-all"
                    >
                      {/* Top Row: Title, Gap Classification Badge, Estimates */}
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0EEE6] pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {/* Classification Badge */}
                            {isFixable && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] flex items-center gap-1 uppercase tracking-wider">
                                <Wrench className="w-3 h-3" />
                                <span>{t('fixableGapBadge', 'Fixable Gap')}</span>
                              </span>
                            )}
                            {isTimeBased && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F8EFE6] text-[#D48C45] flex items-center gap-1 uppercase tracking-wider">
                                <Hourglass className="w-3 h-3" />
                                <span>{t('timeBasedGapBadge', 'Time-Based Gap')}</span>
                              </span>
                            )}
                            {isMismatch && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FCE8E8] text-[#8C3A3A] flex items-center gap-1 uppercase tracking-wider">
                                <AlertTriangle className="w-3 h-3" />
                                <span>{t('schemeMismatchBadge', 'Scheme Mismatch')}</span>
                              </span>
                            )}

                            <h4 className="text-sm font-bold text-[#2D332A] font-serif">
                              {gap.criterion}
                            </h4>
                          </div>

                          <p className="text-xs text-[#5C5952] leading-relaxed">
                            <strong className="text-[#2D332A]">{t('rootCauseLabel', 'Root Cause:')} </strong>
                            {gap.reason}
                          </p>
                        </div>

                        {/* Estimated Time & Cost */}
                        <div className="flex items-center gap-2 text-xs">
                          <div className="flex items-center gap-1 text-[#5C5952] bg-[#FAF9F6] border border-[#E0DED7] px-2.5 py-1 rounded">
                            <Clock className="w-3.5 h-3.5 text-[#96938A]" />
                            <span>{t('timelineLabel', 'Timeline:')} <strong className="text-[#2D332A]">{gap.fixTimeline}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 text-[#5C5952] bg-[#FAF9F6] border border-[#E0DED7] px-2.5 py-1 rounded">
                            <Coins className="w-3.5 h-3.5 text-[#96938A]" />
                            <span>{t('costLabel', 'Cost:')} <strong className="text-[#2D332A]">{gap.fixCost}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* 2-Column Exact Profile Comparison */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF9F6] p-3.5 rounded-lg border border-[#E0DED7]">
                        <div className="space-y-0.5">
                          <span className="text-[11px] text-[#5C5952] block font-medium">{t('usersCurrentValue', "User's Current Value:")}</span>
                          <div className="flex items-center gap-1.5 font-bold text-[#8C3A3A] font-mono bg-white px-2 py-1 rounded border border-[#E0DED7]">
                            <span>✕</span>
                            <span>{gap.currentValue}</span>
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[11px] text-[#5C5952] block font-medium">{t('statutoryRequiredValue', 'Statutory Required Value:')}</span>
                          <div className="flex items-center gap-1.5 font-bold text-[#4F6D44] font-mono bg-white px-2 py-1 rounded border border-[#E0DED7]">
                            <span>✓</span>
                            <span>{gap.requiredValue}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Plan Section */}
                      <div className="space-y-2">
                        <strong className="text-xs text-[#2D332A] block font-serif">
                          {t('personalizedActionPlanTitle', 'Personalized Action Plan & Resolution Steps:')}
                        </strong>

                        {/* Step by Step Breakdown */}
                        {gap.actionSteps && gap.actionSteps.length > 0 ? (
                          <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3 space-y-1.5 text-xs text-[#5C5952]">
                            {gap.actionSteps.map((st, sIdx) => (
                              <div key={sIdx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-[#E0E7D8] text-[#4F6D44] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                  {sIdx + 1}
                                </span>
                                <span className="leading-relaxed">{st}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-lg p-3 text-xs text-[#5C5952] leading-relaxed">
                            {gap.howToFix}
                          </div>
                        )}
                      </div>

                      {/* Scheme Mismatch: Recommended Alternative Schemes */}
                      {isMismatch && gap.alternativeSchemes && gap.alternativeSchemes.length > 0 && (
                        <div className="bg-[#FAF9F6] border border-[#D48C45]/30 rounded-xl p-4 space-y-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#D48C45] uppercase tracking-wider font-serif">
                            <Layers className="w-4 h-4" />
                            <span>{t('recommendedAlternativeSchemes', 'Recommended Alternative Schemes That Match Your Profile:')}</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            {gap.alternativeSchemes.map((alt, aIdx) => (
                              <div
                                key={aIdx}
                                className="bg-white p-3 rounded-lg border border-[#E0DED7] space-y-1.5 hover:border-[#D48C45] transition-colors"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-[#2D332A] font-mono">{alt.schemeCode}</span>
                                  <span className="text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                                    {alt.matchScore}% {t('matchWord', 'Match')}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#5C5952] line-clamp-2">{alt.reason}</p>
                                <div className="text-[10px] text-[#D48C45] font-semibold">
                                  {t('keyFitLabel', 'Key Fit:')} {alt.advantage}
                                </div>
                                <button
                                  onClick={() => setActiveSchemeCode(alt.schemeCode)}
                                  className="text-[11px] font-bold text-[#4F6D44] hover:underline flex items-center gap-1 pt-1"
                                >
                                  <span>{t('inspectSchemeEligibility', 'Inspect {code} Eligibility', { code: alt.schemeCode })}</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* AI Multilingual Plain-Language Explainer */}
                      {isAiLoaded && (
                        <div className="bg-[#2D332A] text-white rounded-lg p-4 text-xs space-y-2 border border-[#3E4639]">
                          <div className="flex items-center gap-1.5 text-[#D48C45] font-bold">
                            <Bot className="w-4 h-4" />
                            <span>{t('aiSahayakGuideTitle', 'AI Sahayak Plain-Language Guide:')}</span>
                          </div>
                          <div className="whitespace-pre-line text-[#FAF9F6]/90 leading-relaxed">
                            {aiExplanation[idx]}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons Toolbar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F0EEE6]">
                        <button
                          onClick={() => handleAskAiForGap(gap, idx)}
                          disabled={isAiLoading}
                          className="text-xs font-semibold text-[#D48C45] bg-[#F8EFE6] hover:bg-[#F0EEE6] px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-[#D48C45]/30 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#D48C45]" />
                          <span>{isAiLoading ? t('aiAnalyzingStatus', 'AI Sahayak Analyzing...') : t('explainInSimpleWords', 'Explain this in Simple Words / Hindi')}</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {gap.criterion.startsWith('Missing Document:') && (
                            <button
                              onClick={() => handleFixDocument(gap.criterion)}
                              className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] hover:bg-[#D4DFCC] px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-[#4F6D44]/30 transition-colors cursor-pointer shadow-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#4F6D44]" />
                              <span>{t('markAsAcquiredAndUpdate', 'Mark as Acquired & Update Profile')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="gap-analyzer"
        setActiveTab={setActiveTab}
        nextStepOverride="action-roadmap"
        prevStepOverride="eligibility"
      />
    </div>
  );
};
