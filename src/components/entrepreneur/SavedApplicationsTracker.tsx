import React, { useState } from 'react';
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  Building2,
  ExternalLink,
  Save,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Coins
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EntrepreneurProfile, SavedApplication } from '../../types';

interface SavedApplicationsTrackerProps {
  profile: EntrepreneurProfile;
  readinessScore: number;
  onNavigateRoadmap?: () => void;
}

const DEFAULT_SAMPLE_APPLICATION: SavedApplication = {
  id: 'APP-PMEGP-2026-8921',
  schemeCode: 'PMEGP',
  schemeName: 'Prime Minister Employment Generation Programme',
  businessName: 'Maheshwari Handloom & Rural Weaving Unit',
  projectCost: 1250000,
  requestedSubsidy: 437500,
  stage: 'applied_jansamarth',
  status: 'Under Scrutiny at District Industries Centre (DIC Patna)',
  readinessScore: 86,
  completedSteps: 5,
  totalSteps: 7,
  lastSavedDate: new Date().toISOString(),
  notes: 'DPR uploaded successfully. Field verification inspection scheduled.'
};

export const SavedApplicationsTracker: React.FC<SavedApplicationsTrackerProps> = ({
  profile,
  readinessScore,
  onNavigateRoadmap
}) => {
  const { user, isAuthenticated, savedApplications, saveApplicationProgress, openAuthModal } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const displayApps = savedApplications.length > 0 ? savedApplications : [DEFAULT_SAMPLE_APPLICATION];

  const handleSaveCurrentAssessment = async () => {
    if (!isAuthenticated) {
      openAuthModal('signin');
      return;
    }

    setIsSaving(true);
    const newApp: Partial<SavedApplication> = {
      schemeCode: 'PMEGP',
      schemeName: 'Prime Minister Employment Generation Programme (PMEGP)',
      businessName: profile.businessName || `${profile.fullName}'s ${profile.sector} Enterprise`,
      projectCost: profile.estimatedProjectCost || 500000,
      requestedSubsidy: Math.round((profile.estimatedProjectCost || 500000) * 0.35),
      stage: 'profile_complete',
      status: 'Profile Verified • Ready for DPR Generation',
      readinessScore: readinessScore,
      completedSteps: 3,
      totalSteps: 7,
      lastSavedDate: new Date().toISOString()
    };

    const res = await saveApplicationProgress(newApp);
    setIsSaving(false);

    if (res.success) {
      setSaveSuccessMsg('Assessment successfully saved to your cloud profile!');
      setTimeout(() => setSaveSuccessMsg(null), 3500);
    }
  };

  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'bank_sanctioned':
        return { label: 'Bank Sanctioned', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'applied_jansamarth':
        return { label: 'JanSamarth Applied', bg: 'bg-teal-100 text-teal-900 border-teal-300' };
      case 'dpr_ready':
        return { label: 'DPR Ready', bg: 'bg-blue-100 text-blue-900 border-blue-300' };
      case 'profile_complete':
        return { label: 'Profile Complete', bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      default:
        return { label: 'Draft Progress', bg: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4" id="saved-applications-tracker">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm font-serif">
              Saved Applications &amp; Stage Progress Tracker
            </h3>
            <p className="text-xs text-slate-500">
              Track your JanSamarth, DIC and bank loan milestones across sessions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveSuccessMsg && (
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {saveSuccessMsg}
            </span>
          )}

          <button
            onClick={handleSaveCurrentAssessment}
            disabled={isSaving}
            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            id="btn-save-current-assessment"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Current Assessment'}</span>
          </button>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-3">
        {displayApps.map((app) => {
          const badge = getStageBadge(app.stage);
          const percent = Math.round((app.completedSteps / app.totalSteps) * 100);

          return (
            <div
              key={app.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-white text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                      {app.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1 font-serif">
                    {app.schemeName}
                  </h4>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-slate-400" />
                    <span>{app.businessName}</span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs text-slate-500">Requested Subsidy Outlay</div>
                  <div className="text-base font-bold text-emerald-800 font-mono">
                    ₹{(app.requestedSubsidy).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Project Cost: ₹{(app.projectCost).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Progress Bar & Milestone Status */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{app.status}</span>
                  </span>
                  <span className="font-mono font-bold text-slate-800">
                    Step {app.completedSteps} of {app.totalSteps} ({percent}%)
                  </span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-teal-700 rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              {/* Notes / Advice */}
              {app.notes && (
                <p className="text-[11px] text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                  <strong className="text-slate-800">Latest Official Note:</strong> {app.notes}
                </p>
              )}

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <span className="text-[11px] text-slate-400">
                  Last Saved: {new Date(app.lastSavedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>

                <div className="flex items-center gap-3">
                  {onNavigateRoadmap && (
                    <button
                      onClick={onNavigateRoadmap}
                      className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1"
                    >
                      <span>View Roadmap Milestones</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  <a
                    href="https://www.jansamarth.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 hover:text-slate-900 font-medium inline-flex items-center gap-1 hover:underline"
                  >
                    <span>JanSamarth Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
