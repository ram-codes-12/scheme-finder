import React, { useState } from 'react';
import {
  Layers,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Landmark,
  Coins,
  ShieldCheck,
  ExternalLink,
  Edit2,
  Save,
  X,
  Search,
  Check
} from 'lucide-react';
import { VERIFIED_SCHEMES } from '../../data/schemesData';

interface ManagedScheme {
  id: string;
  name: string;
  shortName: string;
  ministry: string;
  maxSubsidy: string;
  maxLoan: string;
  isActive: boolean;
  priority: 'High' | 'Special Focus' | 'Standard';
  budgetAllocationCr: number;
  officialPortalUrl: string;
  description: string;
}

const INITIAL_MANAGED_SCHEMES: ManagedScheme[] = [
  {
    id: 'PMEGP',
    name: 'Prime Minister Employment Generation Programme',
    shortName: 'PMEGP',
    ministry: 'Ministry of MSME (KVIC)',
    maxSubsidy: '15% to 35% Margin Money',
    maxLoan: '₹50 Lakh (Mfg) / ₹20 Lakh (Service)',
    isActive: true,
    priority: 'Special Focus',
    budgetAllocationCr: 2800,
    officialPortalUrl: 'https://kviconline.gov.in/pmegpeportal/',
    description: 'Credit-linked subsidy programme to generate employment through micro-enterprises in non-farm sector.'
  },
  {
    id: 'PM_VISHWAKARMA',
    name: 'PM Vishwakarma Scheme',
    shortName: 'PM Vishwakarma',
    ministry: 'Ministry of MSME & MoSD&E',
    maxSubsidy: '₹15,000 Toolkit + 5% Concessional Interest',
    maxLoan: '₹3 Lakh (in two tranches)',
    isActive: true,
    priority: 'Special Focus',
    budgetAllocationCr: 13000,
    officialPortalUrl: 'https://pmvishwakarma.gov.in/',
    description: 'Holistic institutional support to traditional artisans and craftspeople working with hands and tools.'
  },
  {
    id: 'MUDRA_LOAN',
    name: 'Pradhan Mantri MUDRA Yojana',
    shortName: 'PMMY (MUDRA)',
    ministry: 'Department of Financial Services (DFS)',
    maxSubsidy: 'Collateral-free credit up to ₹20 Lakh',
    maxLoan: '₹20 Lakh (Tarun Plus)',
    isActive: true,
    priority: 'High',
    budgetAllocationCr: 45000,
    officialPortalUrl: 'https://www.mudra.org.in/',
    description: 'Refinance and credit facility for non-corporate small business sector in Shishu, Kishore and Tarun tiers.'
  },
  {
    id: 'STANDUP_INDIA',
    name: 'Stand-Up India Scheme',
    shortName: 'Stand-Up India',
    ministry: 'Department of Financial Services / SIDBI',
    maxSubsidy: 'Guarantee coverage + composite bank loan',
    maxLoan: '₹10 Lakh to ₹100 Lakh',
    isActive: true,
    priority: 'High',
    budgetAllocationCr: 4500,
    officialPortalUrl: 'https://www.standupmitra.in/',
    description: 'Promotes entrepreneurship among SC, ST and Women entrepreneurs for greenfield enterprises.'
  },
  {
    id: 'PMFME',
    name: 'PM Formalisation of Micro Food Processing Enterprises',
    shortName: 'PMFME',
    ministry: 'Ministry of Food Processing Industries (MoFPI)',
    maxSubsidy: '35% Credit-linked subsidy up to ₹10 Lakh',
    maxLoan: '₹30 Lakh',
    isActive: true,
    priority: 'Standard',
    budgetAllocationCr: 10000,
    officialPortalUrl: 'https://pmfme.mofpi.gov.in/',
    description: 'Financial, technical and business support for the upgradation of existing micro food processing enterprises.'
  },
  {
    id: 'CGTMSE',
    name: 'Credit Guarantee Fund Trust for Micro & Small Enterprises',
    shortName: 'CGTMSE',
    ministry: 'Ministry of MSME & SIDBI',
    maxSubsidy: 'Guarantee cover up to 85% without third-party collateral',
    maxLoan: '₹500 Lakh',
    isActive: true,
    priority: 'Standard',
    budgetAllocationCr: 9000,
    officialPortalUrl: 'https://www.cgtmse.in/',
    description: 'Collateral-free credit mechanism to first-generation entrepreneurs through Member Lending Institutions.'
  }
];

