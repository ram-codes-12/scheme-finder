import React, { useState } from 'react';
import {
  Home,
  User,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Calculator,
  Layers,
  Award,
  ShieldAlert,
  MapPin,
  Bot,
  Compass,
  BarChart3,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole, LanguageCode } from '../types';
import { getTranslation } from '../utils/translations';
import { useLanguage } from '../context/LanguageContext';

interface NavigationTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  currentLanguage?: LanguageCode;
  eligibleCount?: number;
  gapCount?: number;
  readinessScore?: number;
}

export interface NavItem {
  id: string;
  defaultLabel: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  roleScope: 'all' | 'entrepreneur' | 'admin';
  badge?: string | number;
  badgeColor?: string;
}

export interface NavCategory {
  id: string;
  emoji: string;
  name: string;
  items: NavItem[];
}

export const getNavItems = (lang: LanguageCode = 'en'): NavItem[] => {
  const t = getTranslation(lang);
  const clean = (text: string) => text.replace(/^\d+\.\s*/, '');

  return [
    {
      id: 'home',
      defaultLabel: lang === 'en' ? 'Overview / Dashboard' : (clean(t.tabHome || 'Overview')),
      shortLabel: lang === 'en' ? 'Overview' : (clean(t.tabHome || 'Overview')),
      icon: Home,
      roleScope: 'all'
    },
    {
      id: 'profile',
      defaultLabel: clean(t.tabProfile || 'Profile'),
      shortLabel: clean(t.tabProfile || 'Profile'),
      icon: User,
      roleScope: 'all'
    },
    {
      id: 'business-req',
      defaultLabel: clean(t.tabBusinessReq || 'Requirements'),
      shortLabel: clean(t.tabBusinessReq || 'Requirements'),
      icon: Compass,
      roleScope: 'all'
    },
    {
      id: 'financial-planner',
      defaultLabel: clean(t.tabFinancialPlanner || 'Financial Planner'),
      shortLabel: clean(t.tabFinancialPlanner || 'Financial Planner'),
      icon: Calculator,
      roleScope: 'all'
    },
    {
      id: 'matching',
      defaultLabel: clean(t.tabMatching || 'Scheme Matcher'),
      shortLabel: clean(t.tabMatching || 'Scheme Matcher'),
      icon: Sparkles,
      roleScope: 'all'
    },
    {
      id: 'eligibility',
      defaultLabel: clean(t.tabEligibility || 'Eligibility Checker'),
      shortLabel: clean(t.tabEligibility || 'Eligibility Checker'),
      icon: CheckCircle,
      roleScope: 'all'
    },
    {
      id: 'gap-analyzer',
      defaultLabel: clean(t.tabGapAnalyzer || 'Gap Analyzer'),
      shortLabel: clean(t.tabGapAnalyzer || 'Gap Analyzer'),
      icon: HelpCircle,
      roleScope: 'all'
    },
    {
      id: 'action-roadmap',
      defaultLabel: clean(t.tabActionRoadmap || 'Action Roadmap'),
      shortLabel: clean(t.tabActionRoadmap || 'Action Roadmap'),
      icon: Compass,
      roleScope: 'all'
    },
    {
      id: 'readiness-score',
      defaultLabel: clean(t.tabReadinessScore || 'Readiness Score'),
      shortLabel: clean(t.tabReadinessScore || 'Readiness Score'),
      icon: Award,
      roleScope: 'all'
    },
    {
      id: 'combination-optimizer',
      defaultLabel: clean(t.tabCombinationOptimizer || 'Stack Schemes'),
      shortLabel: clean(t.tabCombinationOptimizer || 'Stack Schemes'),
      icon: Layers,
      roleScope: 'all'
    },
    {
      id: 'support-centers',
      defaultLabel: clean(t.tabSupportCenters || 'Support Centers'),
      shortLabel: clean(t.tabSupportCenters || 'Support Centers'),
      icon: MapPin,
      roleScope: 'all'
    },
    {
      id: 'ai-assistant',
      defaultLabel: clean(t.tabAIAssistant || 'Voice AI Sahayak'),
      shortLabel: clean(t.tabAIAssistant || 'Voice AI Sahayak'),
      icon: Bot,
      roleScope: 'all'
    },
    {
      id: 'scam-detection',
      defaultLabel: clean(t.tabScamDetection || 'Scam Shield'),
      shortLabel: clean(t.tabScamDetection || 'Scam Shield'),
      icon: ShieldAlert,
      roleScope: 'all'
    },
    {
      id: 'admin-dashboard',
      defaultLabel: lang === 'en' ? 'Gov Analytics' : clean(t.tabAdminDashboard || 'Gov Analytics'),
      shortLabel: lang === 'en' ? 'Gov Analytics' : clean(t.tabAdminDashboard || 'Gov Analytics'),
      icon: BarChart3,
      roleScope: 'all'
    }
  ];
};

