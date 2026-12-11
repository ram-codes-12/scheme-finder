import React from 'react';
import { ShieldCheck, UserCheck, Building2, Globe, Sparkles, CheckCircle2, Award, LogIn, LogOut, User } from 'lucide-react';
import { EntrepreneurProfile, UserRole, LanguageCode } from '../types';
import { SAMPLE_PRESET_PROFILES } from '../data/schemesData';
import { UdyamSetuLogo } from './UdyamSetuLogo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentLanguage: LanguageCode;
  setCurrentLanguage: (lang: LanguageCode) => void;
  profile: EntrepreneurProfile;
  setProfile: (profile: EntrepreneurProfile) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setCurrentRole,
  currentLanguage,
  setCurrentLanguage,
  profile,
  setProfile,
  activeTab,
  setActiveTab,
}) => {
  const { t } = useLanguage();
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();

  return (
    <header className="bg-[#192118] text-white border-b border-[#2C382A] sticky top-0 z-50 shadow-lg">
      {/* Top Gov-Tech Trust Strip */}
      <div className="bg-[#121811] text-[11px] py-1.5 px-4 sm:px-8 border-b border-[#252E23] flex flex-wrap justify-between items-center text-[#C9C7BD]">
        <div className="flex items-center gap-2">
          {/* Subtle Tricolor Accent Indicator */}
          <div className="flex items-center gap-0.5" title="National Digital Public Good">
            <span className="w-1.5 h-2.5 rounded-xs bg-[#FF9933]"></span>
            <span className="w-1.5 h-2.5 rounded-xs bg-[#FFFFFF]"></span>
            <span className="w-1.5 h-2.5 rounded-xs bg-[#138808]"></span>
          </div>
          <span className="font-semibold text-[#F7F6F2] tracking-wide">
            {t('officialGovPortal', 'National MSME Facilitation & Scheme Engine')}
          </span>
          <span className="text-[#4A5546] hidden sm:inline">•</span>
          <span className="hidden sm:inline text-[#A7A59B]">
            {t('ruleBasedVerificationBadge', 'Direct Rule-Based Beneficiary Verification')}
          </span>
        </div>
        <div className="flex items-center gap-3.5 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#E6A055] bg-[#222C20] px-2.5 py-0.5 rounded-full border border-[#E6A055]/30 shadow-2xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E6A055]" />
            <span>{t('freePublicUtilityBadge', '100% Free Public Utility • No Intermediaries')}</span>
          </div>
          <span className="hidden md:inline text-[#8D8B82] font-mono">
            {t('tollFreeText', 'Toll-Free: 1800-180-6763')}
          </span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand & Emblem */}
        <div 
          id="brand-logo-container" 
          onClick={() => {
            setCurrentRole('entrepreneur');
            setActiveTab('home');
          }}
          className="cursor-pointer group"
        >
          <UdyamSetuLogo variant="full" />
        </div>

        {/* Action Controls: Preset Selector, Role Switcher, Language & Profile Pill */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Quick Persona Demo Selector */}
          <div className="hidden xl:flex items-center gap-1.5 bg-[#252F23] rounded-xl px-2 py-1 border border-[#3A4936] text-xs shadow-2xs">
            <span className="text-[#A5A399] font-medium pl-1">{t('personaLabel', 'Persona:')}</span>
            <select
              id="persona-quick-switcher"
              aria-label="Select Demo Persona Profile"
              className="bg-[#1C241A] text-[#F7F6F2] text-xs py-1 px-2.5 rounded-lg border border-[#3A4936] focus:outline-none focus:ring-1 focus:ring-[#D97706] cursor-pointer"
              value={profile.fullName}
              onChange={(e) => {
                const found = SAMPLE_PRESET_PROFILES.find(p => p.profile.fullName === e.target.value);
                if (found && found.profile) {
                  setProfile(found.profile as EntrepreneurProfile);
                }
              }}
            >
              {SAMPLE_PRESET_PROFILES.map((p, idx) => (
                <option key={idx} value={p.profile.fullName}>
                  {p.profile.fullName} ({p.profile.socialCategory}, {p.profile.sector})
                </option>
              ))}
            </select>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-[#252F23] rounded-xl px-2.5 py-1.5 border border-[#3A4936] hover:border-[#4E6248] transition-colors">
            <Globe className="w-3.5 h-3.5 text-[#C9C7BD]" />
            <select
              id="language-selector"
              aria-label="Select Website Language"
              value={currentLanguage}
              onChange={(e) => setCurrentLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs text-[#F7F6F2] font-semibold focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#1C241A] text-[#F7F6F2]">
                  {l.native} ({l.label})
                </option>
              ))}
            </select>
          </div>

          {/* Role Switcher Pill */}
          <div className="flex items-center bg-[#141B13] p-1 rounded-xl border border-[#2B3728] text-xs shadow-inner">
            <button
              id="role-entrepreneur-btn"
              onClick={() => {
                setCurrentRole('entrepreneur');
                setActiveTab('home');
              }}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all duration-200 cursor-pointer ${
                currentRole === 'entrepreneur'
                  ? 'bg-[#2D6A4F] text-white shadow-md'
                  : 'text-[#A5A399] hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t('roleEntrepreneur', 'Entrepreneur')}</span>
            </button>
            <button
              id="role-admin-btn"
              onClick={() => {
                setCurrentRole('government_admin');
                setActiveTab('admin-dashboard');
              }}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all duration-200 cursor-pointer ${
                currentRole === 'government_admin'
                  ? 'bg-[#D97706] text-white shadow-md'
                  : 'text-[#A5A399] hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{t('roleGovAdmin', 'Govt Officer')}</span>
            </button>
          </div>

          {/* Citizen Auth / Profile Quick Pill */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5">
              <button
                id="profile-quick-pill"
                onClick={() => setActiveTab(user.role === 'government_admin' ? 'admin-dashboard' : 'profile')}
                className="flex items-center gap-2 bg-[#252F23] hover:bg-[#2F3C2C] px-3 py-1.5 rounded-xl border border-[#3A4936] text-xs text-[#F7F6F2] transition-all cursor-pointer shadow-2xs hover:border-[#4E6248]"
                title="View Profile & Applications"
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shadow-xs text-white ${
                  user.role === 'government_admin' ? 'bg-[#D97706]' : 'bg-[#4F6D44]'
                }`}>
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <span className="font-semibold block truncate max-w-[100px] leading-tight">{user.fullName || 'Beneficiary'}</span>
                  <span className="text-[9px] text-[#A7D7C5] block font-mono">
                    {user.role === 'government_admin' ? 'Officer' : (user.profile?.socialCategory || user.district || 'Citizen')}
                  </span>
                </div>
              </button>
              <button
                onClick={logout}
                className="p-1.5 rounded-xl bg-[#252F23] hover:bg-red-950/40 text-[#A5A399] hover:text-red-300 border border-[#3A4936] transition-colors cursor-pointer"
                title="Sign Out"
                id="btn-navbar-logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="btn-navbar-signin"
                onClick={() => openAuthModal('signin')}
                className="flex items-center gap-1.5 bg-[#4F6D44] hover:bg-[#3E5635] text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Citizen Login</span>
              </button>
              <button
                id="profile-quick-pill"
                onClick={() => setActiveTab('profile')}
                className="hidden sm:flex items-center gap-2 bg-[#252F23] hover:bg-[#2F3C2C] px-3 py-1.5 rounded-xl border border-[#3A4936] text-xs text-[#F7F6F2] transition-all cursor-pointer shadow-2xs hover:border-[#4E6248]"
              >
                <div className="w-5 h-5 rounded-full bg-[#D97706] text-white flex items-center justify-center font-bold text-[10px]">
                  {profile.fullName ? profile.fullName.charAt(0) : 'U'}
                </div>
                <span className="text-[11px] text-[#C9C7BD]">{profile.socialCategory}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Status Ticker Banner */}
      <div className="bg-[#171F15] border-t border-[#252F22] py-2 px-4 sm:px-8 text-xs flex items-center justify-between text-[#C9C7BD] overflow-x-auto whitespace-nowrap gap-6">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-[#A7D7C5] flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#52B788]" /> {t('activeVenture', 'Active Venture:')}
          </span>
          <span className="text-white font-medium">{profile.businessName || 'Micro Enterprise'}</span>
          <span className="text-[#434E3F]">•</span>
          <span>{profile.sector}</span>
          <span className="text-[#434E3F]">•</span>
          <span>{profile.state} ({profile.isRuralArea ? t('fieldRural', 'Rural') : t('fieldUrban', 'Urban')})</span>
          <span className="text-[#434E3F]">•</span>
          <span className="font-mono text-[#FBBF24] font-semibold">₹{(Number(profile.estimatedProjectCost) / 100000).toFixed(1)}L Project</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('eligibility')}
            className="text-[#FBBF24] hover:text-[#FDE68A] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FBBF24]" /> {t('tabEligibility', 'Check Eligibility Rules')}
          </button>
          <button
            onClick={() => setActiveTab('ai-assistant')}
            className="text-[#A7D7C5] hover:text-[#D8F3DC] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#52B788]" /> {t('tabAIAssistant', 'Ask AI Sahayak')}
          </button>
        </div>
      </div>
    </header>
  );
};
