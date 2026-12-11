import React from 'react';
import { Shield, Lock, AlertTriangle, ArrowRight, Home, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ProtectedAdminGuardProps {
  children: React.ReactNode;
  onNavigateHome: () => void;
}

export const ProtectedAdminGuard: React.FC<ProtectedAdminGuardProps> = ({
  children,
  onNavigateHome
}) => {
  const { user, isAdmin, openAuthModal, loginAsDemoAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <div className="w-8 h-8 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-600">Verifying Government Authorization...</p>
      </div>
    );
  }

  // If authorized Government Admin, render the dashboard directly
  if (isAdmin) {
    return <>{children}</>;
  }

  // If not authorized as Government Admin, show the high-security verification screen
  return (
    <div className="max-w-3xl mx-auto my-12 px-4" id="admin-security-wall">
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xl overflow-hidden">
        {/* National Tricolor Trim */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600 border-b border-slate-200" />

        <div className="p-8 text-center sm:text-left sm:flex sm:items-start sm:gap-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 mx-auto sm:mx-0 shadow-sm">
            <Lock className="w-8 h-8 text-amber-800" />
          </div>

          <div className="mt-4 sm:mt-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2 justify-center sm:justify-start">
              <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 rounded-full flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Restricted Government Zone
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Level 3 Security Clearance
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-950 tracking-tight">
              Official Government Officer / Admin Portal
            </h2>

            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              This administrative dashboard contains aggregated state and district subsidy disbursement telemetry, beneficiary registries, scam risk alerts, and policy management tools.
            </p>

            <div className="my-5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                Access Policy & Statutory Compliance:
              </div>
              <p className="text-slate-600 leading-normal">
                Access is restricted strictly to verified District Industries Centre (DIC) Officers, State Directorate of MSME personnel, Lead Bank District Managers, and Ministry Officials. Public citizen accounts are not authorized to access internal administrative controls.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openAuthModal('signin', 'government_admin')}
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-semibold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-admin-officer-signin"
              >
                <KeyRound className="w-4 h-4 text-emerald-200" />
                <span>Officer Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={loginAsDemoAdmin}
                className="px-4 py-2.5 bg-amber-100 hover:bg-amber-200/80 text-amber-950 border border-amber-300 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="btn-admin-one-click-demo"
              >
                <span>⚡ Fast Demo: Shri Rajesh Verma (IAS)</span>
              </button>

              <button
                type="button"
                onClick={onNavigateHome}
                className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="btn-admin-return-citizen-portal"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return to Citizen Services</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-100/70 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Security Audit Trail: Active &amp; Monitored</span>
          <span className="font-mono text-[11px]">NIC-SEC-2026</span>
        </div>
      </div>
    </div>
  );
};
