import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Contrast, Eye, Check, Sparkles, ShieldCheck, Accessibility } from 'lucide-react';
import {
  EntrepreneurProfile,
  UserRole,
  LanguageCode,
  Scheme,
  EligibilityResult
} from './types';
import { DEFAULT_ENTREPRENEUR_PROFILE, VERIFIED_SCHEMES } from './data/schemesData';
import { evaluateAllSchemes, calculateReadinessScore } from './services/rulesEngine';

import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import { Navbar } from './components/Navbar';
import { NavigationTabs } from './components/NavigationTabs';
import { HomeView } from './components/views/HomeView';
import { EntrepreneurDashboardView } from './components/views/EntrepreneurDashboardView';
import { ProfileView } from './components/views/ProfileView';
import { MatchingView } from './components/views/MatchingView';
import { EligibilityView } from './components/views/EligibilityView';
import { GapAnalyzerView } from './components/views/GapAnalyzerView';
import { FinancialPlannerView } from './components/views/FinancialPlannerView';
import { CombinationOptimizerView } from './components/views/CombinationOptimizerView';
import { ReadinessScoreView } from './components/views/ReadinessScoreView';
import { ScamDetectionView } from './components/views/ScamDetectionView';
import { SupportCentersView } from './components/views/SupportCentersView';
import { ActionRoadmapView } from './components/views/ActionRoadmapView';
import { AIAssistantView } from './components/views/AIAssistantView';
import { AdminAnalyticsView } from './components/views/AdminAnalyticsView';
import { UdyamSetuLogo } from './components/UdyamSetuLogo';
import { useAuth } from './context/AuthContext';

