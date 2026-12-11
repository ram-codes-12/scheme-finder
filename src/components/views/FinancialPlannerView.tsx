import React, { useState, useMemo, useEffect } from 'react';
import {
  Calculator,
  Coins,
  Percent,
  Landmark,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Info,
  Layers,
  ArrowRight,
  RefreshCw,
  Sliders,
  DollarSign,
  PieChart,
  Sparkles,
  Building2,
  Briefcase,
  ChevronRight,
  FileText,
  Check,
  HelpCircle,
  ArrowUpRight,
  Scale,
  Wrench,
  Store,
  Boxes,
  FileCheck,
  Megaphone,
  Receipt,
  PiggyBank
} from 'lucide-react';
import {
  Scheme,
  EntrepreneurProfile,
  StartupCostBreakdown,
  PersonalFundingInput,
  LoanParametersInput,
  BusinessForecastInput,
  BusinessSector,
  EnterpriseStage,
  EligibilityResult
} from '../../types';
import { VERIFIED_SCHEMES } from '../../data/schemesData';
import {
  generateFinancialHealthReport,
  getSectorDefaultCosts,
  calculateReducingBalanceEmi
} from '../../services/financialPlannerService';
import { evaluateSchemeEligibility } from '../../services/rulesEngine';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { useLanguage } from '../../context/LanguageContext';

interface FinancialPlannerViewProps {
  profile: EntrepreneurProfile;
  setProfile?: (profile: EntrepreneurProfile) => void;
  selectedSchemeForFinance?: Scheme | null;
  setActiveTab: (tab: string) => void;
}