export const SchemeManagementPanel: React.FC = () => {
  const [schemes, setSchemes] = useState<ManagedScheme[]>(INITIAL_MANAGED_SCHEMES);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBudget, setEditBudget] = useState<number>(0);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const toggleSchemeActive = (id: string) => {
    setSchemes(prev => prev.map(s => {
      if (s.id === id) {
        const updated = !s.isActive;
        setSuccessBanner(`Scheme status for ${s.shortName} updated to ${updated ? 'ACTIVE' : 'PAUSED'}.`);
        setTimeout(() => setSuccessBanner(null), 3000);
        return { ...s, isActive: updated };
      }
      return s;
    }));
  };

  const handleStartEdit = (scheme: ManagedScheme) => {
    setEditingId(scheme.id);
    setEditBudget(scheme.budgetAllocationCr);
  };

  const handleSaveBudget = (id: string) => {
    setSchemes(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, budgetAllocationCr: editBudget };
      }
      return s;
    }));
    setEditingId(null);
    setSuccessBanner('Budget allocation updated successfully in national ledger.');
    setTimeout(() => setSuccessBanner(null), 3000);
  };

  const filteredSchemes = schemes.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.ministry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalBudgetCr = schemes.filter(s => s.isActive).reduce((sum, s) => sum + s.budgetAllocationCr, 0);

  return (
    <div className="space-y-4" id="scheme-management-panel">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">Active Schemes</span>
            <div className="text-xl font-bold text-slate-900">
              {schemes.filter(s => s.isActive).length} / {schemes.length}
            </div>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">Administered Outlay</span>
            <div className="text-xl font-bold text-emerald-800">
              ₹{(totalBudgetCr).toLocaleString('en-IN')} Cr
            </div>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">Nodal Ministries</span>
            <div className="text-xl font-bold text-slate-900">4 Ministries</div>
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {successBanner && (
        <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successBanner}</span>
        </div>
      )}

      {/* Search Header */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter schemes by name, code or ministry..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-700 outline-none"
            id="admin-search-schemes-input"
          />
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing {filteredSchemes.length} schemes
        </span>
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSchemes.map((scheme) => (
          <div
            key={scheme.id}
            className={`p-4 rounded-xl border transition-all ${
              scheme.isActive
                ? 'bg-white border-slate-200 shadow-sm'
                : 'bg-slate-50/70 border-slate-200 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                    {scheme.shortName}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    scheme.priority === 'Special Focus'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : scheme.priority === 'High'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-slate-100 text-slate-700 border border-slate-300'
                  }`}>
                    {scheme.priority}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-1.5 font-serif leading-snug">
                  {scheme.name}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">{scheme.ministry}</p>
              </div>

              {/* Active Toggle Switch */}
              <button
                onClick={() => toggleSchemeActive(scheme.id)}
                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  scheme.isActive ? 'bg-emerald-700' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={scheme.isActive}
                title={scheme.isActive ? 'Active - Click to pause' : 'Paused - Click to activate'}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    scheme.isActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {scheme.description}
            </p>

            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Max Subsidy</span>
                <span className="font-bold text-slate-800 text-[11px]">{scheme.maxSubsidy}</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Max Loan Cap</span>
                <span className="font-bold text-slate-800 text-[11px]">{scheme.maxLoan}</span>
              </div>
            </div>

            {/* Budget Row */}
            <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Budget Outlay:</span>
                {editingId === scheme.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={editBudget}
                      onChange={(e) => setEditBudget(Number(e.target.value))}
                      className="w-20 px-1.5 py-0.5 border border-emerald-600 rounded text-xs font-mono font-bold"
                    />
                    <span className="text-xs font-semibold text-slate-600">Cr</span>
                    <button
                      onClick={() => handleSaveBudget(scheme.id)}
                      className="p-1 bg-emerald-700 text-white rounded hover:bg-emerald-800 cursor-pointer"
                      title="Save"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 bg-slate-200 text-slate-600 rounded hover:bg-slate-300 cursor-pointer"
                      title="Cancel"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold font-mono text-emerald-800">
                      ₹{scheme.budgetAllocationCr.toLocaleString('en-IN')} Cr
                    </span>
                    <button
                      onClick={() => handleStartEdit(scheme)}
                      className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                      title="Edit Budget"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <a
                href={scheme.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1 hover:underline"
              >
                <span>Official Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
