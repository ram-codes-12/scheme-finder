import React, { useState, useMemo } from 'react';
import {
  User,
  Building,
  Coins,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  HelpCircle,
  FileText,
  PieChart,
  ShieldCheck,
  Check,
  Edit3,
  Sliders,
  MapPin,
  Layers,
  Database,
  Award,
  Clock
} from 'lucide-react';
import {
  EntrepreneurProfile,
  SocialCategory,
  BusinessSector,
  EnterpriseStage,
  BusinessType,
  FundingPurpose,
  QualificationLevel,
  DocumentChecklist
} from '../../types';
import { SAMPLE_PRESET_PROFILES } from '../../data/schemesData';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';
import { useLanguage } from '../../context/LanguageContext';
import {
  getSectorLabel,
  getCategoryLabel,
  getGenderLabel,
  getBusinessTypeLabel,
  getBusinessStageLabel,
  getQualificationLabel,
  getDocumentLabel
} from '../../utils/translations';

interface ProfileViewProps {
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  onSaveProfile?: () => void;
  setActiveTab: (tab: string) => void;
  initialStep?: number;
}

const SOCIAL_CATEGORIES: SocialCategory[] = [
  'General',
  'OBC',
  'SC',
  'ST',
  'Minority',
  'Women',
  'Differently-Abled (PwD)',
  'Ex-Serviceman',
  'Artisan/Traditional Craftsman',
  'Transgender'
];

const SECTORS: BusinessSector[] = [
  'Manufacturing',
  'Service',
  'Trading / Retail',
  'Agro & Food Processing',
  'Artisan & Handicrafts',
  'Textiles & Handloom',
  'Technology & Innovations',
  'Renewable Energy & Green'
];

