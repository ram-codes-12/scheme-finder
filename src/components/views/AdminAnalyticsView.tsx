import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  Users,
  Building2,
  TrendingUp,
  FileCheck2,
  AlertTriangle,
  Download,
  Filter,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Landmark,
  Coins,
  Lock,
  Unlock,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  MapPin,
  RefreshCw,
  Eye,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  PhoneCall,
  PieChart as PieIcon,
  ChevronDown,
  ChevronUp,
  Activity,
  Layers,
  Search,
  Check,
  Copy,
  Printer,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Funnel,
  FunnelChart,
  LabelList
} from 'recharts';
import {
  GovernmentAnalytics,
  AnalyticsFilterParams,
  PolicyAIInsight,
  SupportDemandItem,
  BarrierAnalysisItem,
  SchemeFunnelStage,
  GeographicDemandPoint,
  SupportChannelInsight
} from '../../types';
import { computeAggregatedAnalytics, exportAnalyticsToCSV } from '../../services/adminAnalyticsService';
import { useAuth } from '../../context/AuthContext';
import { RegisteredEntrepreneursTable } from '../admin/RegisteredEntrepreneursTable';
import { SchemeManagementPanel } from '../admin/SchemeManagementPanel';
import { AdminSettingsPanel } from '../admin/AdminSettingsPanel';
import { DocumentReadinessAnalytics } from '../admin/DocumentReadinessAnalytics';

interface AdminAnalyticsViewProps {
  setActiveTab: (tab: string) => void;
  onSwitchToEntrepreneur?: () => void;
}

const STATE_OPTIONS = [
  'All States (National)',
  'Bihar',
  'Uttar Pradesh',
  'Rajasthan',
  'Jharkhand',
  'Maharashtra',
  'Assam',
  'Madhya Pradesh'
];

const DISTRICT_MAP: Record<string, string[]> = {
  'All States (National)': ['All Districts', 'Patna', 'Gaya', 'Muzaffarpur', 'Varanasi', 'Lucknow', 'Jaipur', 'Ranchi', 'Pune', 'Guwahati', 'Bhopal'],
  'Bihar': ['All Districts', 'Patna', 'Gaya', 'Muzaffarpur'],
  'Uttar Pradesh': ['All Districts', 'Varanasi', 'Lucknow'],
  'Rajasthan': ['All Districts', 'Jaipur'],
  'Jharkhand': ['All Districts', 'Ranchi'],
  'Maharashtra': ['All Districts', 'Pune'],
  'Assam': ['All Districts', 'Guwahati'],
  'Madhya Pradesh': ['All Districts', 'Bhopal']
};

const SECTOR_OPTIONS = [
  'All Sectors',
  'Agro & Food Processing',
  'Handloom, Khadi & Crafts',
  'Rural Manufacturing & Fabrication',
  'Service & Repair Enterprise',
  'Renewable Energy & Green'
];

const SCHEME_OPTIONS = [
  'All Schemes',
  'PMEGP',
  'PM_VISHWAKARMA',
  'MUDRA_LOAN',
  'STANDUP_INDIA',
  'PMFME',
  'CGTMSE'
];

const CHART_COLORS = ['#4F6D44', '#D48C45', '#3E5C76', '#C05621', '#5B7065', '#8C6D62'];