function AppContent() {
  const { currentLanguage, setLanguage, t } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const [profile, setProfile] = useState<EntrepreneurProfile>(() => {
    const saved = localStorage.getItem('schemesathi_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_ENTREPRENEUR_PROFILE;
      }
    }
    return DEFAULT_ENTREPRENEUR_PROFILE;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const savedRole = localStorage.getItem('schemesathi_role');
    if (savedRole === 'government_admin' || savedRole === 'entrepreneur') {
      return savedRole;
    }
    return 'entrepreneur';
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    const savedRole = localStorage.getItem('schemesathi_role');
    return savedRole === 'government_admin' ? 'admin-dashboard' : 'home';
  });

  // Synchronize authenticated user role and profile with active view
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'government_admin') {
        setCurrentRole('government_admin');
        setActiveTab('admin-dashboard');
      } else {
        setCurrentRole('entrepreneur');
        if (user.profile) {
          setProfile(user.profile);
        }
      }
    }
  }, [isAuthenticated, user?.id, user?.role]);

  // High-Contrast Accessibility Mode state for users with visual impairments
  const [isHighContrast, setIsHighContrast] = useState<boolean>(() => {
    const saved = localStorage.getItem('udyamsetu_high_contrast');
    if (saved !== null) {
      return saved === 'true';
    }
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches;
  });

  // Synchronize high contrast mode to documentElement and localStorage
  useEffect(() => {
    try {
      localStorage.setItem('udyamsetu_high_contrast', String(isHighContrast));
    } catch (e) {
      // ignore storage quota issues
    }

    if (isHighContrast) {
      document.documentElement.classList.add('high-contrast');
      document.documentElement.setAttribute('data-contrast', 'high');
    } else {
      document.documentElement.classList.remove('high-contrast');
      document.documentElement.setAttribute('data-contrast', 'normal');
    }
  }, [isHighContrast]);

  // Keyboard shortcut listener (Alt + C) for high contrast toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        setIsHighContrast(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Selected schemes for cross-module deep links
  const [selectedSchemeForGap, setSelectedSchemeForGap] = useState<Scheme | null>(null);
  const [selectedSchemeForRoadmap, setSelectedSchemeForRoadmap] = useState<Scheme | null>(null);
  const [selectedSchemeForFinance, setSelectedSchemeForFinance] = useState<Scheme | null>(null);

  // Synchronize profile to localStorage & optional backend API
  useEffect(() => {
    localStorage.setItem('schemesathi_profile', JSON.stringify(profile));
  }, [profile]);

  // Synchronize currentRole to localStorage
  useEffect(() => {
    localStorage.setItem('schemesathi_role', currentRole);
  }, [currentRole]);

  // Unified role switch handler
  const handleRoleChange = (newRole: UserRole) => {
    setCurrentRole(newRole);
    localStorage.setItem('schemesathi_role', newRole);
    if (newRole === 'government_admin') {
      setActiveTab('admin-dashboard');
    } else {
      setActiveTab('home');
    }
  };

  // Unified tab change handler
  const handleTabChange = (tab: string) => {
    if (tab === 'admin-dashboard') {
      setCurrentRole('government_admin');
      localStorage.setItem('schemesathi_role', 'government_admin');
    } else {
      setCurrentRole('entrepreneur');
      localStorage.setItem('schemesathi_role', 'entrepreneur');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Deep-linking helper callbacks from child views
  const handleSelectSchemeForGaps = (scheme: Scheme) => {
    setSelectedSchemeForGap(scheme);
    setActiveTab('gap-analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSchemeForRoadmap = (scheme: Scheme) => {
    setSelectedSchemeForRoadmap(scheme);
    setActiveTab('action-roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSchemeForFinance = (scheme: Scheme) => {
    setSelectedSchemeForFinance(scheme);
    setActiveTab('financial-planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Evaluate all schemes with the centralized deterministic rules engine
  const evaluations = useMemo(() => {
    return evaluateAllSchemes(profile, VERIFIED_SCHEMES);
  }, [profile]);

  // Calculate Application Readiness Score
  const readinessResult = useMemo(() => {
    return calculateReadinessScore(profile);
  }, [profile]);

  // Calculate live badge counts
  const eligibleCount = useMemo(() => {
    return evaluations.filter(e => e.isEligible).length;
  }, [evaluations]);

  const gapCount = useMemo(() => {
    return evaluations.filter(e => !e.isEligible && e.failedCriteria && e.failedCriteria.length > 0).length;
  }, [evaluations]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EE] text-[#1E241C] font-sans antialiased selection:bg-[#2D6A4F] selection:text-white">
      {/* 1. Global GovTech Header with Trust Indicator & Controls */}
      <Navbar
        currentRole={currentRole}
        setCurrentRole={handleRoleChange}
        currentLanguage={currentLanguage}
        setCurrentLanguage={setLanguage}
        profile={profile}
        setProfile={setProfile}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
      />

      {/* 2. Top Tier Unified Navigation Bar */}
      <NavigationTabs
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        currentRole={currentRole}
        currentLanguage={currentLanguage}
        eligibleCount={eligibleCount}
        gapCount={gapCount}
        readinessScore={readinessResult.overallScore}
      />

      {/* 3. Main Dynamic Content Region with Cross-Engine State Persistence */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6" id="main-content-region">
        <motion.div
          key={`${activeTab}-${currentRole}-${currentLanguage}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* 1. Government Officer Portal */}
          {currentRole === 'government_admin' && (
            <AdminAnalyticsView
              evaluations={evaluations}
              onSwitchToEntrepreneur={() => handleRoleChange('entrepreneur')}
            />
          )}

          {/* 2. Entrepreneur Interface & 11-Step Journey Tabs */}
          {currentRole === 'entrepreneur' && (
            <>
              {(activeTab === 'home' || activeTab === 'dashboard' || activeTab === 'admin-dashboard') && (
                <EntrepreneurDashboardView
                  profile={profile}
                  setProfile={setProfile}
                  setActiveTab={handleTabChange}
                  evaluations={evaluations}
                  readinessResult={readinessResult}
                  currentLanguage={currentLanguage}
                  setCurrentLanguage={setLanguage}
                  setSelectedSchemeForGap={handleSelectSchemeForGaps}
                  setSelectedSchemeForRoadmap={handleSelectSchemeForRoadmap}
                  setSelectedSchemeForFinance={handleSelectSchemeForFinance}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={profile}
                  setProfile={setProfile}
                  setActiveTab={handleTabChange}
                  initialStep={1}
                />
              )}

              {activeTab === 'business-req' && (
                <ProfileView
                  profile={profile}
                  setProfile={setProfile}
                  setActiveTab={handleTabChange}
                  initialStep={2}
                />
              )}

              {activeTab === 'matching' && (
                <MatchingView
                  profile={profile}
                  evaluations={evaluations}
                  onSelectScheme={handleSelectSchemeForRoadmap}
                  onCheckGaps={handleSelectSchemeForGaps}
                  onViewRoadmap={handleSelectSchemeForRoadmap}
                  onPlanFinance={handleSelectSchemeForFinance}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'eligibility' && (
                <EligibilityView
                  profile={profile}
                  evaluations={evaluations}
                  onCheckGaps={handleSelectSchemeForGaps}
                  onViewRoadmap={handleSelectSchemeForRoadmap}
                  onPlanFinance={handleSelectSchemeForFinance}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'gap-analyzer' && (
                <GapAnalyzerView
                  profile={profile}
                  setProfile={setProfile}
                  evaluations={evaluations}
                  selectedSchemeForGap={selectedSchemeForGap}
                  setSelectedSchemeForGap={setSelectedSchemeForGap}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'financial-planner' && (
                <FinancialPlannerView
                  profile={profile}
                  setProfile={setProfile}
                  selectedSchemeForFinance={selectedSchemeForFinance}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'combination-optimizer' && (
                <CombinationOptimizerView
                  profile={profile}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'readiness-score' && (
                <ReadinessScoreView
                  profile={profile}
                  setProfile={setProfile}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'scam-detection' && (
                <ScamDetectionView
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'support-centers' && (
                <SupportCentersView
                  profile={profile}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'action-roadmap' && (
                <ActionRoadmapView
                  profile={profile}
                  selectedSchemeForRoadmap={selectedSchemeForRoadmap}
                  setActiveTab={handleTabChange}
                />
              )}

              {activeTab === 'ai-assistant' && (
                <AIAssistantView
                  profile={profile}
                  setProfile={setProfile}
                  currentLanguage={currentLanguage}
                  setCurrentLanguage={setLanguage}
                  setActiveTab={handleTabChange}
                />
              )}
            </>
          )}
        </motion.div>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-[#141B13] text-[#A5A399] border-t border-[#252E22] text-xs py-8 mt-auto" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Accessibility & Visual Impairment High-Contrast Bar */}
          <div 
            id="accessibility-footer-bar"
            className="p-4 rounded-xl bg-[#1C251A] border border-[#2F3E2B] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                isHighContrast 
                  ? 'bg-[#FFFF00] text-[#000000] border-[#FFFFFF]' 
                  : 'bg-[#283525] text-[#A7D7C5] border-[#384834]'
              }`}>
                <Contrast className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-[#F7F6F2] text-sm">
                    {t('accessibilityTitle', 'Visual Accessibility & High-Contrast Mode')}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[#252E22] text-[#A7D7C5] border border-[#384834]">
                    {t('accessibilityStandard', 'WCAG AAA Standard')}
                  </span>
                  <span className="text-[11px] text-[#8D8B82] hidden sm:inline">
                    (Shortcut: <kbd className="px-1.5 py-0.5 rounded bg-[#121811] text-[#C9C7BD] font-mono text-[10px] border border-[#2C382A]">Alt+C</kbd>)
                  </span>
                </div>
                <p className="text-xs text-[#A5A399] mt-0.5 max-w-2xl">
                  {t('accessibilityDesc', 'Maximizes text legibility, sharpens 2px container outlines, and removes low-contrast gray tones for users with visual impairments.')}
                </p>
              </div>
            </div>

            {/* Accessible Toggle Control */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                id="high-contrast-toggle-btn"
                role="switch"
                aria-checked={isHighContrast}
                aria-label="Toggle High-Contrast Mode for Visual Accessibility"
                onClick={() => setIsHighContrast(prev => !prev)}
                className={`group relative inline-flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isHighContrast
                    ? 'bg-[#FFFF00] text-[#000000] border-[#FFFFFF] shadow-md ring-2 ring-white/50'
                    : 'bg-[#252E22] hover:bg-[#2E3A2B] text-[#F7F6F2] border-[#3E4E3A]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Eye className={`w-4 h-4 ${isHighContrast ? 'text-black' : 'text-[#A7D7C5]'}`} />
                  <span>
                    {isHighContrast ? t('accessibilityOn', 'HIGH CONTRAST: ON') : t('accessibilityOff', 'HIGH CONTRAST: OFF')}
                  </span>
                </div>

                {/* Switch Track & Thumb */}
                <span 
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                    isHighContrast ? 'bg-[#000000]' : 'bg-[#121811]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out shadow-xs ${
                      isHighContrast ? 'translate-x-4 bg-[#FFFF00]' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252E22] pb-5">
            <UdyamSetuLogo variant="footer" />
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-[#A7D7C5] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#52B788]"></span> {t('freePublicUtilityBadge', '100% Free Public Utility')}
              </span>
              <span className="text-[#C9C7BD]">{t('footerZeroCommissions', '● Zero Agent Commissions')}</span>
              <span className="text-[#FBBF24]">{t('footerMoMSMEAligned', '● MoMSME & JanSamarth Aligned')}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#757A70]">
            <p>© {new Date().getFullYear()} UdyamSetu. {t('footerCopyright', 'National Digital Public Good for Micro Enterprise Upliftment.')}</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => handleTabChange('scam-detection')}>
                {t('tabScamDetection', 'Fraud Shield')} & {t('footerHelplineText', 'Cyber Helpline (1930)')}
              </span>
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => handleTabChange('support-centers')}>
                {t('tabSupportCenters', 'Nearest DIC / CSC Directory')}
              </span>
              <span className="hover:text-white cursor-pointer transition-colors" onClick={() => handleRoleChange('government_admin')}>
                {t('roleGovAdmin', 'Officer Portal')}
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Citizen & Admin Authentication Modal */}
      <AuthModal />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