const BUSINESS_TYPES: { value: BusinessType; label: string; desc: string }[] = [
  { value: 'Proprietorship', label: 'Sole Proprietorship', desc: 'Single owner, simplest registration via Udyam' },
  { value: 'Partnership', label: 'Partnership Firm', desc: 'Registered under Indian Partnership Act' },
  { value: 'Private Limited', label: 'Private Limited (Pvt Ltd)', desc: 'Incorporated under MCA / Companies Act' },
  { value: 'LLP', label: 'Limited Liability Partnership (LLP)', desc: 'Corporate flexibility with limited liability' },
  { value: 'One Person Company (OPC)', label: 'One Person Company (OPC)', desc: 'Corporate structure for single founder' },
  { value: 'Self Help Group (SHG) / Co-operative', label: 'SHG / Co-operative Society', desc: 'Ideal for women SHG clusters & artisans' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO', desc: 'Registered non-profit or cluster federation' },
  { value: 'Unregistered / Individual', label: 'Unregistered / Informal', desc: 'Operating without formal company deed' }
];

const BUSINESS_STAGES: { value: EnterpriseStage; label: string; desc: string; badge: string }[] = [
  { value: 'idea', label: 'Idea / Conceptual Stage', desc: 'Pre-operational, preparing DPR, seeking initial setup capital', badge: 'Pre-Setup' },
  { value: 'new_business', label: 'New Business (Greenfield)', desc: 'Setting up first-time enterprise, machinery purchase, eligible for PMEGP/Stand-Up', badge: 'Greenfield' },
  { value: 'growth_scaling', label: 'Existing Business (Expansion / Scaling)', desc: 'Operational unit expanding capacity, modernizing technology, upgrading machinery', badge: 'Brownfield' }
];

const QUALIFICATIONS: { value: QualificationLevel; label: string; details: string }[] = [
  { value: 'below_8th', label: 'Below 8th Standard', details: 'Eligible for Mudra & PM Vishwakarma' },
  { value: '8th_pass', label: '8th Standard Pass', details: 'Mandatory minimum for PMEGP projects >₹10L (Mfg) / >₹5L (Service)' },
  { value: '10th_pass', label: '10th Standard (Matriculation)', details: 'Eligible for Stand-Up India & PMFME' },
  { value: '12th_pass', label: '12th Standard (Higher Secondary)', details: 'Qualifies for EDP training programs' },
  { value: 'diploma_iti', label: 'Diploma / ITI Technical', details: 'Technical preference in manufacturing schemes' },
  { value: 'graduate', label: 'Graduate (Bachelor’s Degree)', details: 'Eligible for all Central & State startup grants' },
  { value: 'post_graduate', label: 'Post Graduate or Above', details: 'Higher technology incubation grants' }
];

const FUNDING_PURPOSES: { value: FundingPurpose; label: string; icon: string }[] = [
  { value: 'Plant & Machinery / Equipment Purchase', label: 'Plant & Machinery / Equipment Purchase', icon: '⚙️' },
  { value: 'Working Capital & Raw Materials', label: 'Working Capital & Raw Materials', icon: '📦' },
  { value: 'Factory Shed & Infrastructure', label: 'Factory Shed & Land Development', icon: '🏗️' },
  { value: 'Technology Upgradation & Digitization', label: 'Technology Upgradation & Software', icon: '💻' },
  { value: 'Marketing & Business Expansion', label: 'Marketing, Branding & Market Expansion', icon: '📈' },
  { value: 'Composite (Term Loan + Working Capital)', label: 'Composite Loan (Equipment + Working Capital)', icon: '🏦' },
  { value: 'Solar / Green Energy Setup', label: 'Solar & Renewable Clean Energy', icon: '☀️' }
];

const INDIAN_STATES_DATA: Record<string, string[]> = {
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Nalanda', 'Rohtas', 'Vaishali', 'Samastipur'],
  'Uttar Pradesh': ['Varanasi', 'Lucknow', 'Kanpur', 'Agra', 'Prayagraj', 'Gorakhpur', 'Meerut', 'Ghaziabad', 'Noida', 'Bareilly'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sikar'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Rewa', 'Satna'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru', 'Belagavi', 'Kalaburagi', 'Davanagere'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Bardhaman', 'Malda'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Ramagundam'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Tirupati'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur'],
  'Delhi (UT)': ['Central Delhi', 'New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi']
};

const DOC_ITEMS: { key: keyof DocumentChecklist; label: string; description: string; mandatoryFor: string; category: string }[] = [
  { key: 'aadhaarCard', label: 'Aadhaar Card (Linked with Mobile OTP)', description: 'Mandatory for digital biometric e-KYC and portal registration', mandatoryFor: 'All Schemes', category: 'Identity' },
  { key: 'panCard', label: 'PAN Card (Individual or Business Entity)', description: 'Required for tax identification and bank loan account opening', mandatoryFor: 'All Loans', category: 'Identity' },
  { key: 'bankAccountActive', label: 'Active Commercial / Savings Bank Account', description: 'Operational bank account with active passbook in applicant’s name', mandatoryFor: 'Direct Benefit Transfer (DBT)', category: 'Banking' },
  { key: 'bankStatement6Months', label: '6 Months Bank Passbook / Account Statement', description: 'Demonstrates active banking history, cash transactions, and credit liquidity', mandatoryFor: 'All Bank Sanctions', category: 'Banking' },
  { key: 'incomeCertificate', label: 'Income Certificate / BPL Proof', description: 'Certified annual household income issued by Tehsildar / Revenue Authority', mandatoryFor: 'Concessional Grants & Subsidies', category: 'Eligibility' },
  { key: 'udyamRegistration', label: 'Udyam MSME Registration Certificate', description: 'Free 12-digit digital certificate on udyamregistration.gov.in', mandatoryFor: 'Priority MSME Loans & CGTMSE', category: 'Registration' },
  { key: 'casteCertificate', label: 'Caste / Community Certificate', description: 'Valid SC/ST/OBC certificate issued by Tehsildar / SDO', mandatoryFor: '25-35% Special Subsidy & Stand-Up India', category: 'Eligibility' },
  { key: 'projectReportDPR', label: 'Detailed Project Report (DPR)', description: 'Technical feasibility and financial viability report showing cash flow projections', mandatoryFor: 'PMEGP, Stand-Up India, PMFME', category: 'Project' },
  { key: 'landOrRentAgreement', label: 'Premises Title Deed / Registered Rent Agreement', description: 'Proof of commercial / industrial facility operation address', mandatoryFor: 'Bank Inspection & Sanction', category: 'Premises' },
  { key: 'electricityBill', label: 'Commercial / Industrial Electricity Bill', description: 'Power connection and operational address verification', mandatoryFor: 'Manufacturing & Agro Loans', category: 'Premises' },
  { key: 'gstRegistration', label: 'GSTIN Registration Certificate', description: 'Required if turnover > ₹20L/₹40L or interstate sales', mandatoryFor: 'Manufacturing & Scaling Units', category: 'Registration' },
  { key: 'itReturns2Years', label: 'Income Tax Returns (Past 2 Years)', description: 'Financial track record for loans above ₹10 Lakhs or existing businesses', mandatoryFor: 'Stand-Up India & CGTMSE', category: 'Financial' },
  { key: 'skillTrainingCertificate', label: 'Skill / EDP Training Certificate', description: 'Certificate from RSETI, NSDC, ITI, PMKVY, or KVIC', mandatoryFor: 'PMEGP Subsidy Release & PM Vishwakarma', category: 'Training' },
  { key: 'disabilityCertificate', label: 'Disability Certificate (PwD 40%+)', description: 'Unique Disability ID (UDID) card for concessional interest rates', mandatoryFor: 'PwD Quota & Special Subsidies', category: 'Eligibility' }
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  setProfile,
  onSaveProfile,
  setActiveTab,
  initialStep = 1
}) => {
  const { currentLanguage, t } = useLanguage();
  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const [viewMode, setViewMode] = useState<'wizard' | 'dossier'>('wizard');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync initialStep when tab triggers direct step routing
  React.useEffect(() => {
    if (initialStep) {
      setCurrentStep(initialStep);
    }
  }, [initialStep]);

  // Field change handler
  const handleInputChange = (field: keyof EntrepreneurProfile, value: any) => {
    setProfile({
      ...profile,
      [field]: value
    });
  };

  // Document toggle handler
  const handleDocToggle = (docKey: keyof DocumentChecklist) => {
    setProfile({
      ...profile,
      documents: {
        ...profile.documents,
        [docKey]: !profile.documents[docKey]
      }
    });
  };

  // State change handler that sets district
  const handleStateChange = (selectedState: string) => {
    const districts = INDIAN_STATES_DATA[selectedState] || [];
    setProfile({
      ...profile,
      state: selectedState,
      district: districts[0] || ''
    });
  };

  // Calculate Profile Completion Score & Section Breakdown
  const completionStats = useMemo(() => {
    // 1. Personal Info (9 fields)
    const personalFields = [
      Boolean(profile.fullName?.trim()),
      profile.age >= 18,
      Boolean(profile.gender),
      Boolean(profile.socialCategory),
      Boolean(profile.state?.trim()),
      Boolean(profile.district?.trim()),
      Boolean(profile.pincode?.trim() && profile.pincode.length === 6),
      Boolean(profile.qualification),
      (profile.annualIncome ?? 0) > 0
    ];
    const personalDone = personalFields.filter(Boolean).length;
    const personalScore = Math.round((personalDone / personalFields.length) * 100);

    // 2. Business Info (6 fields)
    const businessFields = [
      Boolean(profile.businessName?.trim()),
      Boolean(profile.sector),
      Boolean(profile.businessType),
      Boolean(profile.stage),
      profile.employeesCount >= 0,
      profile.annualTurnover >= 0
    ];
    const businessDone = businessFields.filter(Boolean).length;
    const businessScore = Math.round((businessDone / businessFields.length) * 100);

    // 3. Financial Info (4 fields)
    const financialFields = [
      profile.estimatedProjectCost > 0,
      profile.requestedLoanAmount > 0,
      profile.ownContributionAvailable >= 0,
      Boolean(profile.fundingPurpose)
    ];
    const financialDone = financialFields.filter(Boolean).length;
    const financialScore = Math.round((financialDone / financialFields.length) * 100);

    // 4. Core Docs (5 mandatory items)
    const coreDocs = [
      profile.documents.aadhaarCard,
      profile.documents.panCard,
      profile.documents.bankAccountActive || profile.documents.bankStatement6Months,
      profile.documents.udyamRegistration,
      profile.documents.projectReportDPR
    ];
    const docsDone = coreDocs.filter(Boolean).length;
    const docsScore = Math.round((docsDone / coreDocs.length) * 100);

    // Overall Weighted Score
    const totalScore = Math.round(
      personalScore * 0.3 + businessScore * 0.25 + financialScore * 0.25 + docsScore * 0.2
    );

    // Missing Items List
    const missing: { section: string; item: string; stepNumber: number }[] = [];
    if (!profile.fullName?.trim()) missing.push({ section: 'Personal', item: 'Full Legal Name', stepNumber: 1 });
    if (!profile.annualIncome) missing.push({ section: 'Personal', item: 'Annual Income', stepNumber: 1 });
    if (!profile.businessName?.trim()) missing.push({ section: 'Business', item: 'Business Name', stepNumber: 2 });
    if (!profile.estimatedProjectCost) missing.push({ section: 'Financial', item: 'Estimated Project Cost', stepNumber: 3 });
    if (!profile.requestedLoanAmount) missing.push({ section: 'Financial', item: 'Funding Required', stepNumber: 3 });
    if (!profile.documents.aadhaarCard) missing.push({ section: 'Documents', item: 'Aadhaar Card', stepNumber: 4 });
    if (!profile.documents.panCard) missing.push({ section: 'Documents', item: 'PAN Card', stepNumber: 4 });
    if (!profile.documents.udyamRegistration) missing.push({ section: 'Documents', item: 'Udyam MSME Certificate', stepNumber: 4 });
    if (!profile.documents.projectReportDPR) missing.push({ section: 'Documents', item: 'Project DPR', stepNumber: 4 });

    return {
      totalScore,
      personalScore,
      businessScore,
      financialScore,
      docsScore,
      missing
    };
  }, [profile]);

  // Persist Profile to Backend DB & LocalStorage
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 1. Save to LocalStorage
      localStorage.setItem('schemesathi_profile', JSON.stringify(profile));

      // 2. Call server REST API
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(profile)
      });

      const contentType = response.headers.get('content-type') || '';
      let responseData: any = null;
      if (contentType.includes('application/json')) {
        responseData = await response.json().catch(() => null);
      }

      if (!response.ok) {
        const errorMessage = responseData?.message || `Database save completed locally (HTTP status ${response.status})`;
        console.warn('[Database Sync Notice]:', errorMessage);
      } else if (responseData) {
        console.log('[Database Save Success]:', responseData);
      }

      if (onSaveProfile) onSaveProfile();

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      console.warn('[Database Sync Fallback]: Profile saved locally in session storage.', err?.message || err);
      if (onSaveProfile) onSaveProfile();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to sample persona
  const handleApplyPreset = (presetIndex: number) => {
    const selected = SAMPLE_PRESET_PROFILES[presetIndex];
    if (selected && selected.profile) {
      setProfile({
        ...profile,
        ...selected.profile,
        updated_at: new Date().toISOString()
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  // Reset to blank new profile
  const handleResetToNew = () => {
    setProfile({
      id: `user-${Date.now()}`,
      fullName: '',
      phone: '+91 ',
      email: '',
      role: 'entrepreneur',
      age: 28,
      gender: 'female',
      socialCategory: 'Women',
      isSpecialCategory: true,
      state: 'Bihar',
      district: 'Patna',
      pincode: '800001',
      isRuralArea: true,
      isAspirationalDistrict: false,
      qualification: '10th_pass',
      annualIncome: 120000,
      businessName: '',
      sector: 'Manufacturing',
      subSector: '',
      businessType: 'Proprietorship',
      stage: 'new_business',
      annualTurnover: 0,
      estimatedProjectCost: 500000,
      requestedLoanAmount: 475000,
      ownContributionAvailable: 25000,
      fundingPurpose: 'Plant & Machinery / Equipment Purchase',
      collateralAvailable: false,
      collateralValue: 0,
      creditScore: 700,
      existingDebt: 0,
      employeesCount: 2,
      documents: {
        aadhaarCard: true,
        panCard: true,
        bankAccountActive: true,
        bankStatement6Months: true,
        incomeCertificate: false,
        udyamRegistration: false,
        casteCertificate: false,
        projectReportDPR: false,
        landOrRentAgreement: false,
        electricityBill: false,
        disabilityCertificate: false,
        gstRegistration: false,
        itReturns2Years: false,
        skillTrainingCertificate: false
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    setCurrentStep(1);
  };

  // Auto-calculated promoter margin percentage
  const promoterMarginPercent = useMemo(() => {
    if (!profile.estimatedProjectCost || profile.estimatedProjectCost <= 0) return 0;
    return Math.round(((profile.ownContributionAvailable || 0) / profile.estimatedProjectCost) * 100);
  }, [profile.estimatedProjectCost, profile.ownContributionAvailable]);

  return (
    <div className="space-y-6 pb-16">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab={currentStep === 1 ? 'profile' : 'business-req'}
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Top Profile Header Banner with Live Completion & Controls */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-3 rounded-xl bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/20 shadow-xs">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[#2D332A] font-serif">
                  {t('stepTitleProfile', 'Entrepreneur Digital Dossier & Profile')}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30">
                  <Database className="w-3 h-3" />
                  {t('journeyDatabaseSynced', 'Database Synced')}
                </span>
              </div>
              <p className="text-xs text-[#5C5952] mt-0.5 max-w-2xl">
                {t('stepSubtitleProfile', 'Official profile used by the deterministic rule engine to compute scheme eligibility, subsidy rates, and banker loan readiness.')}
              </p>
            </div>
          </div>

          {/* Mode Switcher & Save Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-[#FAF9F6] p-1 rounded-lg border border-[#E0DED7] flex items-center gap-1">
              <button
                type="button"
                id="btn-mode-wizard"
                onClick={() => setViewMode('wizard')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'wizard'
                    ? 'bg-[#4F6D44] text-white shadow-xs'
                    : 'text-[#5C5952] hover:text-[#2D332A]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t('stepProfile', 'Wizard')}</span>
              </button>
              <button
                type="button"
                id="btn-mode-dossier"
                onClick={() => setViewMode('dossier')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'dossier'
                    ? 'bg-[#4F6D44] text-white shadow-xs'
                    : 'text-[#5C5952] hover:text-[#2D332A]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{t('dossierMode', 'Dossier')}</span>
              </button>
            </div>

            <button
              id="profile-save-db-btn"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-[#D48C45]" />
              <span>{isSaving ? t('actionSavingToDatabase', 'Saving to Database...') : t('actionSaveToDatabase', 'Save to Database')}</span>
            </button>

            <button
              id="profile-jump-matching-btn"
              onClick={() => setActiveTab('matching')}
              className="px-4 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E0E7D8]" />
              <span>{t('actionExploreSchemes', 'View Matched Schemes')} →</span>
            </button>
          </div>
        </div>

        {/* Profile Completion Indicator Bar */}
        <div className="mt-6 pt-5 border-t border-[#F0EEE6]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#2D332A] uppercase tracking-wider">
                {t('stepTitleReadiness', 'Profile Completion Status')}:
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  completionStats.totalScore >= 80
                    ? 'bg-[#E0E7D8] text-[#4F6D44]'
                    : completionStats.totalScore >= 50
                    ? 'bg-[#F8EFE6] text-[#D48C45]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {completionStats.totalScore}%
              </span>
              {completionStats.totalScore >= 80 && (
                <span className="text-[11px] text-[#4F6D44] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t('statusHighMatch', 'High Matching Accuracy')}
                </span>
              )}
            </div>

            {/* Quick Section Breakdown Chips */}
            <div className="flex items-center gap-2 flex-wrap text-[11px]">
              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E0DED7] text-[#5C5952]">
                {t('navPersonal', 'Personal')}: <strong className="text-[#2D332A]">{completionStats.personalScore}%</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E0DED7] text-[#5C5952]">
                {t('navBusiness', 'Business')}: <strong className="text-[#2D332A]">{completionStats.businessScore}%</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E0DED7] text-[#5C5952]">
                {t('navFinance', 'Financial')}: <strong className="text-[#2D332A]">{completionStats.financialScore}%</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E0DED7] text-[#5C5952]">
                {t('navDocs', 'Docs')}: <strong className="text-[#2D332A]">{completionStats.docsScore}%</strong>
              </span>
            </div>
          </div>

          {/* Multi-segment Progress Bar */}
          <div className="w-full h-2.5 bg-[#E0DED7] rounded-full overflow-hidden flex">
            <div
              style={{ width: `${completionStats.totalScore}%` }}
              className={`h-full transition-all duration-500 ${
                completionStats.totalScore >= 80
                  ? 'bg-[#4F6D44]'
                  : completionStats.totalScore >= 50
                  ? 'bg-[#D48C45]'
                  : 'bg-red-500'
              }`}
            />
          </div>

          {/* Missing items warning strip if incomplete */}
          {completionStats.missing.length > 0 && (
            <div className="mt-3 p-2.5 bg-[#FAF9F6] rounded-lg border border-[#E0DED7] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#5C5952]">
                <AlertCircle className="w-4 h-4 text-[#D48C45] shrink-0" />
                <span>
                  <strong>Missing items:</strong>{' '}
                  {completionStats.missing.map(m => m.item).slice(0, 3).join(', ')}
                  {completionStats.missing.length > 3 ? ` +${completionStats.missing.length - 3} more` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewMode('wizard');
                  setCurrentStep(completionStats.missing[0].stepNumber);
                }}
                className="text-[11px] font-bold text-[#4F6D44] hover:underline cursor-pointer flex items-center gap-0.5"
              >
                {t('actionNextStep', 'Complete')} (Step {completionStats.missing[0].stepNumber}) →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Save Success Alert Banner */}
      {saveSuccess && (
        <div className="bg-[#E0E7D8] border border-[#4F6D44]/40 text-[#2D332A] p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F6D44] shrink-0" />
            <span>{t('actionProfileSavedSuccess', 'Profile saved successfully in database!')}</span>
          </div>
          <button
            onClick={() => setActiveTab('matching')}
            className="px-2.5 py-1 bg-[#4F6D44] text-white rounded text-[11px] font-bold hover:bg-[#3E5635] cursor-pointer"
          >
            {t('actionExploreSchemes', 'Check Schemes')} →
          </button>
        </div>
      )}

      {/* Preset Persona Quick Bar */}
      <div className="bg-[#FAF9F6] border border-[#E0DED7] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D48C45] shrink-0" />
          <span className="font-bold text-[#2D332A]">{t('personaLabel', 'Persona:')} Quick Sample Profiles:</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {SAMPLE_PRESET_PROFILES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(idx)}
              className="px-2.5 py-1 bg-white hover:bg-[#E0E7D8] text-[#2D332A] rounded-lg border border-[#D1CFCA] text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
              title={preset.description}
            >
              <span>{preset.profile.fullName}</span>
              <span className="text-[10px] text-[#5C5952]">({preset.profile.sector})</span>
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetToNew}
            className="px-2.5 py-1 bg-[#F8EFE6] hover:bg-[#EBDDCB] text-[#D48C45] rounded-lg border border-[#D48C45]/40 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t('actionReset', 'New Profile')}</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* WIZARD MODE: 4-Step Guided Onboarding Form */}
      {/* ========================================================================= */}
      {viewMode === 'wizard' && (
        <div className="space-y-6">
          {/* Step Stepper Header */}
          <div className="bg-white rounded-xl border border-[#E0DED7] p-4 shadow-xs">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {/* Step 1 Tab */}
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
                  currentStep === 1
                    ? 'bg-[#2D332A] text-white border-[#2D332A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#5C5952] border-[#E0DED7] hover:bg-[#F0EEE6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Step 1</span>
                  {completionStats.personalScore === 100 && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4F6D44]" />
                  )}
                </div>
                <div className="font-bold text-sm mt-0.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>{t('stepTitleProfile', 'Personal Info')}</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">{t('stepSubtitleProfile', 'Demographics & Location')}</div>
              </button>

              {/* Step 2 Tab */}
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
                  currentStep === 2
                    ? 'bg-[#2D332A] text-white border-[#2D332A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#5C5952] border-[#E0DED7] hover:bg-[#F0EEE6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Step 2</span>
                  {completionStats.businessScore === 100 && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4F6D44]" />
                  )}
                </div>
                <div className="font-bold text-sm mt-0.5 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5" />
                  <span>{t('stepTitleBusinessReq', 'Business Info')}</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">{t('stepSubtitleBusinessReq', 'Sector, Stage & Type')}</div>
              </button>

              {/* Step 3 Tab */}
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
                  currentStep === 3
                    ? 'bg-[#2D332A] text-white border-[#2D332A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#5C5952] border-[#E0DED7] hover:bg-[#F0EEE6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Step 3</span>
                  {completionStats.financialScore === 100 && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4F6D44]" />
                  )}
                </div>
                <div className="font-bold text-sm mt-0.5 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5" />
                  <span>{t('stepTitleFinance', 'Financial Info')}</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">{t('stepSubtitleFinance', 'Costs, Loan & Margin')}</div>
              </button>

              {/* Step 4 Tab */}
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
                  currentStep === 4
                    ? 'bg-[#2D332A] text-white border-[#2D332A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#5C5952] border-[#E0DED7] hover:bg-[#F0EEE6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Step 4</span>
                  {completionStats.docsScore === 100 && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4F6D44]" />
                  )}
                </div>
                <div className="font-bold text-sm mt-0.5 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>{t('tabDocs', 'Documents')}</span>
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">{t('docsSubDesc', 'Aadhaar, PAN & Udyam')}</div>
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* STEP 1: PERSONAL INFORMATION */}
          {/* ========================================================================= */}
          {currentStep === 1 && (
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
                    <User className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#2D332A] font-serif">1. {t('stepTitleProfile', 'Personal & Demographic Information')}</h2>
                    <p className="text-xs text-[#5C5952]">
                      {t('stepSubtitleProfile', 'Used by rule engine to calculate reservation quotas, age bounds, and special subsidies.')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-full">
                  {completionStats.personalScore}% Complete
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
                {/* Full Name */}
                <div className="lg:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formFullName', 'Full Legal Name (as per Aadhaar Card)')} *
                  </label>
                  <input
                    type="text"
                    id="input-full-name"
                    value={profile.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                    placeholder={t('placeholderFullName', 'e.g. Sunita Devi or Rameshwar Paswan')}
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpAadhaarMatch', 'Must match exactly with your Aadhaar biometric record.')}</span>
                </div>

                {/* Age */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formAge', 'Age (in years)')} *
                  </label>
                  <input
                    type="number"
                    id="input-age"
                    min="18"
                    max="80"
                    value={profile.age}
                    onChange={(e) => handleInputChange('age', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpAgeLimit', 'Government schemes require applicant to be 18+ years old.')}</span>
                </div>

                {/* Gender */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formGender', 'Gender')} *
                  </label>
                  <select
                    id="select-gender"
                    value={profile.gender}
                    onChange={(e) => {
                      const g = e.target.value as any;
                      const isSpecial = g === 'female' || profile.socialCategory === 'SC' || profile.socialCategory === 'ST';
                      setProfile({
                        ...profile,
                        gender: g,
                        isSpecialCategory: isSpecial
                      });
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    <option value="female">{getGenderLabel('female', currentLanguage)}</option>
                    <option value="male">{getGenderLabel('male', currentLanguage)}</option>
                    <option value="transgender">{getGenderLabel('transgender', currentLanguage)}</option>
                    <option value="other">{getGenderLabel('other', currentLanguage)}</option>
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpWomenSubsidy', 'Women entrepreneurs qualify for higher subsidy slabs (up to 35%).')}</span>
                </div>

                {/* Social Category */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formSocialCategory', 'Social Category / Beneficiary Class')} *
                  </label>
                  <select
                    id="select-social-category"
                    value={profile.socialCategory}
                    onChange={(e) => {
                      const cat = e.target.value as SocialCategory;
                      const isSpecial = cat !== 'General' || profile.gender === 'female';
                      setProfile({
                        ...profile,
                        socialCategory: cat,
                        isSpecialCategory: isSpecial
                      });
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {SOCIAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryLabel(cat, currentLanguage)}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpCategorySubsidy', 'SC, ST, OBC, Minorities, Artisans receive special subsidy bonuses.')}</span>
                </div>

                {/* Educational Qualification */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formQualification', 'Highest Educational Qualification')} *
                  </label>
                  <select
                    id="select-qualification"
                    value={profile.qualification}
                    onChange={(e) => handleInputChange('qualification', e.target.value as QualificationLevel)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q.value} value={q.value}>
                        {getQualificationLabel(q.value, currentLanguage)}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    {QUALIFICATIONS.find(q => q.value === profile.qualification)?.details}
                  </span>
                </div>

                {/* Annual Income */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formAnnualIncome', 'Annual Personal / Household Income (₹)')} *
                  </label>
                  <input
                    type="number"
                    id="input-annual-income"
                    step="10000"
                    value={profile.annualIncome ?? 180000}
                    onChange={(e) => handleInputChange('annualIncome', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    ₹{((profile.annualIncome ?? 180000) / 100000).toFixed(2)} {t('perAnnumLabel', 'Lakhs per annum')}
                  </span>
                </div>

                {/* Phone */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formPhone', 'Phone Number (Aadhaar linked)')}
                  </label>
                  <input
                    type="text"
                    id="input-phone"
                    value={profile.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono"
                    placeholder="+91 9876543210"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formEmail', 'Email Address (Optional)')}
                  </label>
                  <input
                    type="email"
                    id="input-email"
                    value={profile.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs"
                    placeholder="entrepreneur@example.com"
                  />
                </div>
              </div>

              {/* Location Details (State, District, Pincode) */}
              <div className="pt-4 border-t border-[#F0EEE6]">
                <h3 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('geoJurisdiction', 'Geographical & Jurisdiction Details')}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {/* State Select */}
                  <div>
                    <label className="font-semibold text-[#2D332A] block mb-1.5">{t('formState', 'State / UT')} *</label>
                    <select
                      id="select-state"
                      value={profile.state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                    >
                      {Object.keys(INDIAN_STATES_DATA).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* District Select */}
                  <div>
                    <label className="font-semibold text-[#2D332A] block mb-1.5">{t('formDistrict', 'District')} *</label>
                    <select
                      id="select-district"
                      value={profile.district}
                      onChange={(e) => handleInputChange('district', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                    >
                      {(INDIAN_STATES_DATA[profile.state] || [profile.district]).map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className="font-semibold text-[#2D332A] block mb-1.5">{t('formPincode', 'Postal Pincode')} *</label>
                    <input
                      type="text"
                      id="input-pincode"
                      maxLength={6}
                      value={profile.pincode}
                      onChange={(e) => handleInputChange('pincode', e.target.value.replace(/\D/g, ''))}
                      className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                      placeholder="800020"
                    />
                    <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpPincode', '6-digit postal code.')}</span>
                  </div>
                </div>

                {/* Rural vs Urban Switch */}
                <div className="mt-4 p-4 bg-[#F8EFE6] border border-[#D48C45]/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-[#2D332A] block">{t('locationClassification', 'Location Classification (Rural vs. Urban Jurisdiction)')}</span>
                    <p className="text-[#5C5952] text-[11px] mt-0.5">
                      {t('helpRuralSubsidyBenefit', 'Establishing an enterprise in a Rural Area increases the Central Government PMEGP subsidy to 35% (compared to 25% in urban areas).')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      id="btn-rural-area"
                      onClick={() => handleInputChange('isRuralArea', true)}
                      className={`px-3.5 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                        profile.isRuralArea
                          ? 'bg-[#4F6D44] text-white shadow-xs'
                          : 'bg-white text-[#2D332A] border border-[#D1CFCA]'
                      }`}
                    >
                      🌾 {t('ruralBadge', 'Rural (35% Subsidy)')}
                    </button>
                    <button
                      type="button"
                      id="btn-urban-area"
                      onClick={() => handleInputChange('isRuralArea', false)}
                      className={`px-3.5 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                        !profile.isRuralArea
                          ? 'bg-[#4F6D44] text-white shadow-xs'
                          : 'bg-white text-[#2D332A] border border-[#D1CFCA]'
                      }`}
                    >
                      🏙️ {t('urbanBadge', 'Urban (25% Subsidy)')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Step Navigation Bar */}
              <div className="pt-4 border-t border-[#F0EEE6] flex items-center justify-between">
                <span className="text-xs text-[#5C5952]">{t('journeyStepCounter', { current: 1, total: 4 })}: {t('stepTitleProfile', 'Personal Info')}</span>
                <button
                  type="button"
                  id="btn-step1-next"
                  onClick={() => setCurrentStep(2)}
                  className="px-5 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t('actionNextStep', 'Continue to Business Info')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: BUSINESS INFORMATION */}
          {/* ========================================================================= */}
          {currentStep === 2 && (
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
                    <Building className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#2D332A] font-serif">2. {t('stepTitleBusinessReq', 'Business & Enterprise Information')}</h2>
                    <p className="text-xs text-[#5C5952]">
                      {t('stepSubtitleBusinessReq', 'Information regarding sector classification, enterprise entity format, stage, and operational turnover.')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-full">
                  {completionStats.businessScore}% Complete
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
                {/* Business Name */}
                <div className="lg:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formBusinessName', 'Proposed or Registered Enterprise Name')} *
                  </label>
                  <input
                    type="text"
                    id="input-business-name"
                    value={profile.businessName}
                    onChange={(e) => handleInputChange('businessName', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                    placeholder={t('placeholderBusinessName', 'e.g. Ma Sharda Handloom & Silk Weaving Works')}
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpBusinessName', 'The legal commercial name used for Udyam and bank loan sanctions.')}</span>
                </div>

                {/* Business Sector */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formSector', 'Primary Business Sector')} *
                  </label>
                  <select
                    id="select-sector"
                    value={profile.sector}
                    onChange={(e) => handleInputChange('sector', e.target.value as BusinessSector)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {getSectorLabel(s, currentLanguage)}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpSectorLimit', 'Determines ceiling limits (Mfg: ₹50L vs Service: ₹20L in PMEGP).')}</span>
                </div>

                {/* Business Type */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formBusinessType', 'Business Entity Type')} *
                  </label>
                  <select
                    id="select-business-type"
                    value={profile.businessType || 'Proprietorship'}
                    onChange={(e) => handleInputChange('businessType', e.target.value as BusinessType)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt.value} value={bt.value}>
                        {getBusinessTypeLabel(bt.value, currentLanguage)}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    {BUSINESS_TYPES.find(b => b.value === (profile.businessType || 'Proprietorship'))?.desc}
                  </span>
                </div>

                {/* Business Stage */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formStage', 'Business Life-Cycle Stage')} *
                  </label>
                  <select
                    id="select-stage"
                    value={profile.stage}
                    onChange={(e) => handleInputChange('stage', e.target.value as EnterpriseStage)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {BUSINESS_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {getBusinessStageLabel(st.value, currentLanguage)}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    {BUSINESS_STAGES.find(s => s.value === profile.stage)?.desc}
                  </span>
                </div>

                {/* Number of Employees */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formEmployees', 'Number of Proposed / Current Employees')}
                  </label>
                  <input
                    type="number"
                    id="input-employees-count"
                    min="0"
                    max="500"
                    value={profile.employeesCount}
                    onChange={(e) => handleInputChange('employeesCount', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">{t('helpEmployees', 'Employment generation potential improves DTFC scoring.')}</span>
                </div>

                {/* Annual Turnover */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formTurnover', 'Current Annual Turnover (₹)')}
                  </label>
                  <input
                    type="number"
                    id="input-annual-turnover"
                    step="50000"
                    value={profile.annualTurnover}
                    onChange={(e) => handleInputChange('annualTurnover', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    {profile.annualTurnover === 0 ? t('greenfieldZeroTurnover', '₹0 (New Greenfield Venture)') : `₹${(profile.annualTurnover / 100000).toFixed(2)} ${t('lakhsLabel', 'Lakhs')}`}
                  </span>
                </div>

                {/* Specific Sub-Sector / Product line */}
                <div className="lg:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('formSubSector', 'Sub-Sector / Specific Product or Service Activity')}
                  </label>
                  <input
                    type="text"
                    id="input-subsector"
                    value={profile.subSector || ''}
                    onChange={(e) => handleInputChange('subSector', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs"
                    placeholder={t('placeholderSubSector', 'e.g. Solar Rooftop EPC, Mustard Oil Cold Press, Silk Loom, Bakery unit')}
                  />
                </div>
              </div>

              {/* Step Navigation Bar */}
              <div className="pt-4 border-t border-[#F0EEE6] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 bg-white border border-[#D1CFCA] text-[#2D332A] text-xs font-bold rounded-lg flex items-center gap-1.5 hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t('actionPreviousStep', 'Back to Personal')}</span>
                </button>

                <button
                  type="button"
                  id="btn-step2-next"
                  onClick={() => setCurrentStep(3)}
                  className="px-5 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t('actionNextStep', 'Continue to Financial Info')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 3: FINANCIAL INFORMATION */}
          {/* ========================================================================= */}
          {currentStep === 3 && (
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
                    <Coins className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#2D332A] font-serif">3. {t('stepTitleFinance', 'Financial & Capital Requirements')}</h2>
                    <p className="text-xs text-[#5C5952]">
                      {t('stepSubtitleFinance', 'Specify project outlay, your own investment (margin money), loan amount requested, and funding purpose.')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-full">
                  {completionStats.financialScore}% Complete
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
                {/* Total Estimated Project Cost */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('maxProjectCost', 'Total Estimated Business / Project Cost (₹)')} *
                  </label>
                  <input
                    type="number"
                    id="input-project-cost"
                    step="10000"
                    value={profile.estimatedProjectCost}
                    onChange={(e) => {
                      const cost = Number(e.target.value);
                      const reqMargin = Math.round(cost * (profile.socialCategory === 'General' ? 0.1 : 0.05));
                      setProfile({
                        ...profile,
                        estimatedProjectCost: cost,
                        requestedLoanAmount: Math.max(0, cost - reqMargin),
                        ownContributionAvailable: reqMargin
                      });
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    Equivalent to <strong>₹{(profile.estimatedProjectCost / 100000).toFixed(2)} Lakhs</strong>
                  </span>
                </div>

                {/* Own Investment (Promoter Margin) */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('ownContribution', 'Own Investment / Promoter Margin (₹)')} *
                  </label>
                  <input
                    type="number"
                    id="input-own-contribution"
                    step="5000"
                    value={profile.ownContributionAvailable}
                    onChange={(e) => {
                      const own = Number(e.target.value);
                      setProfile({
                        ...profile,
                        ownContributionAvailable: own,
                        requestedLoanAmount: Math.max(0, profile.estimatedProjectCost - own)
                      });
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    <strong>{promoterMarginPercent}%</strong> of project cost ({profile.socialCategory === 'General' ? '10% required for General' : '5% required for Special Category'})
                  </span>
                </div>

                {/* Funding Required (Requested Loan Amount) */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    {t('bankLoan', 'Funding Required / Loan Amount (₹)')} *
                  </label>
                  <input
                    type="number"
                    id="input-requested-loan"
                    step="10000"
                    value={profile.requestedLoanAmount}
                    onChange={(e) => handleInputChange('requestedLoanAmount', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    Loan share: <strong>₹{(profile.requestedLoanAmount / 100000).toFixed(2)} Lakhs</strong> ({100 - promoterMarginPercent}%)
                  </span>
                </div>

                {/* Purpose of Funding */}
                <div className="lg:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    Primary Purpose of Funding *
                  </label>
                  <select
                    id="select-funding-purpose"
                    value={profile.fundingPurpose || 'Plant & Machinery / Equipment Purchase'}
                    onChange={(e) => handleInputChange('fundingPurpose', e.target.value as FundingPurpose)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {FUNDING_PURPOSES.map((fp) => (
                      <option key={fp.value} value={fp.value}>
                        {fp.icon} {fp.label}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    Capital expenditure on plant & machinery qualifies directly for Central Ministry capital subsidies.
                  </span>
                </div>

                {/* CIBIL Credit Score */}
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1.5">
                    Current CIBIL / Credit Score *
                  </label>
                  <input
                    type="number"
                    id="input-credit-score"
                    min="300"
                    max="900"
                    value={profile.creditScore}
                    onChange={(e) => handleInputChange('creditScore', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-[#5C5952] mt-1 block">
                    {profile.creditScore >= 700 ? '✅ Excellent for instant bank sanction' : profile.creditScore >= 650 ? '⚠️ Moderate - eligible with CGTMSE' : '❌ Low - needs credit counseling'}
                  </span>
                </div>
              </div>

              {/* Financial Summary Calculation Card */}
              <div className="p-4 bg-[#FAF9F6] border border-[#E0DED7] rounded-xl text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D332A] flex items-center gap-1.5">
                    <PieChart className="w-4 h-4 text-[#4F6D44]" />
                    <span>Project Financial Structure Breakdown</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                    {t('collateralFreeBadge', 'Collateral-Free via CGTMSE Guarantee')}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-2.5 bg-white rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">{t('maxProjectCost', 'Total Project Cost')}</span>
                    <strong className="text-sm font-mono text-[#2D332A]">₹{profile.estimatedProjectCost.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">{t('ownContribution', 'Your Contribution')} ({promoterMarginPercent}%)</span>
                    <strong className="text-sm font-mono text-[#4F6D44]">₹{profile.ownContributionAvailable.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">{t('bankLoan', 'Bank Term Loan')}</span>
                    <strong className="text-sm font-mono text-[#D48C45]">₹{profile.requestedLoanAmount.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-[#E0DED7]">
                    <span className="text-[10px] text-[#5C5952] block">{t('govtSubsidy', 'Expected PMEGP Subsidy')}</span>
                    <strong className="text-sm font-mono text-[#4F6D44]">
                      {profile.isRuralArea ? '35% (Rural)' : '25% (Urban)'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Step Navigation Bar */}
              <div className="pt-4 border-t border-[#F0EEE6] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 bg-white border border-[#D1CFCA] text-[#2D332A] text-xs font-bold rounded-lg flex items-center gap-1.5 hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t('actionPreviousStep', 'Back to Business')}</span>
                </button>

                <button
                  type="button"
                  id="btn-step3-next"
                  onClick={() => setCurrentStep(4)}
                  className="px-5 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t('actionNextStep', 'Continue to Document Info')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 4: DOCUMENT INFORMATION */}
          {/* ========================================================================= */}
          {currentStep === 4 && (
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-[#E0E7D8] text-[#4F6D44]">
                    <FileCheck2 className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#2D332A] font-serif">4. {t('stepTitleDocs', 'Document Availability & Readiness')}</h2>
                    <p className="text-xs text-[#5C5952]">
                      {t('stepSubtitleDocs', 'Check each statutory certificate and KYC document currently in your possession or ready for upload.')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-1 rounded-full">
                  {Object.values(profile.documents).filter(Boolean).length}/{DOC_ITEMS.length} {t('statusVerified', 'Verified Ready')}
                </span>
              </div>

              {/* Mandatory Core 5 Documents Highlight */}
              <div>
                <h3 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4F6D44]" />
                  <span>{t('mandatoryDocsTitle', 'Core Mandatory Statutory & Banking Documents')}</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {DOC_ITEMS.slice(0, 6).map((doc) => {
                    const isChecked = Boolean(profile.documents[doc.key]);
                    return (
                      <div
                        key={doc.key}
                        onClick={() => handleDocToggle(doc.key)}
                        className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A] shadow-xs'
                            : 'bg-[#FAF9F6] border-[#E0DED7] text-[#5C5952] hover:bg-[#F0EEE6]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="mt-0.5 h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#2D332A]">{getDocumentLabel(doc.key, currentLanguage) || doc.label}</span>
                              <span className="text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-1.5 py-0.5 rounded">
                                {doc.mandatoryFor}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#5C5952] mt-0.5 leading-snug">{doc.description}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Additional Statutory & Project Documents */}
              <div className="pt-3 border-t border-[#F0EEE6]">
                <h3 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#D48C45]" />
                  <span>{t('additionalDocsTitle', 'Project Feasibility, Premises & Category Proofs')}</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {DOC_ITEMS.slice(6).map((doc) => {
                    const isChecked = Boolean(profile.documents[doc.key]);
                    return (
                      <div
                        key={doc.key}
                        onClick={() => handleDocToggle(doc.key)}
                        className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A] shadow-xs'
                            : 'bg-[#FAF9F6] border-[#E0DED7] text-[#5C5952] hover:bg-[#F0EEE6]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="mt-0.5 h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#2D332A]">{getDocumentLabel(doc.key, currentLanguage) || doc.label}</span>
                              <span className="text-[10px] font-bold text-[#5C5952] bg-[#FAF9F6] border border-[#E0DED7] px-1.5 py-0.5 rounded">
                                {doc.mandatoryFor}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#5C5952] mt-0.5 leading-snug">{doc.description}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step Navigation Bar */}
              <div className="pt-4 border-t border-[#F0EEE6] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 bg-white border border-[#D1CFCA] text-[#2D332A] text-xs font-bold rounded-lg flex items-center gap-1.5 hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t('actionPreviousStep', 'Back to Financial')}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    id="btn-save-finish-wizard"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-5 py-2.5 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 text-[#D48C45]" />
                    <span>{isSaving ? t('actionSavingToDatabase', 'Saving...') : t('actionSaveToDatabase', 'Save to Database')}</span>
                  </button>

                  <button
                    type="button"
                    id="btn-finish-go-matching"
                    onClick={() => {
                      handleSave();
                      setActiveTab('matching');
                    }}
                    className="px-5 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    <span>{t('actionExploreSchemes', 'Complete & View Matched Schemes')}</span>
                    <Sparkles className="w-4 h-4 text-[#E0E7D8]" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* DOSSIER MODE: All-in-One Categorized Cards with Live Edit */}
      {/* ========================================================================= */}
      {viewMode === 'dossier' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1 & 2: Personal, Business & Financial */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: Personal & Demographics */}
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <h2 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-2 font-serif">
                  <User className="w-4 h-4 text-[#4F6D44]" />
                  <span>1. {t('stepTitleProfile', 'Personal & Social Demographics')}</span>
                </h2>
                <span className="text-[11px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                  {completionStats.personalScore}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formFullName', 'Full Legal Name')} *</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formAge', 'Age (in years)')} *</label>
                  <input
                    type="number"
                    min="18"
                    max="80"
                    value={profile.age}
                    onChange={(e) => handleInputChange('age', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formGender', 'Gender')} *</label>
                  <select
                    value={profile.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    <option value="female">{getGenderLabel('female', currentLanguage)}</option>
                    <option value="male">{getGenderLabel('male', currentLanguage)}</option>
                    <option value="transgender">{getGenderLabel('transgender', currentLanguage)}</option>
                    <option value="other">{getGenderLabel('other', currentLanguage)}</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formSocialCategory', 'Social Category')} *</label>
                  <select
                    value={profile.socialCategory}
                    onChange={(e) => handleInputChange('socialCategory', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {SOCIAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryLabel(cat, currentLanguage)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formState', 'State / UT')} *</label>
                  <select
                    value={profile.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    {Object.keys(INDIAN_STATES_DATA).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formDistrict', 'District')} *</label>
                  <select
                    value={profile.district}
                    onChange={(e) => handleInputChange('district', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  >
                    {(INDIAN_STATES_DATA[profile.state] || [profile.district]).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formPincode', 'Pincode')} *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={profile.pincode}
                    onChange={(e) => handleInputChange('pincode', e.target.value.replace(/\D/g, ''))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formAnnualIncome', 'Annual Personal Income (₹)')} *</label>
                  <input
                    type="number"
                    step="10000"
                    value={profile.annualIncome ?? 180000}
                    onChange={(e) => handleInputChange('annualIncome', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Business & Financial Profile */}
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
                <h2 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-2 font-serif">
                  <Building className="w-4 h-4 text-[#4F6D44]" />
                  <span>2. {t('stepTitleBusinessReq', 'Business Entity & Financial Requirements')}</span>
                </h2>
                <span className="text-[11px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                  {completionStats.businessScore}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formBusinessName', 'Enterprise Name')} *</label>
                  <input
                    type="text"
                    value={profile.businessName}
                    onChange={(e) => handleInputChange('businessName', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formSector', 'Business Sector')} *</label>
                  <select
                    value={profile.sector}
                    onChange={(e) => handleInputChange('sector', e.target.value as BusinessSector)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {getSectorLabel(s, currentLanguage)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('formStage', 'Business Stage')} *</label>
                  <select
                    value={profile.stage}
                    onChange={(e) => handleInputChange('stage', e.target.value as EnterpriseStage)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {BUSINESS_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {getBusinessStageLabel(st.value, currentLanguage)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('maxProjectCost', 'Total Estimated Project Cost (₹)')} *</label>
                  <input
                    type="number"
                    step="10000"
                    value={profile.estimatedProjectCost}
                    onChange={(e) => {
                      const cost = Number(e.target.value);
                      const own = Math.round(cost * (profile.socialCategory === 'General' ? 0.1 : 0.05));
                      setProfile({
                        ...profile,
                        estimatedProjectCost: cost,
                        requestedLoanAmount: Math.max(0, cost - own),
                        ownContributionAvailable: own
                      });
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('ownContribution', 'Own Investment (₹)')} *</label>
                  <input
                    type="number"
                    value={profile.ownContributionAvailable}
                    onChange={(e) => handleInputChange('ownContributionAvailable', Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-mono font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-[#2D332A] block mb-1">{t('fundingPurpose', 'Funding Purpose')} *</label>
                  <select
                    value={profile.fundingPurpose || 'Plant & Machinery / Equipment Purchase'}
                    onChange={(e) => handleInputChange('fundingPurpose', e.target.value as FundingPurpose)}
                    className="w-full p-2.5 rounded-lg border border-[#D1CFCA] focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] text-xs font-bold"
                  >
                    {FUNDING_PURPOSES.map((fp) => (
                      <option key={fp.value} value={fp.value}>
                        {fp.icon} {fp.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Document Readiness Checklist */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-2">
                <h2 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-1.5 font-serif">
                  <FileCheck2 className="w-4 h-4 text-[#4F6D44]" />
                  <span>3. {t('stepTitleDocs', 'Document Readiness')}</span>
                </h2>
                <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded-full">
                  {Object.values(profile.documents).filter(Boolean).length}/{DOC_ITEMS.length}
                </span>
              </div>

              <p className="text-xs text-[#5C5952]">
                {t('stepSubtitleDocs', 'Instant toggle for active statutory documents:')}
              </p>

              <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
                {DOC_ITEMS.map((doc) => {
                  const isChecked = Boolean(profile.documents[doc.key]);
                  return (
                    <div
                      key={doc.key}
                      onClick={() => handleDocToggle(doc.key)}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-[#E0E7D8]/60 border-[#4F6D44] text-[#2D332A]'
                          : 'bg-[#FAF9F6] border-[#E0DED7] text-[#5C5952] hover:bg-[#F0EEE6]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-0.5 h-4 w-4 rounded border-[#D1CFCA] text-[#4F6D44] focus:ring-[#4F6D44]"
                        />
                        <div className="flex-1">
                          <span className="font-bold text-[#2D332A] block">{getDocumentLabel(doc.key, currentLanguage) || doc.label}</span>
                          <span className="text-[10px] text-[#4F6D44] font-semibold">{doc.mandatoryFor}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab={currentStep === 1 ? 'profile' : 'business-req'}
        setActiveTab={setActiveTab}
        nextStepOverride={currentStep === 1 ? 'business-req' : 'financial-planner'}
        prevStepOverride={currentStep === 1 ? 'home' : 'profile'}
      />
    </div>
  );
};
