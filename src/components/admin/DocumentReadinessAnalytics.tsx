import React from 'react';
import {
  FileCheck,
  AlertCircle,
  CheckCircle2,
  FileText,
  Clock,
  Download,
  Building2,
  ShieldCheck,
  TrendingUp,
  HelpCircle
} from 'lucide-react';

interface DocumentMetric {
  id: string;
  name: string;
  category: 'Mandatory KYC' | 'Financial/DPR' | 'Statutory' | 'Collateral/Property';
  complianceRate: number;
  deficiencyRate: number;
  primaryRejectionReason: string;
  recommendedAction: string;
  averageDaysToProduce: number;
}

const DOCUMENT_METRICS: DocumentMetric[] = [
  {
    id: 'doc-dpr',
    name: 'Detailed Project Report (DPR) with Cash Flow',
    category: 'Financial/DPR',
    complianceRate: 42.8,
    deficiencyRate: 57.2,
    primaryRejectionReason: 'Absence of 3-year projected balance sheet, debt service coverage ratio (DSCR < 1.5) or unvetted machinery quotation.',
    recommendedAction: 'Mandate automated DIC template and free Sahayak DPR generation tool in common service centres.',
    averageDaysToProduce: 14.2
  },
  {
    id: 'doc-machinery-quote',
    name: 'Machinery & Equipment OEM Quotations with GST',
    category: 'Financial/DPR',
    complianceRate: 58.4,
    deficiencyRate: 41.6,
    primaryRejectionReason: 'Vendor quotation missing valid GSTIN, date of validity expired, or quotes from non-registered local fabricators.',
    recommendedAction: 'Integrate GeM & verified MSME supplier catalog for instant authentic quotation generation.',
    averageDaysToProduce: 8.5
  },
  {
    id: 'doc-udyam',
    name: 'Udyam Registration Certificate (URC)',
    category: 'Statutory',
    complianceRate: 74.5,
    deficiencyRate: 25.5,
    primaryRejectionReason: 'NIC code mismatch with declared manufacturing/service line, or Aadhaar OTP authentication delays during registration.',
    recommendedAction: 'Auto-verify Udyam API in real-time during Scheme Matcher step.',
    averageDaysToProduce: 2.1
  },
  {
    id: 'doc-rent-lease',
    name: 'Registered Rent / Lease Agreement for Premises',
    category: 'Collateral/Property',
    complianceRate: 51.2,
    deficiencyRate: 48.8,
    primaryRejectionReason: 'Unregistered notarized agreement rejected by nationalized bank branch managers requiring minimum 3-5 year tenure.',
    recommendedAction: 'Issue SLBC advisory accepting standardized lease indemnity formats for rural micro units under ₹10L.',
    averageDaysToProduce: 11.0
  },
  {
    id: 'doc-caste-special',
    name: 'Caste / Special Category Certificate (SC/ST/OBC/Women)',
    category: 'Mandatory KYC',
    complianceRate: 88.6,
    deficiencyRate: 11.4,
    primaryRejectionReason: 'State vs. Central list format disparity, or outdated income certificate for OBC non-creamy layer verification.',
    recommendedAction: 'Direct DigiLocker API integration for instant central certificate authentication.',
    averageDaysToProduce: 4.8
  },
  {
    id: 'doc-bank-statement',
    name: 'Bank Statements (6 Months) with CIBIL Score',
    category: 'Financial/DPR',
    complianceRate: 69.1,
    deficiencyRate: 30.9,
    primaryRejectionReason: 'Savings account submitted instead of current account; or low CIBIL score (<650) from unclosed micro-finance loans.',
    recommendedAction: 'Leverage RBI Account Aggregator (AA) framework for automated consent-based statement pull.',
    averageDaysToProduce: 3.4
  }
];

export const DocumentReadinessAnalytics: React.FC = () => {
  return (
    <div className="space-y-4" id="section-readiness">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#4F6D44] text-white flex items-center justify-center text-xs font-bold font-mono">
            5
          </span>
          <h2 className="text-lg font-bold text-[#2D332A] font-serif">
            Document Readiness &amp; Statutory Compliance Analytics
          </h2>
        </div>
        <span className="text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
          Source: DIC JanSamarth Scrutiny Pipeline
        </span>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Overall Readiness Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">67.4%</div>
          <div className="text-[11px] text-emerald-700 mt-1 font-semibold">
            +5.2% after DigiLocker integration
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>DPR Bottleneck Rate</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700 font-mono">57.2%</div>
          <div className="text-[11px] text-amber-800 mt-1">
            Highest hurdle in PMEGP &amp; PMFME
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Udyam Verification</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-teal-700 font-mono">74.5%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Avg. time: 2.1 days via UAP
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>DigiLocker KYC Rate</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-700 font-mono">91.4%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Aadhaar/PAN e-authentication
          </div>
        </div>
      </div>

      {/* Document Metrics Breakdown Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-serif">
              Granular Document Deficiency &amp; Readiness Matrix
            </h3>
            <p className="text-xs text-slate-500">
              Evaluated across 101,088 verified applicants seeking subsidized credit
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Updated: Real-time API Telemetry
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {DOCUMENT_METRICS.map((doc) => (
            <div key={doc.id} className="p-4 hover:bg-slate-50/60 transition-colors space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{doc.name}</span>
                    <span className="px-2 py-0.5 text-[10px] rounded-md font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {doc.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-2">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>Average preparation turnaround: <strong>{doc.averageDaysToProduce} days</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-semibold text-slate-700">Readiness Rate</div>
                    <div className="font-mono font-bold text-emerald-700 text-sm">
                      {doc.complianceRate}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-slate-700">Deficiency Rate</div>
                    <div className="font-mono font-bold text-rose-700 text-sm">
                      {doc.deficiencyRate}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-600 h-full transition-all"
                  style={{ width: `${doc.complianceRate}%` }}
                />
                <div
                  className="bg-rose-400 h-full transition-all"
                  style={{ width: `${doc.deficiencyRate}%` }}
                />
              </div>

              {/* Deficiency & Remedy Callout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-[11px]">
                <div className="p-2.5 bg-rose-50/80 rounded-xl border border-rose-200 text-rose-950">
                  <span className="font-bold text-rose-800 block mb-0.5">Primary Rejection Cause:</span>
                  <span>{doc.primaryRejectionReason}</span>
                </div>
                <div className="p-2.5 bg-emerald-50/80 rounded-xl border border-emerald-200 text-emerald-950">
                  <span className="font-bold text-emerald-800 block mb-0.5">Administrative Remedy:</span>
                  <span>{doc.recommendedAction}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
