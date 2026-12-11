import React, { useState, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText,
  Building2,
  UserCheck,
  ShieldCheck,
  Coins,
  GraduationCap,
  RefreshCw,
  Sliders,
  ExternalLink,
  Edit3,
  Check,
  Sparkles,
  Info,
  ChevronRight,
  HelpCircle,
  Percent
} from 'lucide-react';
import {
  EntrepreneurProfile,
  ReadinessScoreResult,
  DocumentChecklist,
  PrioritizedActionItem,
  ReadinessDimensionDetail
} from '../../types';
import { safeOpenExternalLink, isValidHttpsUrl } from '../../utils/externalLinks';
import { calculateReadinessScore } from '../../services/rulesEngine';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';

interface ReadinessScoreViewProps {
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  setActiveTab: (tab: string) => void;
}

export const ReadinessScoreView: React.FC<ReadinessScoreViewProps> = ({
  profile,
  setProfile,
  setActiveTab
}) => {
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalculateMessage, setRecalculateMessage] = useState<string | null>(null);
  const [activeDimensionTab, setActiveDimensionTab] = useState<'all' | 'documents' | 'eligibility' | 'financial' | 'business'>('all');
  const [filterActionPriority, setFilterActionPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Compute readiness score
  const readiness: ReadinessScoreResult = useMemo(() => {
    return calculateReadinessScore(profile);
  }, [profile]);

  const handleRecalculate = () => {
    setIsRecalculating(true);
    setRecalculateMessage(null);

    setTimeout(() => {
      setIsRecalculating(false);
      setRecalculateMessage(`Readiness recalculated successfully! Overall Score is ${readiness.overallScore}%.`);
      setTimeout(() => setRecalculateMessage(null), 4000);
    }, 450);
  };

  const handleToggleDocument = (docKey: keyof DocumentChecklist) => {
    const updatedDocs: DocumentChecklist = {
      ...profile.documents,
      [docKey]: !profile.documents[docKey]
    };
    setProfile({
      ...profile,
      documents: updatedDocs
    });
  };

  // Status tier styling
  let scoreTheme = {
    ringColor: 'border-[#4F6D44] text-[#4F6D44] bg-[#E0E7D8]/60',
    progressBg: 'bg-[#4F6D44]',
    badgeBg: 'bg-[#E0E7D8] text-[#4F6D44] border-[#4F6D44]/40',
    tierLabel: 'Bank & Scheme Ready (Tier A)',
    tierDesc: 'Your profile satisfies almost all statutory and institutional norms. Ready for portal upload & DTFC review.'
  };

  if (readiness.overallScore < 50) {
    scoreTheme = {
      ringColor: 'border-[#C53929] text-[#C53929] bg-[#FCE8E6]',
      progressBg: 'bg-[#C53929]',
      badgeBg: 'bg-[#FCE8E6] text-[#C53929] border-[#C53929]/40',
      tierLabel: 'Critical Preparation Required (Tier D)',
      tierDesc: 'Significant documentation, KYC compliance, or credit score preparation needed before bank filing.'
    };
  } else if (readiness.overallScore < 75) {
    scoreTheme = {
      ringColor: 'border-[#D48C45] text-[#D48C45] bg-[#FBF0D9]',
      progressBg: 'bg-[#D48C45]',
      badgeBg: 'bg-[#FBF0D9] text-[#B87333] border-[#D48C45]/40',
      tierLabel: 'Minor Gaps (Action Needed) (Tier B/C)',
      tierDesc: 'Core foundation is solid. Complete the remaining priority action items to reach 100% readiness.'
    };
  }

  // Filtered action items
  const filteredActions = useMemo(() => {
    if (filterActionPriority === 'all') return readiness.prioritizedActions;
    return readiness.prioritizedActions.filter(
      item => (item.priorityLevel || '').toLowerCase() === filterActionPriority
    );
  }, [readiness.prioritizedActions, filterActionPriority]);

  const dimensionCards = [
    {
      id: 'documents',
      name: 'Documents',
      score: readiness.documentsScore,
      weight: '30% Weight',
      icon: FileText,
      color: 'text-[#4F6D44]',
      bgColor: 'bg-[#E0E7D8]/60',
      barColor: readiness.documentsScore >= 80 ? 'bg-[#4F6D44]' : readiness.documentsScore >= 50 ? 'bg-[#D48C45]' : 'bg-[#C53929]',
      missingCount: readiness.dimensions.documents.missingItems.length,
      detail: readiness.dimensions.documents
    },
    {
      id: 'eligibility',
      name: 'Eligibility',
      score: readiness.eligibilityScore,
      weight: '20% Weight',
      icon: GraduationCap,
      color: 'text-[#2E6F40]',
      bgColor: 'bg-[#E0E7D8]/40',
      barColor: readiness.eligibilityScore >= 80 ? 'bg-[#2E6F40]' : readiness.eligibilityScore >= 50 ? 'bg-[#D48C45]' : 'bg-[#C53929]',
      missingCount: readiness.dimensions.eligibility.missingItems.length,
      detail: readiness.dimensions.eligibility
    },
    {
      id: 'financial',
      name: 'Financial Preparation',
      score: readiness.financialScore,
      weight: '25% Weight',
      icon: Coins,
      color: 'text-[#D48C45]',
      bgColor: 'bg-[#FBF0D9]',
      barColor: readiness.financialScore >= 80 ? 'bg-[#4F6D44]' : readiness.financialScore >= 50 ? 'bg-[#D48C45]' : 'bg-[#C53929]',
      missingCount: readiness.dimensions.financial.missingItems.length,
      detail: readiness.dimensions.financial
    },
    {
      id: 'business',
      name: 'Business Preparation',
      score: readiness.businessScore,
      weight: '15% Weight',
      icon: Building2,
      color: 'text-[#3E5635]',
      bgColor: 'bg-[#FAF9F6]',
      barColor: readiness.businessScore >= 80 ? 'bg-[#3E5635]' : readiness.businessScore >= 50 ? 'bg-[#D48C45]' : 'bg-[#C53929]',
      missingCount: readiness.dimensions.business.missingItems.length,
      detail: readiness.dimensions.business
    }
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* 11-Step Connected Journey Header */}
      <JourneyHeader
        currentTab="readiness-score"
        setActiveTab={setActiveTab}
        profile={profile}
      />

      {/* Top Header Banner */}
      <div id="readiness-header-card" className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="p-2.5 rounded-xl bg-[#E0E7D8] text-[#4F6D44] shrink-0 mt-0.5">
              <Award className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[#2D332A] font-serif">Application Readiness Score</h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#4F6D44] border border-[#E0DED7]">
                  Deterministic 5-Pillar Audit
                </span>
              </div>
              <p className="text-sm text-[#5C5952] mt-1 max-w-3xl leading-relaxed">
                Evaluates overall bank sanction readiness based on profile data, statutory eligibility norms, mandatory KYC documents, financial preparation, and business formalization.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Recalculate Readiness Button */}
            <button
              id="recalculate-readiness-btn"
              onClick={handleRecalculate}
              disabled={isRecalculating}
              className="px-4 py-2.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRecalculating ? 'animate-spin' : ''}`} />
              <span>{isRecalculating ? 'Recalculating...' : 'Recalculate Readiness'}</span>
            </button>

            <button
              id="goto-profile-btn"
              onClick={() => setActiveTab('profile')}
              className="px-3.5 py-2.5 bg-[#FAF9F6] hover:bg-[#F0EEE6] text-[#5C5952] text-xs font-semibold rounded-lg border border-[#E0DED7] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Update Profile</span>
            </button>
          </div>
        </div>

        {/* Recalculate Toast / Banner */}
        {recalculateMessage && (
          <div className="mt-4 p-3 rounded-lg bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-[#4F6D44]" />
            <span>{recalculateMessage}</span>
          </div>
        )}
      </div>

      {/* SECTION 1: OVERALL READINESS SCORE & 4 SEPARATE SCORES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Big Gauge: Overall Readiness Score: 0 to 100 */}
        <div
          id="overall-readiness-card"
          className="lg:col-span-4 bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs flex flex-col justify-between items-center text-center space-y-4"
        >
          <div className="w-full">
            <div className="flex items-center justify-between text-xs text-[#5C5952] border-b border-[#E0DED7] pb-2 mb-4">
              <span className="font-bold uppercase tracking-wider font-serif">Overall Readiness</span>
              <span className="font-mono font-bold text-[#4F6D44]">0 to 100</span>
            </div>

            {/* Circular Gauge Display */}
            <div className="my-2 flex flex-col items-center justify-center">
              <div
                className={`w-36 h-36 rounded-full border-8 flex flex-col items-center justify-center shadow-inner ${scoreTheme.ringColor}`}
              >
                <span className="text-4xl font-extrabold font-mono tracking-tight text-[#2D332A]">
                  {readiness.overallScore}%
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#5C5952] mt-0.5">
                  Readiness Score
                </span>
              </div>
            </div>

            <div className="mt-4">
              <span
                className={`inline-block px-3 py-1 text-xs font-bold rounded-full border mb-1.5 ${scoreTheme.badgeBg}`}
              >
                {scoreTheme.tierLabel}
              </span>
              <p className="text-xs text-[#5C5952] leading-relaxed max-w-xs mx-auto">
                {scoreTheme.tierDesc}
              </p>
            </div>
          </div>

          {/* Quick Stats Footer */}
          <div className="w-full pt-4 border-t border-[#E0DED7] grid grid-cols-2 gap-2 text-xs text-[#5C5952]">
            <div className="p-2 rounded-lg bg-[#FAF9F6] border border-[#E0DED7]">
              <span className="block text-[10px] text-[#5C5952] uppercase font-semibold">Priority Action Items</span>
              <strong className="text-[#2D332A] font-mono text-sm">
                {readiness.prioritizedActions.length} Pending
              </strong>
            </div>
            <div className="p-2 rounded-lg bg-[#FAF9F6] border border-[#E0DED7]">
              <span className="block text-[10px] text-[#5C5952] uppercase font-semibold">Estimated Fix Time</span>
              <strong className="text-[#2D332A] font-mono text-sm">
                {readiness.overallScore >= 80 ? 'Ready Now' : '1 - 3 Days'}
              </strong>
            </div>
          </div>
        </div>

        {/* Right 4 Pillar Cards: Documents, Eligibility, Financial Preparation, Business Preparation */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {dimensionCards.map((dim) => {
            const Icon = dim.icon;
            return (
              <div
                key={dim.id}
                id={`dimension-card-${dim.id}`}
                className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`p-1.5 rounded-lg ${dim.bgColor} ${dim.color}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-bold text-[#2D332A] font-serif">{dim.name}</h3>
                    </div>
                    <span className="text-[10px] font-semibold text-[#5C5952] bg-[#FAF9F6] px-2 py-0.5 rounded border border-[#E0DED7]">
                      {dim.weight}
                    </span>
                  </div>

                  {/* Score & Progress */}
                  <div className="flex items-baseline justify-between mt-2 mb-1">
                    <span className="text-2xl font-bold font-mono text-[#2D332A]">
                      {dim.score}%
                    </span>
                    <span className="text-xs text-[#5C5952]">
                      {dim.missingCount === 0 ? (
                        <span className="text-[#4F6D44] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> All Ready
                        </span>
                      ) : (
                        <span className="text-[#B87333] font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> {dim.missingCount} Missing
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-[#E0DED7] h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${dim.score}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${dim.barColor}`}
                    />
                  </div>
                </div>

                {/* Missing Summary Snippet */}
                <div className="pt-2 border-t border-[#E0DED7] text-xs">
                  {dim.missingCount > 0 ? (
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-[#B87333] block">
                        Action needed:
                      </span>
                      <p className="text-[11px] text-[#5C5952] line-clamp-1">
                        {dim.detail.missingItems[0]?.title}
                      </p>
                    </div>
                  ) : (
                    <div className="text-[11px] text-[#4F6D44] font-medium flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>{dim.detail.completedItems.length} statutory requirements verified</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: PRIORITIZED ACTION CHECKLIST */}
      <div id="prioritized-action-checklist-card" className="bg-white rounded-xl border border-[#E0DED7] p-6 lg:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0DED7] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#2D332A] font-serif">Prioritized Action Checklist</h2>
              <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2.5 py-0.5 rounded-full">
                {readiness.prioritizedActions.length} Actions
              </span>
            </div>
            <p className="text-xs text-[#5C5952] mt-1">
              Step-by-step tasks prioritized by institutional underwriting weight to rapidly bring your Application Readiness to 100%.
            </p>
          </div>

          {/* Filter Priority Buttons */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#5C5952] text-[11px] mr-1">Filter Priority:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'high', label: 'High Priority' },
              { id: 'medium', label: 'Medium' },
              { id: 'low', label: 'Low' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterActionPriority(tab.id as any)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  filterActionPriority === tab.id
                    ? 'bg-[#4F6D44] text-white'
                    : 'bg-[#FAF9F6] text-[#5C5952] hover:bg-[#F0EEE6] border border-[#E0DED7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Prioritized Action Cards List */}
        {filteredActions.length === 0 ? (
          <div className="p-8 text-center bg-[#FAF9F6] rounded-xl border border-[#E0DED7] space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[#4F6D44] mx-auto" />
            <h3 className="text-base font-bold text-[#2D332A] font-serif">No Pending Actions in this Category!</h3>
            <p className="text-xs text-[#5C5952] max-w-md mx-auto">
              Your profile satisfies all evaluated checks for this filter criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredActions.map((action) => {
              const isHigh = action.priorityLevel === 'High';
              const isMedium = action.priorityLevel === 'Medium';
              const isDocument = action.docKey && profile.documents[action.docKey];

              return (
                <div
                  key={action.priorityNumber}
                  id={`action-item-priority-${action.priorityNumber}`}
                  className={`p-4 sm:p-5 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isDocument
                      ? 'bg-[#FAF9F6] border-[#E0DED7] opacity-75'
                      : isHigh
                      ? 'bg-[#FBF0D9]/50 border-[#D48C45]/50 hover:border-[#D48C45]'
                      : 'bg-white border-[#E0DED7] hover:border-[#4F6D44]/60'
                  }`}
                >
                  {/* Left: Priority Badge & Details */}
                  <div className="flex items-start gap-3.5 flex-1">
                    <div className="shrink-0 flex flex-col items-center">
                      <span
                        className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center font-mono shadow-xs ${
                          isHigh
                            ? 'bg-[#D48C45] text-white'
                            : isMedium
                            ? 'bg-[#4F6D44] text-white'
                            : 'bg-[#5C5952] text-white'
                        }`}
                      >
                        P{action.priorityNumber}
                      </span>
                      <span className="text-[9px] font-bold text-[#5C5952] mt-1">
                        {action.priorityLevel}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#2D332A] font-serif">
                          Priority {action.priorityNumber}: {action.title}
                        </h3>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#5C5952] border border-[#E0DED7]">
                          {action.category}
                        </span>
                        <span className="text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded">
                          +{action.impactScoreIncrease}% Score Impact
                        </span>
                      </div>

                      <p className="text-xs text-[#5C5952] leading-relaxed">
                        {action.action}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#5C5952]">
                        <span className="flex items-center gap-1 text-[#D48C45] font-semibold">
                          <Info className="w-3.5 h-3.5" />
                          <span>Why: {action.whyItMatters}</span>
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-[#E0DED7]">
                          <Clock className="w-3 h-3 text-[#5C5952]" />
                          <span>Est: {action.timeEstimate}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 sm:self-center w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E0DED7]">
                    {action.docKey && (
                      <button
                        onClick={() => handleToggleDocument(action.docKey!)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                          profile.documents[action.docKey]
                            ? 'bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/40'
                            : 'bg-[#4F6D44] hover:bg-[#3E5635] text-white shadow-xs'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {profile.documents[action.docKey] ? 'Marked Verified' : 'Mark as Ready'}
                        </span>
                      </button>
                    )}

                    {action.actionType === 'external_link' && (
                      isValidHttpsUrl(action.externalUrl) ? (
                        <a
                          id={`readiness-action-link-${action.priorityNumber}`}
                          href={action.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => safeOpenExternalLink(action.externalUrl, action.title, e)}
                          className="px-3 py-1.5 text-xs font-bold text-[#4F6D44] bg-[#E0E7D8]/60 hover:bg-[#E0E7D8] rounded-lg border border-[#4F6D44]/30 transition-colors flex items-center gap-1 cursor-pointer"
                          title={`Open Portal: ${action.externalUrl}`}
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span
                          className="px-2 py-1 text-xs text-[#96938A] italic"
                          title="Official application link not verified"
                        >
                          Official application link not verified
                        </span>
                      )
                    )}

                    {action.actionType === 'edit_profile' && (
                      <button
                        onClick={() => setActiveTab('profile')}
                        className="px-3 py-1.5 text-xs font-bold text-[#5C5952] bg-[#FAF9F6] hover:bg-[#F0EEE6] rounded-lg border border-[#E0DED7] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>Edit Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 3: EXACTLY WHAT IS MISSING (DETAILED 4-DIMENSION BREAKDOWN) */}
      <div id="missing-diagnostic-breakdown-card" className="bg-white rounded-xl border border-[#E0DED7] p-6 lg:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0DED7] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#2D332A] font-serif flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#4F6D44]" />
              <span>Detailed Diagnostic: Exactly What is Missing vs. Complete</span>
            </h2>
            <p className="text-xs text-[#5C5952] mt-1">
              Examine granular missing fields, missing documents, and eligibility gaps across all 4 operational preparation dimensions.
            </p>
          </div>

          {/* Dimension Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[
              { id: 'all', label: 'All Dimensions' },
              { id: 'documents', label: 'Documents' },
              { id: 'eligibility', label: 'Eligibility' },
              { id: 'financial', label: 'Financial' },
              { id: 'business', label: 'Business' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveDimensionTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeDimensionTab === tab.id
                    ? 'bg-[#4F6D44] text-white'
                    : 'bg-[#FAF9F6] text-[#5C5952] hover:bg-[#F0EEE6] border border-[#E0DED7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Dimension Diagnostic Panels */}
        <div className="space-y-6">
          {/* 1. DOCUMENTS DIAGNOSTIC */}
          {(activeDimensionTab === 'all' || activeDimensionTab === 'documents') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-lg border border-[#E0DED7]">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#4F6D44]" />
                  <h3 className="text-sm font-bold text-[#2D332A] font-serif">1. Documents Verification Audit</h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#2D332A]">
                    {readiness.documentsScore}% Complete
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Missing Documents Box */}
                <div className="p-4 rounded-xl bg-[#FCE8E6]/40 border border-[#C53929]/30 space-y-2.5">
                  <span className="font-bold text-[#C53929] flex items-center gap-1.5 text-xs">
                    <XCircle className="w-4 h-4" />
                    Missing Required Documents ({readiness.dimensions.documents.missingItems.length})
                  </span>

                  {readiness.dimensions.documents.missingItems.length === 0 ? (
                    <p className="text-[11px] text-[#5C5952] italic">No missing documents. All mandatory records uploaded!</p>
                  ) : (
                    <div className="space-y-2">
                      {readiness.dimensions.documents.missingItems.map(item => (
                        <div key={item.id} className="bg-white p-2.5 rounded-lg border border-[#C53929]/20 space-y-1">
                          <div className="flex items-center justify-between">
                            <strong className="text-[#2D332A] font-serif">{item.title}</strong>
                            {item.docKey && (
                              <button
                                onClick={() => handleToggleDocument(item.docKey!)}
                                className="text-[10px] font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded cursor-pointer hover:bg-[#4F6D44] hover:text-white transition-colors"
                              >
                                Mark Ready
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5C5952] leading-snug">{item.description}</p>
                          <span className="text-[10px] text-[#C53929] block">Impact: {item.impact}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Available Documents Box */}
                <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 space-y-2.5">
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified & Available Documents ({readiness.dimensions.documents.completedItems.length})
                  </span>

                  {readiness.dimensions.documents.completedItems.length === 0 ? (
                    <p className="text-[11px] text-[#5C5952] italic">No documents verified yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {readiness.dimensions.documents.completedItems.map(item => (
                        <div key={item.id} className="bg-white p-2 rounded-lg border border-[#E0DED7] flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#4F6D44]" />
                            <span className="font-semibold text-[#2D332A]">{item.title}</span>
                          </div>
                          <span className="text-[10px] text-[#5C5952]">{item.description}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. ELIGIBILITY DIAGNOSTIC */}
          {(activeDimensionTab === 'all' || activeDimensionTab === 'eligibility') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-lg border border-[#E0DED7]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2E6F40]" />
                  <h3 className="text-sm font-bold text-[#2D332A] font-serif">2. Statutory Eligibility Criteria Audit</h3>
                </div>
                <span className="font-mono font-bold text-xs text-[#2D332A]">
                  {readiness.eligibilityScore}% Satisfied
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Missing Criteria */}
                <div className="p-4 rounded-xl bg-[#FBF0D9]/50 border border-[#D48C45]/40 space-y-2.5">
                  <span className="font-bold text-[#B87333] flex items-center gap-1.5 text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    Unsatisfied Eligibility Criteria / Warnings ({readiness.dimensions.eligibility.missingItems.length})
                  </span>

                  {readiness.dimensions.eligibility.missingItems.length === 0 ? (
                    <p className="text-[11px] text-[#5C5952] italic">All statutory scheme eligibility requirements are met!</p>
                  ) : (
                    <div className="space-y-2">
                      {readiness.dimensions.eligibility.missingItems.map(item => (
                        <div key={item.id} className="bg-white p-2.5 rounded-lg border border-[#D48C45]/30 space-y-1">
                          <strong className="text-[#2D332A] font-serif">{item.title}</strong>
                          <p className="text-[11px] text-[#5C5952] leading-snug">{item.description}</p>
                          <span className="text-[10px] text-[#D48C45] block font-semibold">Remedy: {item.fixAction}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Met Criteria */}
                <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 space-y-2.5">
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    Satisfied Criteria ({readiness.dimensions.eligibility.completedItems.length})
                  </span>

                  <div className="space-y-1.5">
                    {readiness.dimensions.eligibility.completedItems.map(item => (
                      <div key={item.id} className="bg-white p-2 rounded-lg border border-[#E0DED7] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span className="font-semibold text-[#2D332A]">{item.title}</span>
                        </div>
                        <span className="text-[10px] text-[#5C5952]">{item.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. FINANCIAL PREPARATION DIAGNOSTIC */}
          {(activeDimensionTab === 'all' || activeDimensionTab === 'financial') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-lg border border-[#E0DED7]">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#D48C45]" />
                  <h3 className="text-sm font-bold text-[#2D332A] font-serif">3. Financial Information & Underwriting Preparation</h3>
                </div>
                <span className="font-mono font-bold text-xs text-[#2D332A]">
                  {readiness.financialScore}% Prepared
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Financial Gaps */}
                <div className="p-4 rounded-xl bg-[#FBF0D9]/50 border border-[#D48C45]/40 space-y-2.5">
                  <span className="font-bold text-[#B87333] flex items-center gap-1.5 text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    Missing Financial Information ({readiness.dimensions.financial.missingItems.length})
                  </span>

                  {readiness.dimensions.financial.missingItems.length === 0 ? (
                    <p className="text-[11px] text-[#5C5952] italic">All financial and margin criteria satisfied!</p>
                  ) : (
                    <div className="space-y-2">
                      {readiness.dimensions.financial.missingItems.map(item => (
                        <div key={item.id} className="bg-white p-2.5 rounded-lg border border-[#D48C45]/30 space-y-1">
                          <strong className="text-[#2D332A] font-serif">{item.title}</strong>
                          <p className="text-[11px] text-[#5C5952] leading-snug">{item.description}</p>
                          <span className="text-[10px] text-[#D48C45] block font-semibold">Requirement: {item.impact}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Financial Completed */}
                <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 space-y-2.5">
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Financial Parameters ({readiness.dimensions.financial.completedItems.length})
                  </span>

                  <div className="space-y-1.5">
                    {readiness.dimensions.financial.completedItems.map(item => (
                      <div key={item.id} className="bg-white p-2 rounded-lg border border-[#E0DED7] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span className="font-semibold text-[#2D332A]">{item.title}</span>
                        </div>
                        <span className="text-[10px] text-[#5C5952] font-mono">{item.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. BUSINESS PREPARATION DIAGNOSTIC */}
          {(activeDimensionTab === 'all' || activeDimensionTab === 'business') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-lg border border-[#E0DED7]">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#3E5635]" />
                  <h3 className="text-sm font-bold text-[#2D332A] font-serif">4. Business Information & Registration Audit</h3>
                </div>
                <span className="font-mono font-bold text-xs text-[#2D332A]">
                  {readiness.businessScore}% Formalized
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Business Missing */}
                <div className="p-4 rounded-xl bg-[#FBF0D9]/50 border border-[#D48C45]/40 space-y-2.5">
                  <span className="font-bold text-[#B87333] flex items-center gap-1.5 text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    Missing Business Data / Registrations ({readiness.dimensions.business.missingItems.length})
                  </span>

                  {readiness.dimensions.business.missingItems.length === 0 ? (
                    <p className="text-[11px] text-[#5C5952] italic">Business profile and formalization are fully complete!</p>
                  ) : (
                    <div className="space-y-2">
                      {readiness.dimensions.business.missingItems.map(item => (
                        <div key={item.id} className="bg-white p-2.5 rounded-lg border border-[#D48C45]/30 space-y-1">
                          <strong className="text-[#2D332A] font-serif">{item.title}</strong>
                          <p className="text-[11px] text-[#5C5952] leading-snug">{item.description}</p>
                          <span className="text-[10px] text-[#D48C45] block font-semibold">Action: {item.fixAction}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Business Completed */}
                <div className="p-4 rounded-xl bg-[#E0E7D8]/40 border border-[#4F6D44]/30 space-y-2.5">
                  <span className="font-bold text-[#4F6D44] flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    Completed Business Parameters ({readiness.dimensions.business.completedItems.length})
                  </span>

                  <div className="space-y-1.5">
                    {readiness.dimensions.business.completedItems.map(item => (
                      <div key={item.id} className="bg-white p-2 rounded-lg border border-[#E0DED7] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#4F6D44]" />
                          <span className="font-semibold text-[#2D332A]">{item.title}</span>
                        </div>
                        <span className="text-[10px] text-[#5C5952]">{item.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Call to Action Navigation Bar */}
      <div className="bg-[#2D332A] text-white rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <h3 className="text-base font-bold text-[#F7F6F2] font-serif">
            Ready to convert readiness into sanction?
          </h3>
          <p className="text-xs text-[#D1CFCA] mt-0.5">
            Proceed to the Step-by-Step Action Roadmap or test Multi-Scheme combinations for maximum subsidy benefits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('action-roadmap')}
            className="px-4 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View Application Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveTab('combination-optimizer')}
            className="px-3.5 py-2 bg-[#3E4639] hover:bg-[#4A5445] text-[#E0E7D8] text-xs font-semibold rounded-lg border border-[#4F6D44]/40 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Scheme Optimizer</span>
          </button>
        </div>
      </div>

      {/* 11-Step Connected Journey Navigation Footer */}
      <JourneyFooter
        currentTab="readiness-score"
        setActiveTab={setActiveTab}
        nextStepOverride="combination-optimizer"
        prevStepOverride="action-roadmap"
      />
    </div>
  );
};