export const FinancialPlannerView: React.FC<FinancialPlannerViewProps> = ({
  profile,
  setProfile,
  selectedSchemeForFinance,
  setActiveTab
}) => {
  const { currentLanguage, t } = useLanguage();

  // -------------------------------------------------------------
  // SECTOR & STAGE CONTEXT (FOR SCHEME MATCHING INTEGRATION)
  // -------------------------------------------------------------
  const [selectedSector, setSelectedSector] = useState<BusinessSector>(
    profile.sector || 'Manufacturing'
  );
  const [selectedStage, setSelectedStage] = useState<EnterpriseStage>(
    profile.stage || 'new_business'
  );

  // -------------------------------------------------------------
  // 1. STARTUP COST INPUTS
  // -------------------------------------------------------------
  const initialDefaultCosts = useMemo(() => {
    const baseTotal = profile.estimatedProjectCost || 1500000;
    return getSectorDefaultCosts(profile.sector || 'Manufacturing', baseTotal);
  }, [profile.estimatedProjectCost, profile.sector]);

  const [startupCost, setStartupCost] = useState<StartupCostBreakdown>(initialDefaultCosts);

  // -------------------------------------------------------------
  // 2. PERSONAL FUNDING INPUTS
  // -------------------------------------------------------------
  const [personalFunding, setPersonalFunding] = useState<PersonalFundingInput>({
    ownSavingsInvestment: profile.ownContributionAvailable || Math.round((profile.estimatedProjectCost || 1500000) * 0.15)
  });

  // -------------------------------------------------------------
  // 3. LOAN INFORMATION INPUTS
  // -------------------------------------------------------------
  const initialCostSum = (
    initialDefaultCosts.equipment +
    initialDefaultCosts.shopSetup +
    initialDefaultCosts.rawMaterial +
    initialDefaultCosts.licensesRegistration +
    initialDefaultCosts.marketing +
    initialDefaultCosts.otherExpenses
  );

  const initialCalculatedGap = Math.max(
    0,
    initialCostSum - (profile.ownContributionAvailable || Math.round((profile.estimatedProjectCost || 1500000) * 0.15))
  );

  const [loanParams, setLoanParams] = useState<LoanParametersInput>({
    requiredLoanAmount: profile.requestedLoanAmount || initialCalculatedGap || 1275000,
    annualInterestRate: 9.5, // Standard commercial MSME rate
    loanTenureYears: 5 // 5 years standard
  });

  // -------------------------------------------------------------
  // 4. BUSINESS FORECAST INPUTS
  // -------------------------------------------------------------
  const [forecast, setForecast] = useState<BusinessForecastInput>({
    expectedMonthlyRevenue: 280000,
    expectedMonthlyExpenses: 190000
  });

  const [activePreset, setActivePreset] = useState<string>('custom');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [selectedBenchmarkSchemeCode, setSelectedBenchmarkSchemeCode] = useState<string>(
    selectedSchemeForFinance?.code || 'PMEGP'
  );

  // Sync loan requirement when total startup cost or own savings changes if user desires
  const computedTotalStartupCost = useMemo(() => {
    return (
      (Number(startupCost.equipment) || 0) +
      (Number(startupCost.shopSetup) || 0) +
      (Number(startupCost.rawMaterial) || 0) +
      (Number(startupCost.licensesRegistration) || 0) +
      (Number(startupCost.marketing) || 0) +
      (Number(startupCost.otherExpenses) || 0)
    );
  }, [startupCost]);

  const computedFundingGap = useMemo(() => {
    return Math.max(0, computedTotalStartupCost - (Number(personalFunding.ownSavingsInvestment) || 0));
  }, [computedTotalStartupCost, personalFunding.ownSavingsInvestment]);

  // Handler to auto-sync loan amount with funding gap
  const handleSyncLoanWithGap = () => {
    setLoanParams(prev => ({
      ...prev,
      requiredLoanAmount: computedFundingGap
    }));
  };

  // -------------------------------------------------------------
  // CALCULATIONS & FINANCIAL HEALTH REPORT GENERATION
  // -------------------------------------------------------------
  const report = useMemo(() => {
    return generateFinancialHealthReport(
      startupCost,
      personalFunding,
      loanParams,
      forecast
    );
  }, [startupCost, personalFunding, loanParams, forecast]);

  // Active Scheme Reference for interest subvention and subsidy benchmarks
  const benchmarkScheme = useMemo(() => {
    return VERIFIED_SCHEMES.find(s => s.code === selectedBenchmarkSchemeCode) || VERIFIED_SCHEMES[0];
  }, [selectedBenchmarkSchemeCode]);

  // Dynamic Scheme Matching based on this Financial Plan
  const planProfile: EntrepreneurProfile = useMemo(() => {
    return {
      ...profile,
      sector: selectedSector,
      stage: selectedStage,
      estimatedProjectCost: report.totalStartupCost,
      ownContributionAvailable: report.ownInvestment,
      requestedLoanAmount: report.recommendedFunding || loanParams.requiredLoanAmount
    };
  }, [profile, selectedSector, selectedStage, report, loanParams.requiredLoanAmount]);

  const matchedSchemesEvaluations = useMemo(() => {
    return VERIFIED_SCHEMES.map(scheme => {
      const evaluation = evaluateSchemeEligibility(scheme, planProfile);
      return {
        scheme,
        evaluation
      };
    }).sort((a, b) => b.evaluation.matchScore - a.evaluation.matchScore);
  }, [planProfile]);

  // Apply financial plan to official profile and proceed to matching
  const handleApplyToProfileAndMatch = async () => {
    const updatedProfile: EntrepreneurProfile = {
      ...profile,
      sector: selectedSector,
      stage: selectedStage,
      estimatedProjectCost: report.totalStartupCost,
      ownContributionAvailable: report.ownInvestment,
      requestedLoanAmount: report.recommendedFunding || loanParams.requiredLoanAmount
    };

    if (setProfile) {
      setProfile(updatedProfile);
    }

    setSaveSuccessMsg('Financial Plan saved to profile! Redirecting to Scheme Matching...');
    
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProfile)
      });
    } catch (err) {
      console.warn('Auto sync profile warning:', err);
    }

    setTimeout(() => {
      setActiveTab('matching');
    }, 900);
  };

  // Quick Preset Handlers
  const handleApplyPreset = (presetType: 'micro_retail' | 'food_processing' | 'tech_startup' | 'manufacturing_workshop') => {
    setActivePreset(presetType);
    if (presetType === 'micro_retail') {
      setSelectedSector('Trading / Retail');
      setSelectedStage('new_business');
      setStartupCost({
        equipment: 100000,
        shopSetup: 150000,
        rawMaterial: 250000,
        licensesRegistration: 15000,
        marketing: 25000,
        otherExpenses: 30000
      });
      setPersonalFunding({ ownSavingsInvestment: 70000 });
      setLoanParams({
        requiredLoanAmount: 500000,
        annualInterestRate: 9.0,
        loanTenureYears: 5
      });
      setForecast({
        expectedMonthlyRevenue: 160000,
        expectedMonthlyExpenses: 110000
      });
    } else if (presetType === 'food_processing') {
      setSelectedSector('Agro & Food Processing');
      setSelectedStage('new_business');
      setStartupCost({
        equipment: 850000,
        shopSetup: 300000,
        rawMaterial: 450000,
        licensesRegistration: 60000,
        marketing: 80000,
        otherExpenses: 110000
      });
      setPersonalFunding({ ownSavingsInvestment: 350000 });
      setLoanParams({
        requiredLoanAmount: 1500000,
        annualInterestRate: 9.25,
        loanTenureYears: 7
      });
      setForecast({
        expectedMonthlyRevenue: 380000,
        expectedMonthlyExpenses: 250000
      });
    } else if (presetType === 'manufacturing_workshop') {
      setSelectedSector('Manufacturing');
      setSelectedStage('new_business');
      setStartupCost({
        equipment: 1400000,
        shopSetup: 400000,
        rawMaterial: 500000,
        licensesRegistration: 75000,
        marketing: 100000,
        otherExpenses: 125000
      });
      setPersonalFunding({ ownSavingsInvestment: 600000 });
      setLoanParams({
        requiredLoanAmount: 2000000,
        annualInterestRate: 9.5,
        loanTenureYears: 7
      });
      setForecast({
        expectedMonthlyRevenue: 480000,
        expectedMonthlyExpenses: 310000
      });
    } else if (presetType === 'tech_startup') {
      setSelectedSector('Technology & Innovations');
      setSelectedStage('idea');
      setStartupCost({
        equipment: 300000,
        shopSetup: 200000,
        rawMaterial: 50000,
        licensesRegistration: 50000,
        marketing: 250000,
        otherExpenses: 150000
      });
      setPersonalFunding({ ownSavingsInvestment: 200000 });
      setLoanParams({
        requiredLoanAmount: 800000,
        annualInterestRate: 10.0,
        loanTenureYears: 4
      });
      setForecast({
        expectedMonthlyRevenue: 240000,
        expectedMonthlyExpenses: 140000
      });
    }
  };

  return (
    <div className="space-y-6 pb-12" id="financial-planner-root">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="financial-planner"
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

      {/* Institutional Header Bar */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#2D332A] font-serif">
                {t('financialPlannerTitle', 'Entrepreneur Financial Planner & Health Diagnostic')}
              </h1>
              <p className="text-xs text-[#5C5952]">
                {t('financialPlannerSubtitle', 'Structure startup itemized costs, model debt amortization, calculate EMI-to-Profit solvency, and pass funding needs directly into scheme matching.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleApplyToProfileAndMatch}
            className="px-4 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#E0E7D8]" />
            <span>{t('applyToProfileAndMatch', 'Apply to Profile & Match Schemes →')}</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MANDATORY PROMINENT NON-ADVICE DISCLAIMER BANNER */}
      {/* ========================================================= */}
      <div className="bg-[#FAF9F6] border border-[#D48C45]/40 rounded-xl p-4 flex items-start gap-3 text-xs text-[#2D332A] shadow-xs">
        <AlertTriangle className="w-5 h-5 text-[#D48C45] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-[#2D332A] block font-serif">
            {t('financialDisclaimerTitle', 'Estimate Disclaimer — User Assumption Based Projections:')}
          </span>
          <p className="text-[#5C5952] leading-relaxed text-[11.5px]">
            {t('financialDisclaimerText', 'This Financial Planner is an estimation and scenario-testing simulator calculated strictly from user-provided inputs and standard reducing-balance amortization mathematics. This does not constitute certified financial, chartered accountancy, legal, or investment advice. Actual loan sanction amounts, interest rates, margin money requirements, and capital subsidy eligibility are determined solely by lending banks, DTFC committees, and government nodal agencies upon formal appraisal.')}
          </p>
        </div>
      </div>

      {/* Quick Archetype Preset Selector Strip */}
      <div className="bg-white border border-[#E0DED7] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-bold text-[#2D332A] flex items-center gap-1.5 font-serif">
          <Layers className="w-4 h-4 text-[#4F6D44]" />
          <span>{t('quickArchetypePresets', 'Quick Archetype Presets:')}</span>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'manufacturing_workshop', label: t('presetManufacturing', '⚙️ Manufacturing Workshop (₹26L)') },
            { id: 'food_processing', label: t('presetFoodProcessing', '🌾 Agro Food Processing (₹18.5L)') },
            { id: 'micro_retail', label: t('presetMicroRetail', '🏪 Retail / Trade Store (₹5.7L)') },
            { id: 'tech_startup', label: t('presetTechStartup', '💻 Tech / Service Venture (₹10L)') }
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleApplyPreset(preset.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                activePreset === preset.id
                  ? 'bg-[#2D332A] text-white shadow-xs'
                  : 'bg-[#FAF9F6] text-[#5C5952] hover:bg-[#F0EEE6] border border-[#E0DED7]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2-COLUMN MAIN LAYOUT: INPUTS (LEFT) & REPORT (RIGHT) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ========================================================= */}
        {/* LEFT COLUMN: 4 INPUT SECTIONS */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-6">

          {/* Business Sector & Stage Context for Scheme Recommendation */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-2.5">
              <h2 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#4F6D44]" />
                <span>{t('enterpriseProfileContextTitle', 'Enterprise Profile Context for Scheme Matching')}</span>
              </h2>
              <span className="text-[11px] text-[#5C5952]">{t('autoLinkedToSchemeMatcher', 'Auto-linked to Scheme Matcher')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('targetBusinessSector', 'Target Business Sector')}</label>
                <select
                  value={selectedSector}
                  onChange={(e) => {
                    const sec = e.target.value as BusinessSector;
                    setSelectedSector(sec);
                    // Re-adjust cost distributions proportionally if desired
                    setStartupCost(getSectorDefaultCosts(sec, report.totalStartupCost || 1500000));
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] text-[#2D332A] text-xs font-semibold"
                >
                  <option value="Manufacturing">{t('sector_Manufacturing', 'Manufacturing (Machinery & Plant)')}</option>
                  <option value="Service">{t('sector_Service', 'Service (Logistics, Hospitality, Tech, Repair)')}</option>
                  <option value="Agro & Food Processing">{t('sector_Agro_Food_Processing', 'Agro & Food Processing (PMFME Focus)')}</option>
                  <option value="Trading / Retail">{t('sector_Trading_Retail', 'Trading / Retail (MUDRA / CGTMSE Focus)')}</option>
                  <option value="Artisan & Handicrafts">{t('sector_Artisan_Handicrafts', 'Artisan & Traditional Crafts (Vishwakarma)')}</option>
                  <option value="Textiles & Handloom">{t('sector_Textiles_Handloom', 'Textiles & Handloom / Garments')}</option>
                  <option value="Technology & Innovations">{t('sector_Technology_Innovations', 'Technology & Green Innovations')}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('businessStageLabel', 'Business Stage')}</label>
                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value as EnterpriseStage)}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] text-[#2D332A] text-xs font-semibold"
                >
                  <option value="idea">{t('stage_idea', 'Idea / Project Formulation')}</option>
                  <option value="new_business">{t('stage_new_business', 'New Business (Greenfield - PMEGP Eligible)')}</option>
                  <option value="growth_scaling">{t('stage_growth_scaling', 'Growth / Expansion (CGTMSE / Tarun)')}</option>
                  <option value="existing_business">{t('stage_existing_business', 'Existing Business (Working Capital)')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 1: STARTUP COST INPUTS */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-2.5">
              <div>
                <h2 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#D48C45]" />
                  <span>1. {t('itemizedStartupCostBreakdown', 'Itemized Startup Cost Breakdown')}</span>
                </h2>
                <p className="text-[11px] text-[#5C5952]">
                  {t('itemizedStartupCostDesc', 'Enter all initial capital expenditure items required before launch.')}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-[#5C5952] block">{t('totalStartupCostLabel', 'Total Startup Cost')}</span>
                <span className="text-sm font-extrabold text-[#4F6D44] font-mono">
                  ₹{(computedTotalStartupCost || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              {/* Equipment */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <Wrench className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costEquipment', 'Equipment & Machinery (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={startupCost.equipment}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, equipment: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              {/* Shop / Setup */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <Store className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costShopSetup', 'Shop / Shed Setup & Civil Works (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={startupCost.shopSetup}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, shopSetup: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              {/* Raw Material */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <Boxes className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costRawMaterial', 'Raw Material / Initial Inventory (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={startupCost.rawMaterial}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, rawMaterial: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              {/* Licenses & Registration */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <FileCheck className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costLicensesRegistration', 'Licenses, FSSAI & Registrations (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={startupCost.licensesRegistration}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, licensesRegistration: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              {/* Marketing */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <Megaphone className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costMarketing', 'Marketing & Branding (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="2000"
                  value={startupCost.marketing}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, marketing: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              {/* Other Expenses */}
              <div>
                <label className="font-semibold text-[#2D332A] flex items-center gap-1 mb-1">
                  <Receipt className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('costOtherExpenses', 'Other Preliminary Expenses (₹)')}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="2000"
                  value={startupCost.otherExpenses}
                  onChange={(e) => setStartupCost(prev => ({ ...prev, otherExpenses: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2 & 3: PERSONAL FUNDING & LOAN INFORMATION */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider border-b border-[#F0EEE6] pb-2 font-serif flex items-center gap-1.5">
              <PiggyBank className="w-4 h-4 text-[#D48C45]" />
              <span>2. {t('personalFundingLoanParams', 'Personal Funding & Loan Parameters')}</span>
            </h2>

            {/* Personal Funding (Own Savings) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-[#2D332A] flex items-center gap-1">
                  <span>{t('ownSavingsInvestment', 'Own Savings / Investment (₹)')}</span>
                  <span className="text-[10px] text-[#5C5952] font-normal">({t('promoterEquityContribution', 'Promoter Equity Contribution')})</span>
                </label>
                <span className="font-mono font-bold text-[#D48C45]">
                  {computedTotalStartupCost > 0 
                    ? `${(((personalFunding.ownSavingsInvestment || 0) / computedTotalStartupCost) * 100).toFixed(1)}% ${t('ofTotalPercent', 'of total')}`
                    : '0%'}
                </span>
              </div>
              <input
                type="number"
                min="0"
                step="10000"
                value={personalFunding.ownSavingsInvestment}
                onChange={(e) => setPersonalFunding({ ownSavingsInvestment: Math.max(0, Number(e.target.value)) })}
                className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A] text-xs"
              />

              {/* Funding Gap Indicator Bar */}
              <div className="p-3 bg-[#FAF9F6] border border-[#E0DED7] rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="text-[11px] text-[#5C5952] block">{t('calculatedFundingGap', 'Calculated Funding Gap (Cost - Savings):')}</span>
                  <span className="font-mono font-bold text-base text-[#2D332A]">
                    ₹{(computedFundingGap || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                {loanParams.requiredLoanAmount !== computedFundingGap && (
                  <button
                    onClick={handleSyncLoanWithGap}
                    className="px-2.5 py-1 bg-[#E0E7D8] hover:bg-[#D4DFCC] text-[#4F6D44] font-bold text-[11px] rounded transition-colors cursor-pointer"
                  >
                    {t('syncLoanAmount', 'Sync Loan = ₹{amount}L', { amount: (computedFundingGap / 100000).toFixed(2) })}
                  </button>
                )}
              </div>
            </div>

            {/* Loan Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('requiredLoanAmountLabel', 'Required Loan (₹)')}</label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={loanParams.requiredLoanAmount}
                  onChange={(e) => setLoanParams(prev => ({ ...prev, requiredLoanAmount: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('interestRateLabel', 'Interest Rate (% p.a.)')}</label>
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.25"
                  value={loanParams.annualInterestRate}
                  onChange={(e) => setLoanParams(prev => ({ ...prev, annualInterestRate: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('loanTenureLabel', 'Loan Tenure')}</label>
                <select
                  value={loanParams.loanTenureYears}
                  onChange={(e) => setLoanParams(prev => ({ ...prev, loanTenureYears: Number(e.target.value) }))}
                  className="w-full p-2 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] text-[#2D332A] font-semibold"
                >
                  <option value={1}>1 {t('tenureYear', 'Year')} (12M)</option>
                  <option value={2}>2 {t('tenureYears', 'Years')} (24M)</option>
                  <option value={3}>3 {t('tenureYears', 'Years')} (36M)</option>
                  <option value={5}>5 {t('tenureYears', 'Years')} (60M)</option>
                  <option value={7}>7 {t('tenureYears', 'Years')} (84M)</option>
                  <option value={10}>10 {t('tenureYears', 'Years')} (120M)</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 4: BUSINESS FORECAST INPUTS */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-2.5">
              <div>
                <h2 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider font-serif flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#4F6D44]" />
                  <span>3. {t('monthlyBusinessForecastTitle', 'Monthly Business Revenue & Expense Forecast')}</span>
                </h2>
                <p className="text-[11px] text-[#5C5952]">
                  {t('monthlyForecastDesc', 'Forecast steady-state monthly operations to compute debt service ratio.')}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-[#5C5952] block">{t('operatingProfitLabel', 'Operating Profit')}</span>
                <span className={`text-sm font-extrabold font-mono ${
                  report.expectedMonthlyProfit >= 0 ? 'text-[#4F6D44]' : 'text-[#8C3A3A]'
                }`}>
                  ₹{(report.expectedMonthlyProfit || 0).toLocaleString('en-IN')} / {t('monthAbbr', 'mo')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('expectedMonthlyRevenueLabel', 'Expected Monthly Revenue (₹)')}</label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={forecast.expectedMonthlyRevenue}
                  onChange={(e) => setForecast(prev => ({ ...prev, expectedMonthlyRevenue: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>

              <div>
                <label className="font-bold text-[#2D332A] block mb-1">{t('expectedMonthlyExpensesLabel', 'Expected Monthly Expenses (₹)')}</label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={forecast.expectedMonthlyExpenses}
                  onChange={(e) => setForecast(prev => ({ ...prev, expectedMonthlyExpenses: Math.max(0, Number(e.target.value)) }))}
                  className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] font-mono font-bold text-[#2D332A]"
                />
              </div>
            </div>

            <div className="p-3 bg-[#FAF9F6] border border-[#E0DED7] rounded-lg flex items-center justify-between text-xs">
              <span className="text-[#5C5952]">{t('operatingProfitMarginLabel', 'Operating Profit Margin (Profit / Revenue):')}</span>
              <span className="font-mono font-bold text-[#2D332A]">
                {report.profitMarginPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: FINANCIAL HEALTH REPORT & RISK DIAGNOSTICS */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-6">

          {/* FINANCIAL HEALTH REPORT HERO CARD */}
          <div className="bg-[#2D332A] text-white rounded-xl p-6 shadow-md border border-[#3E4639] space-y-6">
            <div className="flex flex-wrap items-center justify-between border-b border-[#3E4639] pb-4 gap-3">
              <div>
                <span className="text-xs font-semibold text-[#D1CFCA] uppercase tracking-wider block">
                  {t('executiveFinancialSummary', 'Executive Financial Summary')}
                </span>
                <h3 className="text-lg font-bold text-white font-serif flex items-center gap-2">
                  <span>{t('financialHealthReportTitle', 'Financial Health Report')}</span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-sans font-bold uppercase tracking-wider ${
                    report.financialRiskLevel === 'LOW RISK'
                      ? 'bg-[#4F6D44] text-white'
                      : report.financialRiskLevel === 'MODERATE RISK'
                      ? 'bg-[#D48C45] text-white'
                      : 'bg-[#8C3A3A] text-white'
                  }`}>
                    {report.financialRiskLevel}
                  </span>
                </h3>
              </div>

              {/* Risk Level Badge */}
              <div className="text-right">
                <span className="text-[10px] text-[#FAF9F6]/60 uppercase tracking-wider block">{t('monthlyEmiLiability', 'Monthly EMI Liability')}</span>
                <span className="text-2xl font-extrabold text-white font-mono">
                  ₹{(report.monthlyEmi || 0).toLocaleString('en-IN')} <span className="text-xs font-normal text-[#FAF9F6]/60">/ {t('monthAbbr', 'mo')}</span>
                </span>
              </div>
            </div>

            {/* 6 Key Statutory Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {/* Metric 1: Total Startup Cost */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('totalStartupCostLabel', 'Total Startup Cost')}</span>
                <span className="font-extrabold text-white font-mono text-sm">
                  ₹{(report.totalStartupCost || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">₹{(report.totalStartupCost / 100000).toFixed(2)} {t('lakhsUnit', 'Lakhs')}</span>
              </div>

              {/* Metric 2: Funding Gap */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('fundingGapLabel', 'Funding Gap')}</span>
                <span className="font-extrabold text-[#D48C45] font-mono text-sm">
                  ₹{(report.fundingGap || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">{t('costMinusSavings', 'Cost − Own Savings')}</span>
              </div>

              {/* Metric 3: Recommended Funding */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('recommendedFundingLabel', 'Recommended Funding')}</span>
                <span className="font-extrabold text-[#E0E7D8] font-mono text-sm">
                  ₹{(report.recommendedFunding || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">{t('bankLoanTarget', 'Bank Loan Target')}</span>
              </div>

              {/* Metric 4: Expected Monthly Profit */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('monthlyOpProfitLabel', 'Monthly Op. Profit')}</span>
                <span className={`font-extrabold font-mono text-sm ${
                  report.expectedMonthlyProfit >= 0 ? 'text-[#72A265]' : 'text-[#D48C45]'
                }`}>
                  ₹{(report.expectedMonthlyProfit || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">{t('revenueMinusExpenses', 'Revenue − Expenses')}</span>
              </div>

              {/* Metric 5: Monthly EMI */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('monthlyEmiLabel', 'Monthly EMI')}</span>
                <span className="font-extrabold text-white font-mono text-sm">
                  ₹{(report.monthlyEmi || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">{loanParams.annualInterestRate}% p.a. / {loanParams.loanTenureYears}y</span>
              </div>

              {/* Metric 6: EMI to Profit Ratio */}
              <div className="bg-[#3E4639]/60 p-3 rounded-lg border border-[#4E5748] space-y-1">
                <span className="text-[11px] text-[#FAF9F6]/70 block">{t('emiToProfitRatioLabel', 'EMI / Profit Ratio')}</span>
                <span className={`font-extrabold font-mono text-sm ${
                  report.emiToProfitRatio <= 35 ? 'text-[#72A265]' : report.emiToProfitRatio <= 50 ? 'text-[#D48C45]' : 'text-[#E57373]'
                }`}>
                  {report.emiToProfitRatio > 100 ? '> 100%' : `${report.emiToProfitRatio}%`}
                </span>
                <span className="text-[10px] text-[#FAF9F6]/50 block">
                  {report.emiToProfitRatio <= 35 ? t('ratioSafe', 'Safe (≤35%)') : report.emiToProfitRatio <= 50 ? t('ratioModerate', 'Moderate (35-50%)') : t('ratioHighBurden', 'High Burden (>50%)')}
                </span>
              </div>
            </div>

            {/* Cashflow Waterfall Breakdown */}
            <div className="bg-[#1F241D] rounded-xl p-4 border border-[#3E4639] space-y-3 text-xs">
              <span className="text-[11px] font-bold text-[#D48C45] uppercase tracking-wider font-serif block">
                {t('monthlyCashflowWaterfallTitle', 'Monthly Cashflow Waterfall Simulation:')}
              </span>

              <div className="space-y-2 font-mono text-xs">
                <div className="flex justify-between text-[#FAF9F6]/90">
                  <span>{t('grossMonthlyRevenue', 'Gross Monthly Revenue:')}</span>
                  <span className="font-bold text-white">+ ₹{(report.expectedMonthlyRevenue || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#FAF9F6]/70">
                  <span>{t('lessOperatingExpenses', 'Less: Operating Expenses:')}</span>
                  <span className="text-[#D48C45]">− ₹{(report.expectedMonthlyExpenses || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#FAF9F6]/90 border-t border-[#3E4639] pt-1">
                  <span>= {t('operatingProfitEbitda', 'Operating Profit (EBITDA):')}</span>
                  <span className="font-bold text-[#E0E7D8]">₹{(report.expectedMonthlyProfit || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#FAF9F6]/70">
                  <span>{t('lessBankEmiRepayment', 'Less: Bank Monthly EMI Repayment:')}</span>
                  <span className="text-[#E57373]">− ₹{(report.monthlyEmi || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t border-[#4E5748] pt-1 font-bold text-sm">
                  <span className="text-white">{t('netCashRetainedByEntrepreneur', 'Net Cash Retained by Entrepreneur:')}</span>
                  <span className={report.netProfitAfterEmi >= 0 ? 'text-[#72A265]' : 'text-[#E57373]'}>
                    ₹{(report.netProfitAfterEmi || 0).toLocaleString('en-IN')} / {t('monthAbbr', 'mo')}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Diagnostic Rationale & Strengths */}
            <div className="space-y-2.5 text-xs">
              <span className="text-[11px] font-bold text-[#FAF9F6]/80 uppercase tracking-wider font-serif block">
                {t('solvencyBankabilityEvaluationTitle', 'Solvency & Bankability Evaluation:')}
              </span>

              {/* Strengths */}
              {report.strengths.length > 0 && (
                <div className="space-y-1">
                  {report.strengths.map((str, i) => (
                    <div key={i} className="flex items-start gap-2 text-[#E0E7D8] text-[11.5px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#72A265] shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Risk Factors */}
              {report.riskRationale.length > 0 && (
                <div className="space-y-1 pt-1">
                  {report.riskRationale.map((risk, i) => (
                    <div key={i} className="flex items-start gap-2 text-[#FAF9F6]/80 text-[11.5px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#D48C45] shrink-0 mt-0.5" />
                      <span>{risk}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Recommendations */}
              {report.actionRecommendations.length > 0 && (
                <div className="bg-[#3E4639]/40 border border-[#4E5748] p-3 rounded-lg mt-2 space-y-1">
                  <span className="font-bold text-[#D48C45] text-[11px] block">{t('strategicRecommendationsTitle', 'Strategic Recommendations:')}</span>
                  {report.actionRecommendations.map((rec, i) => (
                    <p key={i} className="text-[11px] text-[#FAF9F6]/80 leading-relaxed">• {rec}</p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* SCHEME MATCHING INTEGRATION CARD */}
          {/* ========================================================= */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#2D332A] font-serif flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#4F6D44]" />
                  <span>{t('matchedGovSchemesForPlanTitle', 'Matched Government Schemes for this Plan')}</span>
                </h3>
                <p className="text-[11px] text-[#5C5952]">
                  {t('matchedGovSchemesForPlanDesc', 'Schemes automatically matching your ₹{amount}L requirement in {sector}.', { amount: (report.recommendedFunding / 100000).toFixed(2), sector: selectedSector })}
                </p>
              </div>

              <button
                onClick={handleApplyToProfileAndMatch}
                className="text-xs font-bold text-[#4F6D44] hover:underline flex items-center gap-1"
              >
                <span>{t('viewAllSchemes', 'View All Schemes')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Top Matched Schemes List */}
            <div className="space-y-2.5">
              {matchedSchemesEvaluations.slice(0, 3).map(({ scheme, evaluation }) => {
                const isEligible = evaluation.isEligible;
                const subsidyAmount = Math.round(
                  report.totalStartupCost * ((profile.isRuralArea ? scheme.subsidyRate.specialRural : scheme.subsidyRate.specialUrban) / 100)
                );

                return (
                  <div
                    key={scheme.code}
                    className="p-3.5 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] transition-all bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#2D332A] font-mono">{scheme.code}</span>
                        <span className="text-[10px] text-[#5C5952]">• {scheme.ministry}</span>
                        {isEligible ? (
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-[#E0E7D8] text-[#4F6D44]">
                            {evaluation.matchScore}% {t('matchWord', 'Match')} ({t('eligibleStatus', 'Eligible')})
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-[#F8EFE6] text-[#D48C45]">
                            {evaluation.matchScore}% {t('matchWord', 'Match')} ({evaluation.failedCriteria.length} {t('gapPlural', 'Gaps')})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C5952] line-clamp-1">{scheme.name}</p>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className="text-[10px] text-[#5C5952] block">{t('potentialSubsidyLabel', 'Potential Subsidy')}</span>
                        <span className="font-extrabold text-[#4F6D44] font-mono">
                          {scheme.maxSubsidy > 0 ? `₹${(Math.min(scheme.maxSubsidy, subsidyAmount) / 100000).toFixed(2)}L` : t('interestWaiver', 'Interest Waiver')}
                        </span>
                      </div>

                      <button
                        onClick={handleApplyToProfileAndMatch}
                        className="px-3 py-1.5 bg-[#2D332A] hover:bg-[#3E4639] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        {t('applyPlanBtn', 'Apply Plan')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Direct Integration Action Button */}
            <div className="pt-2">
              <button
                onClick={handleApplyToProfileAndMatch}
                className="w-full py-3 bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{t('syncFinancialValuesToProfileBtn', 'Sync Financial Values to Profile & Open Full Scheme Matcher')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="financial-planner"
        setActiveTab={setActiveTab}
        nextStepOverride="matching"
        prevStepOverride="business-req"
      />
    </div>
  );
};