export const getNavCategories = (lang: LanguageCode = 'en'): NavCategory[] => {
  const allItems = getNavItems(lang);
  const findItem = (id: string) => allItems.find((i) => i.id === id);

  return [
    {
      id: 'overview',
      emoji: '🏠',
      name: 'Overview',
      items: [findItem('home'), findItem('profile')].filter(Boolean) as NavItem[]
    },
    {
      id: 'eligibility-journey',
      emoji: '🧭',
      name: 'Eligibility Journey',
      items: [
        findItem('business-req'),
        findItem('financial-planner'),
        findItem('matching'),
        findItem('eligibility'),
        findItem('gap-analyzer'),
        findItem('action-roadmap'),
        findItem('readiness-score')
      ].filter(Boolean) as NavItem[]
    },
    {
      id: 'schemes-support',
      emoji: '💰',
      name: 'Schemes & Support',
      items: [findItem('combination-optimizer'), findItem('support-centers')].filter(Boolean) as NavItem[]
    },
    {
      id: 'ai-safety',
      emoji: '🤖',
      name: 'AI & Safety',
      items: [findItem('ai-assistant'), findItem('scam-detection')].filter(Boolean) as NavItem[]
    },
    {
      id: 'government',
      emoji: '🏛️',
      name: 'Government',
      items: [findItem('admin-dashboard')].filter(Boolean) as NavItem[]
    }
  ];
};

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  currentLanguage,
  eligibleCount,
  gapCount,
  readinessScore
}) => {
  const { currentLanguage: ctxLang } = useLanguage();
  const activeLang: LanguageCode = currentLanguage || ctxLang || 'en';
  const categories = getNavCategories(activeLang);

  // Collapsed by default
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory((prev) => (prev === categoryId ? null : categoryId));
  };

  const currentCategory = categories.find((cat) => cat.id === expandedCategory);

  return (
    <nav
      id="workflow-navigation-bar"
      className="bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E2E0D8] sticky top-[95px] z-40 shadow-xs"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        {/* Row 1: Compact Horizontal Category Row with Down Arrows */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 overflow-x-auto py-2.5 scrollbar-thin scrollbar-thumb-[#D1CFCA]">
          {categories.map((cat) => {
            const isExpanded = expandedCategory === cat.id;
            const hasActiveTab = cat.items.some((item) => item.id === activeTab);

            return (
              <button
                key={cat.id}
                id={`nav-category-${cat.id}`}
                onClick={() => toggleCategory(cat.id)}
                aria-expanded={isExpanded}
                className={`group flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer border ${
                  isExpanded
                    ? 'bg-[#2D6A4F] text-white border-[#2D6A4F] shadow-xs'
                    : hasActiveTab
                    ? 'bg-[#E8F0E7] text-[#1E3A2B] border-[#2D6A4F]/50 font-bold shadow-2xs'
                    : 'bg-white/85 text-[#474D43] hover:text-[#1E241C] hover:bg-[#EFECE6] border-[#DDD9CE]'
                }`}
              >
                <span className="text-sm leading-none">{cat.emoji}</span>
                <span>{cat.name}</span>

                {/* Sub-badge counter for Eligibility Journey when collapsed */}
                {!isExpanded && cat.id === 'eligibility-journey' && eligibleCount !== undefined && eligibleCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#2D6A4F] text-white leading-none">
                    {eligibleCount}
                  </span>
                )}

                {/* Subtle active tab dot when collapsed */}
                {!isExpanded && hasActiveTab && cat.id !== 'eligibility-journey' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F] shrink-0" />
                )}

                {/* Small DOWN ARROW beside each category name */}
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    isExpanded
                      ? 'rotate-180 text-white'
                      : hasActiveTab
                      ? 'text-[#2D6A4F]'
                      : 'text-[#757A6F] group-hover:text-[#2D332A]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Row 2: Expanded Category Sub-Items directly BELOW the category row */}
        <AnimatePresence>
          {expandedCategory && currentCategory && (
            <motion.div
              key={expandedCategory}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="overflow-hidden border-t border-[#E8E6DE] bg-[#F3F2EB]/95"
            >
              <div className="flex items-center space-x-1.5 overflow-x-auto py-2 px-1 scrollbar-thin scrollbar-thumb-[#D1CFCA]">
                <span className="text-[11px] font-bold text-[#6D7467] uppercase tracking-wider pl-1 pr-2 border-r border-[#DDD9CE] shrink-0 flex items-center gap-1">
                  <span>{currentCategory.emoji}</span>
                  <span className="hidden sm:inline">{currentCategory.name}:</span>
                </span>

                {currentCategory.items
                  .filter((item) => item.roleScope === 'all' || item.roleScope === currentRole)
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    // Compute dynamic counts/badges
                    let badgeText: string | number | undefined = item.badge;
                    let badgeBg = item.badgeColor || 'bg-[#2D6A4F] text-white';

                    if (item.id === 'matching' && eligibleCount !== undefined && eligibleCount > 0) {
                      badgeText = `${eligibleCount}`;
                      badgeBg = 'bg-[#2D6A4F] text-white';
                    } else if (item.id === 'gap-analyzer' && gapCount !== undefined && gapCount > 0) {
                      badgeText = `${gapCount}`;
                      badgeBg = 'bg-[#B45309] text-white';
                    } else if (item.id === 'readiness-score' && readinessScore !== undefined) {
                      badgeText = `${readinessScore}%`;
                      badgeBg = readinessScore >= 70 ? 'bg-[#2D6A4F] text-white' : 'bg-[#D97706] text-white';
                    }

                    return (
                      <button
                        key={item.id}
                        id={`nav-tab-${item.id}`}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-[#2D6A4F] text-white shadow-xs font-bold'
                            : 'bg-white/80 text-[#474D43] hover:text-[#1E241C] hover:bg-[#EAE7DF] border border-[#DDD9CE]'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#6A7065]'}`} />
                        <span>{item.defaultLabel}</span>
                        {badgeText !== undefined && (
                          <span
                            className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                              isActive ? 'bg-white/20 text-white' : badgeBg
                            }`}
                          >
                            {badgeText}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};