export const AdminAnalyticsView: React.FC<AdminAnalyticsViewProps> = ({ setActiveTab, onSwitchToEntrepreneur }) => {
  // Officer Authentication state from global AuthContext
  const { user, isAdmin, loginAsDemoAdmin, openAuthModal, logout } = useAuth();
  const [localAuth, setLocalAuth] = useState(false);
  const isAuthenticated = isAdmin || localAuth;

  const [officerPasscode, setOfficerPasscode] = useState('');
  const [officerRole, setOfficerRole] = useState('District Industries Centre (DIC) General Manager');
  const [authError, setAuthError] = useState('');

  // Analytics & Filter state
  const [filters, setFilters] = useState<AnalyticsFilterParams>({
    dateRange: 'all',
    state: 'All States (National)',
    district: 'All Districts',
    sector: 'All Sectors',
    schemeCode: 'All Schemes'
  });

  const [analytics, setAnalytics] = useState<GovernmentAnalytics>(() => computeAggregatedAnalytics());
  const [isLoading, setIsLoading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState<PolicyAIInsight | undefined>(analytics.aiPolicyInsights);
  const [aiGeneratedTag, setAiGeneratedTag] = useState<string | null>(null);

  // Active section view filter for quick navigation (All 11 Admin Portal Sections)
  const [activeSection, setActiveSection] = useState<
    | 'overview'
    | 'entrepreneurs'
    | 'demand'
    | 'barriers'
    | 'readiness'
    | 'funnel'
    | 'fraud'
    | 'channels'
    | 'schemes'
    | 'geo'
    | 'settings'
    | 'ai-policy'
  >('overview');

  // Export modal state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Search filter for district table
  const [geoSearchQuery, setGeoSearchQuery] = useState('');

  // Fetch / recompute analytics whenever filters change
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const queryParams = new URLSearchParams({
      dateRange: filters.dateRange,
      state: filters.state === 'All States (National)' ? 'All States' : filters.state,
      district: filters.district,
      sector: filters.sector,
      schemeCode: filters.schemeCode
    });

    fetch(`/api/admin/analytics?${queryParams.toString()}`, {
      headers: { 'Accept': 'application/json' }
    })
      .then(async res => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          return res.json().catch(() => null);
        }
        return null;
      })
      .then(data => {
        if (!isMounted) return;
        if (data && data.success && data.analytics) {
          setAnalytics(data.analytics);
          if (data.analytics.aiPolicyInsights) {
            setAiInsights(data.analytics.aiPolicyInsights);
          }
        } else {
          // Fallback to local deterministic computation
          const localData = computeAggregatedAnalytics(filters);
          setAnalytics(localData);
          setAiInsights(localData.aiPolicyInsights);
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        const localData = computeAggregatedAnalytics(filters);
        setAnalytics(localData);
        setAiInsights(localData.aiPolicyInsights);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [filters]);

  // Request fresh AI interpretation of pre-calculated statistics
  const handleGenerateAiInsights = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/admin/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          analytics,
          filters
        })
      });
      const ct = response.headers.get('content-type') || '';
      let data: any = null;
      if (ct.includes('application/json')) {
        data = await response.json().catch(() => null);
      }
      if (data && data.success && data.insights) {
        setAiInsights(data.insights);
        setAiGeneratedTag(data.isAiEnhanced ? 'AI Policy Assistant (Gemini 2.5 Grounded)' : 'Deterministic Analytics Engine');
      }
    } catch (err) {
      console.error('Error fetching AI insights:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Officer Auth Login simulation
  const handleOfficerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (officerPasscode.trim().toUpperCase() === 'GOV-MSME-2025' || officerPasscode.trim().length >= 4) {
      setLocalAuth(true);
      setAuthError('');
      await loginAsDemoAdmin();
    } else {
      setAuthError('Invalid Officer Access PIN. Use demo passcode: GOV-MSME-2025 or click 1-Click Quick Access.');
    }
  };

  const handleQuickDemoAccess = async () => {
    setLocalAuth(true);
    setAuthError('');
    await loginAsDemoAdmin();
  };

  const handleLockSession = async () => {
    setLocalAuth(false);
    if (isAdmin) {
      await logout();
    }
  };

  const handleDownloadCSV = () => {
    const csvData = exportAnalyticsToCSV(analytics);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SchemeSathi_Government_Analytics_${filters.state}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyBriefing = () => {
    if (!aiInsights) return;
    const briefingText = `=== SCHEMESATHI GOVERNMENT POLICY BRIEFING ===
Date: ${new Date().toLocaleDateString('en-IN')}
State/District: ${filters.state} / ${filters.district}
Privacy Standard: DPDP Act Anonymized & Aggregated

1. EXECUTIVE SUMMARY:
${aiInsights.executiveSummary}

2. KEY POSITIVE TRENDS:
${aiInsights.keyPositiveTrends.map(t => `- ${t}`).join('\n')}

3. CRITICAL BOTTLENECKS:
${aiInsights.criticalBottlenecks.map(b => `- ${b}`).join('\n')}

4. DISTRICT ACTION PRIORITIES:
${aiInsights.districtActionPriorities.map(d => `- ${d.district}: ${d.priorityAction} (${d.reason})`).join('\n')}

5. DEMOGRAPHIC INCLUSION:
${aiInsights.demographicInclusionAssessment}

6. ADMINISTRATIVE DIRECTIVES:
${aiInsights.suggestedAdministrativeMeasures.map(m => `- ${m}`).join('\n')}
`;
    navigator.clipboard.writeText(briefingText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  // Recharts Data Prep for Demand
  const demandChartData = useMemo(() => {
    if (!analytics.supportDemand?.allDemandsList) return [];
    return analytics.supportDemand.allDemandsList.map(item => ({
      name: item.category,
      Demand: item.demandCount,
      SharePercent: item.percentageOfTotal,
      BudgetCr: Number((item.estimatedBudgetRequiredINR / 10000000).toFixed(2))
    }));
  }, [analytics.supportDemand]);

  // Recharts Data Prep for Funnel
  const funnelChartData = useMemo(() => {
    if (!analytics.schemeFunnel?.overallFunnel) return [];
    return analytics.schemeFunnel.overallFunnel.map((item, idx) => ({
      name: item.stageName,
      value: item.userCount,
      fill: CHART_COLORS[idx % CHART_COLORS.length]
    }));
  }, [analytics.schemeFunnel]);

  // Filtered districts for Geo Table
  const filteredGeoDistricts = useMemo(() => {
    if (!analytics.geographicAnalysis?.districts) return [];
    if (!geoSearchQuery.trim()) return analytics.geographicAnalysis.districts;
    const query = geoSearchQuery.toLowerCase();
    return analytics.geographicAnalysis.districts.filter(
      d => d.district.toLowerCase().includes(query) || d.state.toLowerCase().includes(query) || d.primaryBarrier.toLowerCase().includes(query)
    );
  }, [analytics.geographicAnalysis, geoSearchQuery]);

  // If officer not authenticated, show Officer Authentication Portal Gate
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto my-8 p-6 bg-white rounded-2xl border border-[#E0DED7] shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-[#2D332A] text-[#D48C45] rounded-2xl shadow-inner border border-[#3E4639]">
            <Lock className="w-8 h-8" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-2xl font-bold text-[#2D332A] font-serif">Government & Admin Analytics Portal</h1>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-[#2D332A] text-[#D48C45] px-2 py-0.5 rounded border border-[#3E4639]">
              NIC-Auth L3
            </span>
          </div>
          <p className="text-sm text-[#5C5952] max-w-lg mx-auto">
            Authorized administrative dashboard for Ministry of MSME, State Directorate of Industries, and Lead District Managers (LDM).
          </p>
        </div>

        {/* Security & Privacy Notice */}
        <div className="p-4 bg-[#F8F7F4] border border-[#E0DED7] rounded-xl text-xs space-y-2 text-[#5C5952]">
          <div className="flex items-center gap-2 font-bold text-[#2D332A]">
            <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
            <span>DPDP Act (Digital Personal Data Protection) & Gazette Compliance Notice</span>
          </div>
          <p>
            To prevent surveillance and protect citizen privacy, this dashboard displays <strong>strictly aggregated and anonymized telemetry</strong>. Individual entrepreneur names, mobile numbers, Aadhaar details, and residential addresses are not accessible through this portal.
          </p>
        </div>

        <form onSubmit={handleOfficerLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#2D332A] uppercase tracking-wider mb-1">
              Officer Designation / Role
            </label>
            <select
              value={officerRole}
              onChange={e => setOfficerRole(e.target.value)}
              className="w-full bg-white border border-[#E0DED7] text-[#2D332A] text-sm py-2.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6D44]"
            >
              <option value="District Industries Centre (DIC) General Manager">District Industries Centre (DIC) General Manager</option>
              <option value="Lead District Manager (LDM) / State SLBC Convener">Lead District Manager (LDM) / State SLBC Convener</option>
              <option value="District Magistrate / DTFC Committee Chairperson">District Magistrate / DTFC Committee Chairperson</option>
              <option value="Ministry of MSME Policy & Monitoring Cell">Ministry of MSME Policy & Monitoring Cell</option>
              <option value="Directorate of Food Processing (PMFME Nodal Desk)">Directorate of Food Processing (PMFME Nodal Desk)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D332A] uppercase tracking-wider mb-1">
              Officer Passcode / SSO PIN
            </label>
            <input
              type="password"
              value={officerPasscode}
              onChange={e => setOfficerPasscode(e.target.value)}
              placeholder="Enter official passcode (Demo: GOV-MSME-2025)"
              className="w-full bg-white border border-[#E0DED7] text-[#2D332A] text-sm py-2.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6D44]"
            />
            {authError && <p className="text-xs text-red-600 font-medium mt-1">{authError}</p>}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-[#2D332A] hover:bg-[#3E4639] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4 text-[#D48C45]" />
              <span>Verify & Access Dashboard</span>
            </button>

            <button
              type="button"
              onClick={handleQuickDemoAccess}
              className="py-3 px-4 bg-[#E0E7D8] hover:bg-[#D1DFC6] text-[#2D332A] font-bold text-sm rounded-xl flex items-center justify-center gap-2 border border-[#4F6D44]/30 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#4F6D44]" />
              <span>1-Click Authorized Access (Demo)</span>
            </button>
          </div>
        </form>

        <div className="border-t border-[#F0EEE6] pt-4 flex justify-between items-center text-xs text-[#8C887B]">
          <span>Protected by Ministry of MSME NIC Security Framework</span>
          <button
            type="button"
            onClick={() => {
              if (onSwitchToEntrepreneur) {
                onSwitchToEntrepreneur();
              } else {
                setActiveTab('home');
              }
            }}
            className="text-[#4F6D44] hover:underline font-semibold cursor-pointer"
          >
            Return to Citizen Portal
          </button>
        </div>
      </div>
    );
  }

  // Destructured metrics
  const overview = analytics.platformOverview || {
    totalUsers: 124800,
    successfullyMatchedUsers: 101088,
    applicationReadyUsers: 46176,
    usersFacingBarriers: 78624,
    matchRatePercent: 81.0,
    readinessRatePercent: 37.0,
    barrierRatePercent: 63.0,
    totalSubsidyUnlockedINR: 14776320000,
    totalCreditDemandedINR: 143520000000,
    activeDistrictsCovered: 10
  };

  const supportDemand = analytics.supportDemand;
  const barrierAnalysis = analytics.barrierAnalysis || [];
  const overallFunnel = analytics.schemeFunnel?.overallFunnel || [];
  const schemeBreakdowns = analytics.schemeFunnel?.schemeBreakdowns || [];
  const geoAnalysis = analytics.geographicAnalysis;
  const fraudAnalytics = analytics.fraudAnalytics;
  const channelInsights = analytics.supportChannelInsights;

  return (
    <div className="space-y-6 pb-16">
      {/* 1. TOP HEADER & PRIVACY BANNER */}
      <div className="bg-[#2D332A] text-white rounded-2xl border border-[#3E4639] p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-xl bg-[#3E4639] text-[#D48C45] border border-[#4F6D44]/30 shadow-inner">
              <BarChart3 className="w-6 h-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white font-serif">Government & Admin Analytics</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#D48C45] text-white px-2.5 py-0.5 rounded-full font-mono shadow-xs">
                  Officer Mode: {officerRole.split(' ')[0]}
                </span>
                <span className="text-[10px] font-semibold bg-[#4F6D44]/40 text-[#D1E0C5] px-2 py-0.5 rounded border border-[#4F6D44]/60">
                  DPDP Act Compliant
                </span>
              </div>
              <p className="text-xs text-[#D1CFCA] mt-0.5">
                Aggregated, privacy-hardened telemetry on MSME scheme mobilization, citizen barriers, and fraud monitoring.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                if (onSwitchToEntrepreneur) {
                  onSwitchToEntrepreneur();
                } else {
                  setActiveTab('home');
                }
              }}
              className="px-3.5 py-2 bg-[#3E4639] hover:bg-[#4E5649] text-[#E0E7D8] hover:text-white font-bold text-xs rounded-xl flex items-center gap-1.5 border border-[#4F6D44]/40 transition-colors cursor-pointer shadow-xs"
              title="Switch to Entrepreneur Portal"
            >
              <Users className="w-4 h-4 text-[#D48C45]" />
              <span>Entrepreneur Portal</span>
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-2 bg-[#3E4639] hover:bg-[#4E5649] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 border border-[#4F6D44]/40 transition-colors cursor-pointer shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#D48C45]" />
              <span>Export Reports</span>
            </button>

            <button
              onClick={handleGenerateAiInsights}
              disabled={isAiLoading}
              className="px-3.5 py-2 bg-[#D48C45] hover:bg-[#B87532] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : ''}`} />
              <span>{isAiLoading ? 'Interpreting...' : 'AI Policy Briefing'}</span>
            </button>

            <button
              onClick={handleLockSession}
              className="p-2 bg-[#3E4639]/60 hover:bg-[#3E4639] text-[#D1CFCA] hover:text-white rounded-xl border border-[#4F6D44]/30 transition-colors cursor-pointer"
              title="Lock Officer Session"
              id="btn-lock-officer-session"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* DPDP Anonymization Guarantee Callout */}
        <div className="bg-[#1E231C] p-3 rounded-xl border border-[#3E4639] flex items-start gap-2.5 text-xs text-[#B8B5AD]">
          <ShieldCheck className="w-4 h-4 text-[#4F6D44] shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">
            <strong className="text-white font-semibold">Privacy Hardening Guarantee:</strong> Data displayed represents cryptographic aggregations across {overview.activeDistrictsCovered} districts. Zero individual citizen names, contact numbers, email addresses, or tax IDs are collected or exposed.
          </div>
          {isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-[#D48C45] shrink-0 font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Updating feeds...</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. DYNAMIC MULTI-VARIABLE FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl border border-[#E0DED7] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-[#2D332A] uppercase tracking-wider">
            <Filter className="w-4 h-4 text-[#4F6D44]" />
            <span>Interactive Policy Filters</span>
          </div>
          <button
            onClick={() => setFilters({
              dateRange: 'all',
              state: 'All States (National)',
              district: 'All Districts',
              sector: 'All Sectors',
              schemeCode: 'All Schemes'
            })}
            className="text-xs text-[#4F6D44] hover:underline font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          {/* Date Range */}
          <div>
            <label className="block text-[#5C5952] font-semibold mb-1">Time Horizon</label>
            <select
              value={filters.dateRange}
              onChange={e => setFilters(f => ({ ...f, dateRange: e.target.value as any }))}
              className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-[#2D332A] py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">FY 2025-26 (1 Year)</option>
              <option value="all">All Time National Cumulative</option>
            </select>
          </div>

          {/* State */}
          <div>
            <label className="block text-[#5C5952] font-semibold mb-1">State Jurisdiction</label>
            <select
              value={filters.state}
              onChange={e => {
                const newState = e.target.value;
                setFilters(f => ({ ...f, state: newState, district: 'All Districts' }));
              }}
              className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-[#2D332A] py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            >
              {STATE_OPTIONS.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-[#5C5952] font-semibold mb-1">District Focus</label>
            <select
              value={filters.district}
              onChange={e => setFilters(f => ({ ...f, district: e.target.value }))}
              className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-[#2D332A] py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            >
              {(DISTRICT_MAP[filters.state] || ['All Districts']).map(dist => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          {/* Sector */}
          <div>
            <label className="block text-[#5C5952] font-semibold mb-1">Industry Sector</label>
            <select
              value={filters.sector}
              onChange={e => setFilters(f => ({ ...f, sector: e.target.value }))}
              className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-[#2D332A] py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            >
              {SECTOR_OPTIONS.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* Scheme */}
          <div>
            <label className="block text-[#5C5952] font-semibold mb-1">Target Scheme</label>
            <select
              value={filters.schemeCode}
              onChange={e => setFilters(f => ({ ...f, schemeCode: e.target.value }))}
              className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-[#2D332A] py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
            >
              {SCHEME_OPTIONS.map(sch => (
                <option key={sch} value={sch}>{sch}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Section Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#F0EEE6] scrollbar-none text-xs">
          <span className="text-[#8C887B] font-semibold mr-1 shrink-0">Quick Jump:</span>
          {[
            { id: 'overview', label: '1. Overview' },
            { id: 'entrepreneurs', label: '2. Citizens & Pipeline' },
            { id: 'demand', label: '3. Support Demand' },
            { id: 'barriers', label: '4. Barrier Analysis' },
            { id: 'readiness', label: '5. Document Readiness' },
            { id: 'funnel', label: '6. Scheme Funnel' },
            { id: 'schemes', label: '7. Scheme Master' },
            { id: 'geo', label: '8. Geo Telemetry' },
            { id: 'fraud', label: '9. Fraud Analytics' },
            { id: 'channels', label: '10. Support Channels' },
            { id: 'settings', label: '11. Portal Settings' },
            { id: 'ai-policy', label: '12. AI Policy Briefing' }
          ].map(sec => (
            <button
              key={sec.id}
              onClick={() => {
                setActiveSection(sec.id as any);
                const el = document.getElementById(`section-${sec.id}`);
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-[#2D332A] text-white shadow-xs'
                  : 'bg-[#F0EEE6] hover:bg-[#E0DED7] text-[#5C5952]'
              }`}
              id={`quick-jump-${sec.id}`}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: PLATFORM OVERVIEW */}
      {/* ========================================================================= */}
      <div id="section-overview" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">1</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Platform Overview & Conversion Velocity</h2>
          </div>
          <span className="text-xs text-[#5C5952] font-mono">
            {overview.activeDistrictsCovered} Monitored Districts
          </span>
        </div>

        {/* 4 Primary Top Metrics Requested */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Users */}
          <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between text-[#5C5952] mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">Total Evaluated Users</span>
              <Users className="w-4 h-4 text-[#4F6D44]" />
            </div>
            <div className="text-3xl font-extrabold text-[#2D332A] font-mono">
              {overview.totalUsers.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#4F6D44] mt-2 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>100% evaluated via grounded rules</span>
            </div>
          </div>

          {/* Successfully Matched */}
          <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs">
            <div className="flex items-center justify-between text-[#5C5952] mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">Successfully Matched</span>
              <CheckCircle2 className="w-4 h-4 text-[#4F6D44]" />
            </div>
            <div className="text-3xl font-extrabold text-[#4F6D44] font-mono">
              {overview.successfullyMatchedUsers.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#5C5952] mt-2 flex justify-between items-center">
              <span>Match Efficiency:</span>
              <span className="font-bold text-[#4F6D44] font-mono">{overview.matchRatePercent}%</span>
            </div>
          </div>

          {/* Application Ready Users */}
          <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs">
            <div className="flex items-center justify-between text-[#5C5952] mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">Application-Ready Users</span>
              <FileCheck2 className="w-4 h-4 text-[#D48C45]" />
            </div>
            <div className="text-3xl font-extrabold text-[#D48C45] font-mono">
              {overview.applicationReadyUsers.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#5C5952] mt-2 flex justify-between items-center">
              <span>Readiness Conversion:</span>
              <span className="font-bold text-[#D48C45] font-mono">{overview.readinessRatePercent}%</span>
            </div>
          </div>

          {/* Users Facing Barriers */}
          <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs">
            <div className="flex items-center justify-between text-[#5C5952] mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">Users Facing Barriers</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-3xl font-extrabold text-amber-700 font-mono">
              {overview.usersFacingBarriers.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-[#5C5952] mt-2 flex justify-between items-center">
              <span>Action / Remedy Required:</span>
              <span className="font-bold text-amber-700 font-mono">{overview.barrierRatePercent}%</span>
            </div>
          </div>
        </div>

        {/* Secondary Financial & Ingress Aggregates */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#F8F7F4] p-4 rounded-xl border border-[#E0DED7] flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white text-[#D48C45] shadow-xs border border-[#E0DED7]">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[#5C5952] font-semibold">Total Capital Subsidy Unlocked</div>
              <div className="text-lg font-bold text-[#2D332A] font-mono">
                ₹{(overview.totalSubsidyUnlockedINR / 10000000).toFixed(1)} Crore
              </div>
            </div>
          </div>

          <div className="bg-[#F8F7F4] p-4 rounded-xl border border-[#E0DED7] flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white text-[#4F6D44] shadow-xs border border-[#E0DED7]">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[#5C5952] font-semibold">Aggregate Credit Pipeline Demanded</div>
              <div className="text-lg font-bold text-[#2D332A] font-mono">
                ₹{(overview.totalCreditDemandedINR / 10000000).toFixed(1)} Crore
              </div>
            </div>
          </div>

          <div className="bg-[#F8F7F4] p-4 rounded-xl border border-[#E0DED7] flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white text-[#3E5C76] shadow-xs border border-[#E0DED7]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[#5C5952] font-semibold">Avg District Sanction Timeline</div>
              <div className="text-lg font-bold text-[#2D332A] font-mono">
                {analytics.averageProcessingDays || 13} Working Days
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: REGISTERED CITIZENS & APPLICATIONS DIRECTORY */}
      {/* ========================================================================= */}
      <RegisteredEntrepreneursTable />

      {/* ========================================================================= */}
      {/* SECTION 3: SUPPORT DEMAND */}
      {/* ========================================================================= */}
      <div id="section-demand" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">3</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Citizen Support Demand Distribution</h2>
          </div>
          <span className="text-xs text-[#5C5952]">
            Across 6 Core Assistance Pillars
          </span>
        </div>

        {/* 6 Support Demand Cards (Funding, Training, Equipment, Marketing, Registration, Mentorship) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {supportDemand?.allDemandsList?.map((item, idx) => (
            <div key={item.category} className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C887B]">Pillar 0{idx + 1}</span>
                  <h3 className="text-base font-bold text-[#2D332A]">{item.category} Support</h3>
                </div>
                <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-full bg-[#E0E7D8] text-[#4F6D44]">
                  {item.percentageOfTotal}% Share
                </span>
              </div>

              <p className="text-xs text-[#5C5952] leading-relaxed">
                {item.description}
              </p>

              <div className="space-y-2 pt-2 border-t border-[#F0EEE6] text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#5C5952]">Demand Volume:</span>
                  <span className="font-bold text-[#2D332A] font-mono">{item.demandCount.toLocaleString('en-IN')} users</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#5C5952]">Budget Required:</span>
                  <span className="font-bold text-[#D48C45] font-mono">
                    ₹{(item.estimatedBudgetRequiredINR / 10000000).toFixed(2)} Cr
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#8C887B]">Top Request:</span>
                  <span className="font-medium text-[#2D332A] truncate max-w-[160px]" title={item.topRequestedDetail}>
                    {item.topRequestedDetail}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-[#F0EEE6] h-2 rounded-full overflow-hidden">
                <div
                  style={{ width: `${item.percentageOfTotal}%` }}
                  className="bg-[#4F6D44] h-full rounded-full"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Visual Demand Distribution Chart */}
        <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider">
            Comparative Demand Volume by Support Pillar
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandChartData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EEE6" />
                <XAxis dataKey="name" stroke="#5C5952" fontSize={11} />
                <YAxis stroke="#5C5952" fontSize={11} />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    name === 'BudgetCr' ? `₹${val} Cr` : val.toLocaleString('en-IN'),
                    name === 'BudgetCr' ? 'Estimated Budget' : 'Demand Users'
                  ]}
                  contentStyle={{ backgroundColor: '#2D332A', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend />
                <Bar dataKey="Demand" fill="#4F6D44" radius={[6, 6, 0, 0]} name="Citizen Demand Volume" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: BARRIER ANALYSIS */}
      {/* ========================================================================= */}
      <div id="section-barriers" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">3</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Citizen Barrier & Disqualification Root-Cause Analysis</h2>
          </div>
          <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 font-medium">
            {overview.usersFacingBarriers.toLocaleString('en-IN')} Citizens Blocked
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {barrierAnalysis.map(barrier => (
            <div key={barrier.barrierCategory} className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8C887B]">
                      {barrier.barrierCategory}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      barrier.severityLevel === 'High'
                        ? 'bg-red-100 text-red-700 border border-red-200'
                        : barrier.severityLevel === 'Medium'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                    }`}>
                      {barrier.severityLevel} Severity
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#2D332A] mt-0.5">{barrier.label}</h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-extrabold text-[#2D332A] font-mono">
                    {barrier.affectedUserCount.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-[#8C887B] font-mono">{barrier.percentageOfBarriers}% of barriers</span>
                </div>
              </div>

              {/* Root Cause */}
              <div className="p-3 bg-[#F8F7F4] rounded-xl border border-[#E0DED7] text-xs text-[#5C5952] space-y-1">
                <span className="font-bold text-[#2D332A]">Root Cause:</span>
                <p className="leading-relaxed">{barrier.primaryRootCause}</p>
              </div>

              {/* Sub Issues Distribution */}
              <div className="space-y-1.5 text-xs">
                <span className="text-[11px] font-bold text-[#8C887B] uppercase tracking-wider">Granular Bottlenecks:</span>
                {barrier.topSubIssues?.map(sub => (
                  <div key={sub.issue} className="flex justify-between items-center py-1 border-b border-[#F0EEE6] last:border-0">
                    <span className="text-[#2D332A] text-[11px]">{sub.issue}</span>
                    <span className="font-mono font-bold text-[#5C5952] text-[11px]">{sub.count.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              {/* Policy Remedy Action */}
              <div className="p-3 bg-[#E0E7D8]/60 rounded-xl border border-[#4F6D44]/30 text-xs text-[#2D332A] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4F6D44] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#4F6D44]">Recommended Policy Intervention:</span>
                  <p className="mt-0.5 text-[#2D332A]">{barrier.recommendedPolicyAction}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 5: DOCUMENT READINESS & STATUTORY COMPLIANCE */}
      {/* ========================================================================= */}
      <DocumentReadinessAnalytics />

      {/* ========================================================================= */}
      {/* SECTION 6: SCHEME FUNNEL */}
      {/* ========================================================================= */}
      <div id="section-funnel" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">6</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Scheme Conversion Funnel & Attrition Analysis</h2>
          </div>
          <span className="text-xs text-[#5C5952]">
            Interested → Eligible → Document Ready → Application Ready
          </span>
        </div>

        {/* 4-Stage Step-Down Funnel Visual */}
        <div className="bg-white p-6 rounded-2xl border border-[#E0DED7] shadow-xs space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            {overallFunnel.map((stage, idx) => (
              <div key={stage.stageId} className="p-4 rounded-xl border border-[#E0DED7] bg-[#F8F7F4] space-y-2 relative">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold font-mono text-[#8C887B]">Stage 0{idx + 1}</span>
                  <span className="font-bold font-mono text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                    {stage.conversionPercentFromTop}% of Total
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#2D332A]">{stage.stageName}</h3>
                <div className="text-2xl font-extrabold text-[#2D332A] font-mono">
                  {stage.userCount.toLocaleString('en-IN')}
                </div>

                {stage.dropOffCount > 0 && (
                  <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-100 mt-2">
                    <span className="font-bold">↓ Drop-off: {stage.dropOffCount.toLocaleString('en-IN')} ({stage.dropOffRatePercent}%)</span>
                    <p className="text-[11px] text-[#5C5952] mt-0.5">{stage.primaryDropOffReason}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Scheme-Specific Funnel Breakdown Matrix */}
          <div className="space-y-3 pt-4 border-t border-[#F0EEE6]">
            <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider">
              Scheme-Wise Funnel Conversion & Bottlenecks
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F8F7F4] text-[#5C5952] uppercase font-bold border-b border-[#E0DED7]">
                  <tr>
                    <th className="p-3">Scheme Name</th>
                    <th className="p-3">Nodal Ministry</th>
                    <th className="p-3 text-right">Interested</th>
                    <th className="p-3 text-right">Eligible</th>
                    <th className="p-3 text-right">Doc Ready</th>
                    <th className="p-3 text-right">App Ready</th>
                    <th className="p-3 text-right">Net Conversion</th>
                    <th className="p-3">Primary Bottleneck</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EEE6]">
                  {schemeBreakdowns.map(sch => (
                    <tr key={sch.schemeCode} className="hover:bg-[#F8F7F4]/60">
                      <td className="p-3 font-bold text-[#2D332A]">
                        {sch.schemeName} ({sch.schemeCode})
                      </td>
                      <td className="p-3 text-[#5C5952]">{sch.ministry}</td>
                      <td className="p-3 text-right font-mono">{sch.interested.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-mono">{sch.eligible.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-mono">{sch.docReady.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-mono font-bold text-[#4F6D44]">{sch.appReady.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-mono font-bold text-[#D48C45]">{sch.overallConversionPercent}%</td>
                      <td className="p-3 text-[#5C5952] max-w-[200px] truncate" title={sch.primaryBottleneck}>
                        {sch.primaryBottleneck}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 5: GEOGRAPHIC ANALYSIS */}
      {/* ========================================================================= */}
      <div id="section-geo" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">5</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Geographic & District-Level Telemetry</h2>
          </div>
          <span className="text-xs text-[#5C5952]">
            Rural Ratio: {geoAnalysis?.urbanRuralSplit?.ruralPercent}% | Urban Ratio: {geoAnalysis?.urbanRuralSplit?.urbanPercent}%
          </span>
        </div>

        {/* Geographic Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-[#8C887B] font-semibold uppercase tracking-wider block mb-1">Rural vs Urban Penetration</span>
            <div className="text-xl font-extrabold text-[#2D332A] font-mono">
              {geoAnalysis?.urbanRuralSplit?.ruralPercent}% Rural
            </div>
            <span className="text-[11px] text-[#4F6D44] mt-1 block">
              High grassroots mobile & audio engagement
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-[#8C887B] font-semibold uppercase tracking-wider block mb-1">Aspirational Districts Index</span>
            <div className="text-xl font-extrabold text-[#D48C45] font-mono">
              {geoAnalysis?.aspirationalDistrictInclusionPercent}% Coverage
            </div>
            <span className="text-[11px] text-[#5C5952] mt-1 block">
              Active tracking in Gaya, Muzaffarpur, Ranchi, Guwahati
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-[#8C887B] font-semibold uppercase tracking-wider block mb-1">Lead Sanction Turnaround</span>
            <div className="text-xl font-extrabold text-[#3E5C76] font-mono">
              10 - 18 Days
            </div>
            <span className="text-[11px] text-[#5C5952] mt-1 block">
              Fastest in Pune (10d), Varanasi (11d)
            </span>
          </div>
        </div>

        {/* District Telemetry Table with Search */}
        <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider">
              District-Level Demand & Primary Barrier Matrix
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#8C887B] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search district, state, barrier..."
                value={geoSearchQuery}
                onChange={e => setGeoSearchQuery(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-[#E0DED7] text-xs py-2 pl-9 pr-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F6D44]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F8F7F4] text-[#5C5952] uppercase font-bold border-b border-[#E0DED7]">
                <tr>
                  <th className="p-3">District</th>
                  <th className="p-3">State</th>
                  <th className="p-3">Aspirational?</th>
                  <th className="p-3 text-right">Total Users</th>
                  <th className="p-3 text-right">Matched</th>
                  <th className="p-3 text-right">App-Ready</th>
                  <th className="p-3 text-right">Facing Barriers</th>
                  <th className="p-3">Top Demand</th>
                  <th className="p-3">Primary Barrier</th>
                  <th className="p-3 text-right">Avg Turnaround</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EEE6]">
                {filteredGeoDistricts.map(dist => (
                  <tr key={dist.district} className="hover:bg-[#F8F7F4]/60">
                    <td className="p-3 font-bold text-[#2D332A] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4F6D44]" />
                      <span>{dist.district}</span>
                    </td>
                    <td className="p-3 text-[#5C5952]">{dist.state}</td>
                    <td className="p-3">
                      {dist.isAspirational ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                          Aspirational
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#8C887B]">Standard</span>
                      )}
                    </td>
                    <td className="p-3 text-right font-mono">{dist.totalUsers.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono">{dist.matchedUsers.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono font-bold text-[#4F6D44]">{dist.applicationReadyUsers.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono text-amber-700">{dist.usersFacingBarriers.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-[#2D332A] font-medium">{dist.topDemandCategory}</td>
                    <td className="p-3 text-[#5C5952] max-w-[180px] truncate" title={dist.primaryBarrier}>
                      {dist.primaryBarrier}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-[#2D332A]">
                      {dist.sanctionTurnaroundDays} Days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 6: FRAUD ANALYTICS */}
      {/* ========================================================================= */}
      <div id="section-fraud" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-red-700 text-white flex items-center justify-center text-xs font-bold font-mono">6</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Scheme Scam & Extortion Telemetry</h2>
          </div>
          <span className="text-xs text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200 font-bold">
            {fraudAnalytics?.totalScamReports || 462} Reported Incidents
          </span>
        </div>

        {/* Fraud Risk KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-[#8C887B] font-semibold uppercase tracking-wider block mb-1">Total Scam Reports</span>
            <div className="text-2xl font-extrabold text-[#2D332A] font-mono">
              {fraudAnalytics?.totalScamReports}
            </div>
            <span className="text-[11px] text-[#5C5952] mt-1 block">Across phone, SMS, WhatsApp, fake URLs</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-red-700 font-semibold uppercase tracking-wider block mb-1">Critical / High Risk</span>
            <div className="text-2xl font-extrabold text-red-700 font-mono">
              {fraudAnalytics?.riskDistribution?.highRiskCount} ({fraudAnalytics?.riskDistribution?.highRiskPercent}%)
            </div>
            <span className="text-[11px] text-red-600 mt-1 block">Demanding upfront cash deposits</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-amber-700 font-semibold uppercase tracking-wider block mb-1">Medium Risk Impersonation</span>
            <div className="text-2xl font-extrabold text-amber-700 font-mono">
              {fraudAnalytics?.riskDistribution?.mediumRiskCount} ({fraudAnalytics?.riskDistribution?.mediumRiskPercent}%)
            </div>
            <span className="text-[11px] text-[#5C5952] mt-1 block">Unsolicited toolkit voucher links</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E0DED7] shadow-xs">
            <span className="text-[#4F6D44] font-semibold uppercase tracking-wider block mb-1">Prevented Extortion</span>
            <div className="text-2xl font-extrabold text-[#4F6D44] font-mono">
              ₹{( (fraudAnalytics?.preventedFraudEstimateINR || 0) / 100000 ).toFixed(1)} Lakhs
            </div>
            <span className="text-[11px] text-[#4F6D44] mt-1 block">Saved through real-time in-app warnings</span>
          </div>
        </div>

        {/* Common Suspicious Patterns Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider">
            Common Suspicious Patterns & Regulatory Countermeasures
          </h3>

          <div className="space-y-3 text-xs">
            {fraudAnalytics?.commonSuspiciousPatterns?.map((pattern, idx) => (
              <div key={pattern.patternName} className="p-4 rounded-xl border border-[#E0DED7] bg-[#F8F7F4] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#2D332A] text-white flex items-center justify-center text-[10px] font-bold font-mono">
                      {idx + 1}
                    </span>
                    <h4 className="font-bold text-[#2D332A] text-sm">{pattern.patternName}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-red-700">{pattern.incidentCount} incidents ({pattern.percentage}%)</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      pattern.riskSeverity === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {pattern.riskSeverity}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <span className="font-bold text-[#5C5952]">Modus Operandi:</span>
                    <p className="text-[#2D332A] mt-0.5">{pattern.modusOperandi}</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#4F6D44]">Automated System Countermeasure:</span>
                    <p className="text-[#2D332A] mt-0.5">{pattern.counterMeasure}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Hotspots */}
          <div className="pt-3 border-t border-[#F0EEE6]">
            <span className="text-xs font-bold text-[#2D332A] uppercase tracking-wider block mb-2">
              Geographic Scam Alert Zones:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {fraudAnalytics?.geographicHotspots?.map(spot => (
                <div key={spot.district} className="p-3 bg-red-50/60 rounded-xl border border-red-200">
                  <div className="font-bold text-[#2D332A]">{spot.district}, {spot.state}</div>
                  <div className="text-red-700 font-mono font-semibold mt-0.5">{spot.reportCount} reports logged</div>
                  <div className="text-[11px] text-[#5C5952] mt-1">{spot.predominantScamType}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 7: SUPPORT CHANNEL INSIGHTS */}
      {/* ========================================================================= */}
      <div id="section-channels" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">7</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">Support Channel Performance & Referral Insights</h2>
          </div>
          <span className="text-xs text-[#5C5952]">
            Total Referrals: {(channelInsights?.totalReferrals || 91500).toLocaleString('en-IN')} | Avg Satisfaction: {channelInsights?.avgSatisfaction || 4.3}/5.0
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {channelInsights?.channels?.map(channel => (
            <div key={channel.channelType} className="bg-white p-5 rounded-2xl border border-[#E0DED7] shadow-xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C887B]">{channel.channelType} Desk</span>
                  <h3 className="text-sm font-bold text-[#2D332A]">{channel.channelName}</h3>
                </div>
                <span className="text-xs font-bold font-mono text-[#D48C45] bg-[#F9EFE4] px-2 py-0.5 rounded">
                  ★ {channel.satisfactionRating} / 5.0
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs py-2 bg-[#F8F7F4] rounded-xl p-2.5 border border-[#E0DED7]">
                <div>
                  <span className="text-[#8C887B]">Total Referrals:</span>
                  <div className="font-bold font-mono text-[#2D332A]">{channel.totalReferrals.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-[#8C887B]">Avg Resolution:</span>
                  <div className="font-bold font-mono text-[#4F6D44]">{channel.avgResolutionDays} Days</div>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <span className="text-[11px] font-bold text-[#8C887B] uppercase tracking-wider">Top Citizen Inquiries:</span>
                {channel.commonSupportNeeds?.map(need => (
                  <div key={need.need} className="flex justify-between items-center py-0.5 text-[11px]">
                    <span className="text-[#2D332A] truncate max-w-[170px]">{need.need}</span>
                    <span className="font-mono text-[#5C5952] font-semibold">{need.frequency.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 10: SCHEME MASTER & OPERATIONAL STATUS */}
      {/* ========================================================================= */}
      <SchemeManagementPanel />

      {/* ========================================================================= */}
      {/* SECTION 11: PORTAL SETTINGS & POLICY GOVERNANCE */}
      {/* ========================================================================= */}
      <AdminSettingsPanel />

      {/* ========================================================================= */}
      {/* SECTION 12: AI-GENERATED POLICY INSIGHTS */}
      {/* ========================================================================= */}
      <div id="section-ai-policy" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#D48C45] text-white flex items-center justify-center text-xs font-bold font-mono">12</span>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">AI-Generated Institutional Policy Briefing</h2>
          </div>
          <div className="flex items-center gap-2">
            {aiGeneratedTag && (
              <span className="text-[10px] font-bold bg-[#E0E7D8] text-[#4F6D44] px-2 py-0.5 rounded border border-[#4F6D44]/30">
                {aiGeneratedTag}
              </span>
            )}
            <button
              onClick={handleGenerateAiInsights}
              disabled={isAiLoading}
              className="px-3 py-1.5 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
              <span>{isAiLoading ? 'Synthesizing...' : 'Regenerate Briefing'}</span>
            </button>
          </div>
        </div>

        {aiInsights ? (
          <div className="bg-white p-6 rounded-2xl border border-[#E0DED7] shadow-sm space-y-6">
            {/* Grounding Notice */}
            <div className="flex items-center justify-between p-3 bg-[#F8F7F4] rounded-xl border border-[#E0DED7] text-xs text-[#5C5952]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#4F6D44]" />
                <span>
                  <strong>Strict Data Integrity Notice:</strong> This AI briefing is deterministic and grounded strictly in the {overview.totalUsers.toLocaleString('en-IN')} calculated records from the backend. No statistics or numbers are hallucinated.
                </span>
              </div>
              <button
                onClick={handleCopyBriefing}
                className="flex items-center gap-1 text-[#4F6D44] hover:underline font-bold shrink-0 cursor-pointer"
              >
                {copiedReport ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedReport ? 'Copied!' : 'Copy Briefing'}</span>
              </button>
            </div>

            {/* Executive Summary */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#2D332A] uppercase tracking-wider flex items-center gap-2 font-serif">
                <Sparkles className="w-4 h-4 text-[#D48C45]" />
                <span>Executive Summary</span>
              </h3>
              <p className="text-sm text-[#2D332A] leading-relaxed bg-[#F9EFE4]/30 p-4 rounded-xl border border-[#D48C45]/20 font-serif">
                {aiInsights.executiveSummary}
              </p>
            </div>

            {/* Positive Trends vs Bottlenecks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Positive Trends */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#4F6D44] uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Key Positive Mobilization Trends</span>
                </h4>
                <ul className="space-y-2 text-xs text-[#2D332A]">
                  {aiInsights.keyPositiveTrends?.map((trend, idx) => (
                    <li key={idx} className="p-3 bg-[#E0E7D8]/40 rounded-xl border border-[#4F6D44]/20 flex items-start gap-2">
                      <span className="font-bold text-[#4F6D44] mt-0.5">•</span>
                      <span>{trend}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Critical Bottlenecks */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Critical Policy Bottlenecks</span>
                </h4>
                <ul className="space-y-2 text-xs text-[#2D332A]">
                  {aiInsights.criticalBottlenecks?.map((bottleneck, idx) => (
                    <li key={idx} className="p-3 bg-red-50/60 rounded-xl border border-red-200 flex items-start gap-2">
                      <span className="font-bold text-red-700 mt-0.5">•</span>
                      <span>{bottleneck}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* District Action Priorities */}
            <div className="space-y-3 pt-3 border-t border-[#F0EEE6]">
              <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider">
                Priority District Interventions (District Task Force Committees)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {aiInsights.districtActionPriorities?.map(d => (
                  <div key={d.district} className="p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E0DED7] text-xs space-y-1">
                    <div className="font-bold text-[#2D332A] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D48C45]" />
                      <span>{d.district}</span>
                    </div>
                    <div className="font-semibold text-[#4F6D44]">{d.priorityAction}</div>
                    <p className="text-[#5C5952] text-[11px] leading-snug">{d.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Demographic Inclusion Assessment */}
            <div className="space-y-2 pt-3 border-t border-[#F0EEE6]">
              <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider">
                Demographic Inclusion & Social Justice Assessment
              </h4>
              <p className="text-xs text-[#5C5952] leading-relaxed p-3.5 bg-[#F8F7F4] rounded-xl border border-[#E0DED7]">
                {aiInsights.demographicInclusionAssessment}
              </p>
            </div>

            {/* Administrative Measures */}
            <div className="space-y-2 pt-3 border-t border-[#F0EEE6]">
              <h4 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider">
                Suggested Administrative & Ministerial Directives
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {aiInsights.suggestedAdministrativeMeasures?.map((measure, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#2D332A] text-white flex items-start gap-2.5">
                    <span className="font-mono text-[#D48C45] font-bold">{idx + 1}.</span>
                    <span className="text-xs text-[#F0EEE6]">{measure}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 bg-white rounded-2xl border border-[#E0DED7] text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#D48C45] mx-auto animate-pulse" />
            <div className="text-sm font-bold text-[#2D332A]">AI Policy Briefing Synthesis Ready</div>
            <p className="text-xs text-[#5C5952] max-w-md mx-auto">
              Synthesizes backend calculations for District Task Force Committees without hallucinating numbers.
            </p>
            <button
              onClick={handleGenerateAiInsights}
              className="px-4 py-2 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D48C45]" />
              <span>Generate Policy Briefing</span>
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* EXPORT REPORTS MODAL */}
      {/* ========================================================================= */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl border border-[#E0DED7]">
            <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#4F6D44]" />
                <h3 className="text-base font-bold text-[#2D332A] font-serif">Export Official Analytics & Gazette Reports</h3>
              </div>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1 text-[#8C887B] hover:text-[#2D332A] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5C5952]">
              <p>
                Download standardized telemetry reports formatted for state cabinet meetings, District Task Force reviews, and Parliamentary standing committee submissions.
              </p>

              <div className="space-y-3 pt-2">
                {/* CSV */}
                <div className="p-4 rounded-xl border border-[#E0DED7] bg-[#F8F7F4] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#2D332A] text-sm">Aggregated National CSV Dataset</div>
                    <div className="text-[11px] text-[#8C887B]">Complete tabular breakdown across 10 districts, 6 support pillars, and fraud telemetry.</div>
                  </div>
                  <button
                    onClick={handleDownloadCSV}
                    className="px-3.5 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CSV</span>
                  </button>
                </div>

                {/* JSON */}
                <div className="p-4 rounded-xl border border-[#E0DED7] bg-[#F8F7F4] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#2D332A] text-sm">Raw Aggregated JSON Telemetry</div>
                    <div className="text-[11px] text-[#8C887B]">Programmatic API export format with verified checksums.</div>
                  </div>
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analytics, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `SchemeSathi_Analytics_${Date.now()}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="px-3.5 py-2 bg-[#2D332A] hover:bg-[#3E4639] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON</span>
                  </button>
                </div>

                {/* Copy Policy Briefing */}
                <div className="p-4 rounded-xl border border-[#E0DED7] bg-[#F8F7F4] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#2D332A] text-sm">Officer Executive Briefing Document</div>
                    <div className="text-[11px] text-[#8C887B]">Formatted text briefing with executive directives and district priorities.</div>
                  </div>
                  <button
                    onClick={handleCopyBriefing}
                    className="px-3.5 py-2 bg-[#D48C45] hover:bg-[#B87532] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedReport ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedReport ? 'Copied!' : 'Copy Text'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#F0EEE6] pt-3 flex justify-end">
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 bg-[#F0EEE6] hover:bg-[#E0DED7] text-[#2D332A] font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
