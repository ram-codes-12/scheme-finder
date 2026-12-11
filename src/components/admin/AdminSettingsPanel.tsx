import React, { useState } from 'react';
import {
  Shield,
  User,
  Lock,
  LogOut,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Server,
  FileText,
  Key,
  Database,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminSettingsPanel: React.FC<{ onSwitchToCitizen?: () => void }> = ({ onSwitchToCitizen }) => {
  const { user, logout } = useAuth();
  const [dataMaskingEnabled, setDataMaskingEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('8 hours');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const officerName = user?.fullName || 'Shri Rajesh Verma, IAS';
  const officerEmail = user?.email || 'admin@udyamsetu.gov.in';
  const officerDepartment = user?.department || 'Directorate of MSME, Govt of India';
  const officerDesignation = user?.officerDesignation || 'Joint Secretary & Nodal Administrator';

  const auditLogs = [
    { time: 'Today, 10:42 AM', action: 'Beneficiary Registry Exported (CSV)', user: officerName, ip: '10.24.180.12 (NIC)' },
    { time: 'Today, 09:15 AM', action: 'Official SSO Login Verified (2FA)', user: officerName, ip: '10.24.180.12 (NIC)' },
    { time: 'Yesterday, 16:30 PM', action: 'District Telemetry Query (Patna & Gaya)', user: officerName, ip: '10.24.180.12 (NIC)' },
    { time: '02 Sep 2026, 11:20 AM', action: 'AI Policy Briefing Generated', user: officerName, ip: '10.24.180.12 (NIC)' }
  ];

  return (
    <div className="space-y-4" id="admin-settings-panel">
      {/* Officer Credential Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-800 to-teal-950 flex items-center justify-center text-white text-lg font-bold shadow-sm">
              {officerName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 font-serif">{officerName}</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 rounded-full border border-emerald-300">
                  Verified Official
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">{officerDesignation}</p>
              <p className="text-xs text-slate-400">{officerDepartment} • {officerEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={logout}
              className="px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              id="admin-settings-logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Official Sign Out</span>
            </button>
          </div>
        </div>

        {/* Security Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Clearance Level</span>
            <div className="font-bold text-slate-800 text-sm mt-0.5">Level 3 (Secretariat)</div>
            <span className="text-[11px] text-slate-500">State &amp; National Aggregation</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Security Token</span>
            <div className="font-mono font-bold text-slate-800 text-sm mt-0.5">NIC-MSME-2026</div>
            <span className="text-[11px] text-emerald-700 font-medium">PKI Certificate Active</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">Data Protection (DPDP)</span>
            <div className="font-bold text-emerald-800 text-sm mt-0.5">Compliant &amp; Masked</div>
            <span className="text-[11px] text-slate-500">Citizen PII Masking Enforced</span>
          </div>
        </div>
      </div>

      {/* System Configurations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Compliance & Policy Settings */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Shield className="w-4 h-4 text-emerald-700" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Governance &amp; Privacy Rules
            </h4>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-xs">
            <div>
              <span className="font-semibold text-slate-800 block">Citizen PII Obfuscation</span>
              <span className="text-[11px] text-slate-500">Auto-mask mobile numbers and emails in CSV exports</span>
            </div>
            <input
              type="checkbox"
              checked={dataMaskingEnabled}
              onChange={(e) => setDataMaskingEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-700 rounded focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-xs">
            <div>
              <span className="font-semibold text-slate-800 block">Admin Session Expiry</span>
              <span className="text-[11px] text-slate-500">Auto-lock portal after inactivity</span>
            </div>
            <select
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white font-medium"
            >
              <option value="4 hours">4 hours</option>
              <option value="8 hours">8 hours (Standard)</option>
              <option value="24 hours">24 hours</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-1.5 text-xs">
            <div>
              <span className="font-semibold text-slate-800 block">AI Policy Synthesis Engine</span>
              <span className="text-[11px] text-slate-500">Uses Gemini 2.5 with grounded statistical models</span>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
              Active
            </span>
          </div>
        </div>

        {/* System Diagnostics */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Server className="w-4 h-4 text-teal-700" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              National Infrastructure Health
            </h4>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Deterministic Rules Engine</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                100% Deterministic (Zero Drift)
              </span>
            </div>

            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Scheme Master Records</span>
              <span className="text-slate-800 font-mono font-bold">6 Verified Schemes (Active)</span>
            </div>

            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">State &amp; District Node</span>
              <span className="text-slate-800 font-mono font-bold">36 States/UTs • 766 Districts</span>
            </div>

            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Role-Based Security Gate</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Enforced (RBAC Level 3)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Trail Log */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-600" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Statutory Security Audit Trail (Recent Actions)
            </h4>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Immutable Log</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {auditLogs.map((log, idx) => (
            <div key={idx} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span className="font-semibold text-slate-800">{log.action}</span>
                <span className="text-slate-400 text-[11px]">by {log.user}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500 text-[11px] font-mono">
                <span>{log.ip}</span>
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
