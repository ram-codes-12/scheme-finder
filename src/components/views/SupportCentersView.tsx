import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  Globe,
  Building,
  CheckCircle,
  Search,
  Filter,
  Users,
  Compass,
  Sparkles,
  ShieldCheck,
  Star,
  Award,
  ExternalLink,
  ChevronRight,
  Info,
  CheckCircle2,
  Calendar,
  Layers,
  FileCheck,
  Zap,
  PhoneCall,
  SlidersHorizontal,
  RefreshCw,
  LocateFixed,
  AlertCircle,
  X
} from 'lucide-react';
import {
  SupportCenter,
  SupportCenterType,
  EntrepreneurProfile,
  EvaluatedSupportCenter
} from '../../types';
import {
  COMPREHENSIVE_SUPPORT_CENTERS,
  DISTRICT_COORDINATES,
  findAndRankSupportChannels,
  calculateDistanceKm
} from '../../services/supportChannelService';
import { safeOpenExternalLink } from '../../utils/externalLinks';
import { JourneyHeader } from '../JourneyHeader';
import { JourneyFooter } from '../JourneyFooter';

interface SupportCentersViewProps {
  profile: EntrepreneurProfile;
  setActiveTab?: (tab: string) => void;
}

const CENTER_TYPE_FILTERS: { id: string; label: string; count?: number }[] = [
  { id: 'All', label: 'All Support Channels' },
  { id: 'DIC', label: 'District Industries Centres (DIC)' },
  { id: 'CSC', label: 'Common Service Centres (CSC)' },
  { id: 'BANK', label: 'Banks & Lead District Offices' },
  { id: 'MSME_CENTRE', label: 'MSME Development & Facilitation Offices' },
  { id: 'RSETI', label: 'Entrepreneurship & RSETI Centres' },
  { id: 'SCHEME_OFFICE', label: 'Scheme Authorized Desks (KVIC / PMFME)' }
];

const AVAILABLE_SCHEMES_FILTER = [
  { id: 'PMEGP', label: 'PMEGP (KVIC Subsidy)' },
  { id: 'PM_VISHWAKARMA', label: 'PM Vishwakarma (Artisans)' },
  { id: 'MUDRA', label: 'MUDRA Loan (Shishu/Kishore/Tarun)' },
  { id: 'STANDUP_INDIA', label: 'Stand-Up India (SC/ST & Women)' },
  { id: 'PMFME', label: 'PMFME (Food Processing)' },
  { id: 'CGTMSE', label: 'CGTMSE (Collateral-Free Guarantee)' },
  { id: 'UDYAM', label: 'Udyam Registration' },
  { id: 'TREAD', label: 'TREAD (Women SHGs)' }
];

const AVAILABLE_SERVICES_FILTER = [
  { id: 'DPR Preparation', label: 'Free DPR Preparation & Financial Modeling' },
  { id: 'Biometric', label: 'Aadhaar Biometric e-KYC Verification' },
  { id: 'Loan Sanction', label: 'Bank Loan Sanction & Appraisal' },
  { id: 'Application Upload', label: 'Portal Form Scanning & Upload' },
  { id: 'EDP Training', label: 'Free EDP Training Certification' },
  { id: 'Grievance', label: 'Bank Rejection & Grievance Resolution' }
];

const PRESET_DISTRICTS = [
  { name: 'Patna', state: 'Bihar', pincode: '800001', lat: 25.5941, lng: 85.1376 },
  { name: 'Varanasi', state: 'Uttar Pradesh', pincode: '221002', lat: 25.3176, lng: 82.9739 },
  { name: 'Jaipur', state: 'Rajasthan', pincode: '302005', lat: 26.9124, lng: 75.7873 },
  { name: 'Pune', state: 'Maharashtra', pincode: '411005', lat: 18.5204, lng: 73.8567 },
  { name: 'Mumbai', state: 'Maharashtra', pincode: '400001', lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi', state: 'Delhi', pincode: '110001', lat: 28.6139, lng: 77.2090 },
  { name: 'Bangalore', state: 'Karnataka', pincode: '560001', lat: 12.9716, lng: 77.5946 },
  { name: 'Ranchi', state: 'Jharkhand', pincode: '834001', lat: 23.3441, lng: 85.3096 },
  { name: 'Lucknow', state: 'Uttar Pradesh', pincode: '226001', lat: 26.8467, lng: 80.9462 }
];

export const SupportCentersView: React.FC<SupportCentersViewProps> = ({
  profile,
  setActiveTab
}) => {
  // Location States
  const [userLocationSource, setUserLocationSource] = useState<'profile' | 'gps' | 'manual'>('profile');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  
  // Active Coordinate & District States
  const [currentLat, setCurrentLat] = useState<number>(25.5941); // Default Patna
  const [currentLng, setCurrentLng] = useState<number>(85.1376);
  const [activeDistrict, setActiveDistrict] = useState<string>(profile.district || 'Patna');
  const [activeState, setActiveState] = useState<string>(profile.state || 'Bihar');
  const [pincodeInput, setPincodeInput] = useState<string>(profile.pincode || '800001');

  // Filter & Matching Criteria States
  const [selectedCenterType, setSelectedCenterType] = useState<string>('All');
  const [selectedSchemes, setSelectedSchemes] = useState<string[]>(['PMEGP', 'MUDRA', 'PM_VISHWAKARMA']);
  const [selectedServices, setSelectedServices] = useState<string[]>(['DPR Preparation', 'Application Upload', 'Biometric']);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  // Selected Detail Modal / Drawer
  const [selectedCenterDetail, setSelectedCenterDetail] = useState<EvaluatedSupportCenter | null>(null);

  // Open Full Details modal with history state for mobile/browser Back button interception
  const handleOpenDetails = (channel: EvaluatedSupportCenter) => {
    setSelectedCenterDetail(channel);
    // Push history state to intercept phone/browser back button without exiting the page
    window.history.pushState({ modal: 'support-center-details' }, '');
  };

  // Close Full Details modal safely
  const handleCloseDetails = () => {
    if (window.history.state?.modal === 'support-center-details') {
      window.history.back();
    } else {
      setSelectedCenterDetail(null);
    }
  };

  // Listen for browser/phone popstate (Back button) and Escape key when modal is open
  useEffect(() => {
    if (!selectedCenterDetail) return;

    const handlePopState = () => {
      // When user presses browser/phone Back, close the modal without exiting the page
      setSelectedCenterDetail(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseDetails();
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCenterDetail]);

  // Initialize coordinates based on profile on first mount
  useEffect(() => {
    if (profile.district) {
      const distKey = profile.district.toLowerCase().trim();
      if (DISTRICT_COORDINATES[distKey]) {
        setCurrentLat(DISTRICT_COORDINATES[distKey].lat);
        setCurrentLng(DISTRICT_COORDINATES[distKey].lng);
        setActiveDistrict(profile.district);
        setActiveState(DISTRICT_COORDINATES[distKey].state);
      }
    }
  }, [profile.district]);

  // Handle GPS Geolocation with Browser Permission
  const handleRequestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLat(latitude);
        setCurrentLng(longitude);
        setUserLocationSource('gps');
        setGpsLoading(false);

        // Find nearest known district for display
        let nearestDist = 'Patna';
        let nearestState = 'Bihar';
        let minD = Infinity;

        PRESET_DISTRICTS.forEach((d) => {
          const dist = calculateDistanceKm(latitude, longitude, d.lat, d.lng);
          if (dist < minD) {
            minD = dist;
            nearestDist = d.name;
            nearestState = d.state;
          }
        });

        setActiveDistrict(nearestDist);
        setActiveState(nearestState);
      },
      (error) => {
        setGpsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Location permission was denied. You can select your district or enter your pincode below.');
        } else {
          setGpsError('Unable to retrieve your location. Please select your district manually.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Handle Manual District Selection
  const handleSelectDistrict = (districtName: string) => {
    const found = PRESET_DISTRICTS.find((d) => d.name.toLowerCase() === districtName.toLowerCase());
    if (found) {
      setCurrentLat(found.lat);
      setCurrentLng(found.lng);
      setActiveDistrict(found.name);
      setActiveState(found.state);
      setPincodeInput(found.pincode);
      setUserLocationSource('manual');
      setGpsError(null);
    }
  };

  // Toggle Schemes Selection
  const handleToggleScheme = (schemeId: string) => {
    setSelectedSchemes((prev) =>
      prev.includes(schemeId) ? prev.filter((s) => s !== schemeId) : [...prev, schemeId]
    );
  };

  // Toggle Services Selection
  const handleToggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((s) => s !== serviceId) : [...prev, serviceId]
    );
  };

  // Calculate & Rank Evaluated Centers
  const evaluatedChannels: EvaluatedSupportCenter[] = useMemo(() => {
    return findAndRankSupportChannels(
      {
        userLat: currentLat,
        userLng: currentLng,
        userDistrict: activeDistrict,
        userState: activeState,
        targetedSchemes: selectedSchemes.length > 0 ? selectedSchemes : undefined,
        requiredServices: selectedServices.length > 0 ? selectedServices : undefined,
        filterCenterType: selectedCenterType
      },
      COMPREHENSIVE_SUPPORT_CENTERS
    );
  }, [
    currentLat,
    currentLng,
    activeDistrict,
    activeState,
    selectedSchemes,
    selectedServices,
    selectedCenterType
  ]);

  // Filtered by Search Query
  const filteredChannels = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return evaluatedChannels;
    return evaluatedChannels.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.servicesAvailable.some((s) => s.toLowerCase().includes(q)) ||
        c.supportedSchemes.some((s) => s.toLowerCase().includes(q))
    );
  }, [evaluatedChannels, searchQuery]);

  // Top 3 Recommended Channels
  const top3Recommended = useMemo(() => {
    return evaluatedChannels.slice(0, 3);
  }, [evaluatedChannels]);

  // Helper for Google Maps Directions URL
  const getDirectionsUrl = (lat: number, lng: number) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  };

  return (
    <div className="space-y-7 pb-16">
      {/* 11-Step Connected Journey Header */}
      {setActiveTab && (
        <JourneyHeader
          currentTab="support-centers"
          setActiveTab={setActiveTab}
          profile={profile}
        />
      )}

      {/* ========================================================================= */}
      {/* 1. HEADER & INTERACTIVE LOCATION CONTROLS BAR */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E0DED7] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30 shadow-2xs">
              <Compass className="w-6 h-6 text-[#4F6D44]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[#2D332A] font-serif">
                  Smart Nearest Support Channel
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-[#FAF6EC] text-[#D48C45] border border-[#D48C45]/30">
                  Multi-Factor Suitability AI
                </span>
              </div>
              <p className="text-xs text-[#5C5952] mt-0.5">
                Intelligent routing to authorized DICs, CSCs, Banks, MSME-DFOs & RSETI centres based on scheme authority, service match, and proximity.
              </p>
            </div>
          </div>

          {/* GPS Live Locator Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="btn-gps-detect"
              onClick={handleRequestGpsLocation}
              disabled={gpsLoading}
              className="flex items-center gap-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              {gpsLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" />
              )}
              <span>{gpsLoading ? 'Detecting GPS Coordinates...' : 'Use My GPS Location'}</span>
            </button>
          </div>
        </div>

        {/* Location Status & Manual Controls Strip */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center text-xs">
          {/* Current Active Location Pill */}
          <div className="md:col-span-4 p-3 bg-[#FAF9F6] rounded-xl border border-[#E0DED7] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#D48C45] shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-[#96938A] block">
                  Search Origin Location:
                </span>
                <strong className="text-xs text-[#2D332A]">
                  {activeDistrict}, {activeState} ({pincodeInput})
                </strong>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44]">
              {userLocationSource === 'gps' ? 'Live GPS' : 'Centroid'}
            </span>
          </div>

          {/* Quick District Switcher Dropdown */}
          <div className="md:col-span-5 flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#5C5952] shrink-0">Switch District:</span>
            <select
              id="select-district"
              value={activeDistrict}
              onChange={(e) => handleSelectDistrict(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-white border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] font-medium"
            >
              {PRESET_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}, {d.state} ({d.pincode})
                </option>
              ))}
            </select>
          </div>

          {/* Manual Pincode Input */}
          <div className="md:col-span-3 flex items-center gap-2">
            <input
              id="input-manual-pincode"
              type="text"
              value={pincodeInput}
              onChange={(e) => setPincodeInput(e.target.value)}
              placeholder="Pincode..."
              maxLength={6}
              className="w-full py-2 px-3 text-xs bg-white border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A] font-mono"
            />
            <button
              onClick={() => {
                const match = PRESET_DISTRICTS.find((d) => d.pincode === pincodeInput.trim());
                if (match) handleSelectDistrict(match.name);
              }}
              className="px-3 py-2 text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] hover:bg-[#D4DEC9] rounded-lg transition-colors cursor-pointer shrink-0"
            >
              Apply
            </button>
          </div>
        </div>

        {gpsError && (
          <div className="p-3 rounded-lg bg-[#FAF6EC] border border-[#D48C45]/40 text-[#D48C45] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. SUITABILITY CRITERIA & PERSONALIZED ASSISTANCE NEEDS STRIP */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#D48C45]" />
            <h2 className="text-xs font-bold text-[#2D332A] uppercase tracking-wider font-serif">
              Suitability Match Criteria (Multi-Factor Scoring Engine)
            </h2>
          </div>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-xs font-semibold text-[#4F6D44] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{showAdvancedFilters ? 'Hide Criteria Selector' : 'Customize Schemes & Service Needs'}</span>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showAdvancedFilters ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Selected Criteria Summary Bar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#5C5952] text-[11px] font-semibold">Active Criteria:</span>
          {selectedSchemes.map((s) => (
            <span
              key={s}
              className="px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] text-[10px] font-bold border border-[#4F6D44]/30"
            >
              Scheme: {s}
            </span>
          ))}
          {selectedServices.map((srv) => (
            <span
              key={srv}
              className="px-2 py-0.5 rounded bg-[#FAF9F6] text-[#2D332A] text-[10px] font-medium border border-[#E0DED7]"
            >
              Need: {srv}
            </span>
          ))}
        </div>

        {/* Expandable Criteria Customizer */}
        {showAdvancedFilters && (
          <div className="p-4 bg-[#FAF9F6] rounded-xl border border-[#E0DED7] space-y-4 text-xs animate-in fade-in duration-150">
            {/* Target Schemes */}
            <div className="space-y-2">
              <label className="font-bold text-[#2D332A] block text-[11px]">
                1. Target Schemes You Are Applying For / Enquiring About:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_SCHEMES_FILTER.map((scheme) => {
                  const isChecked = selectedSchemes.includes(scheme.id);
                  return (
                    <button
                      key={scheme.id}
                      onClick={() => handleToggleScheme(scheme.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-[#2D332A] text-white border-[#2D332A]'
                          : 'bg-white text-[#5C5952] border-[#D1CFCA] hover:border-[#4F6D44]'
                      }`}
                    >
                      {scheme.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assistance Services */}
            <div className="space-y-2">
              <label className="font-bold text-[#2D332A] block text-[11px]">
                2. Exact Assistance Services You Require:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_SERVICES_FILTER.map((service) => {
                  const isChecked = selectedServices.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      onClick={() => handleToggleService(service.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-[#4F6D44] text-white border-[#4F6D44]'
                          : 'bg-white text-[#5C5952] border-[#D1CFCA] hover:border-[#4F6D44]'
                      }`}
                    >
                      {service.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#5C5952] pt-2 border-t border-[#E0DED7]">
              <span>
                <strong>Suitability Weights:</strong> Scheme Support (30%), Required Service (25%), Document Help (20%), Proximity (15%), Operational Status (10%).
              </span>
              <button
                onClick={() => {
                  setSelectedSchemes(['PMEGP', 'MUDRA', 'PM_VISHWAKARMA']);
                  setSelectedServices(['DPR Preparation', 'Application Upload', 'Biometric']);
                }}
                className="text-[#4F6D44] font-bold hover:underline cursor-pointer"
              >
                Reset Default Weights
              </button>
            </div>
          </div>
        )}

        {/* Channel Type Horizontal Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-[#E0DED7]">
          {CENTER_TYPE_FILTERS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCenterType(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCenterType === tab.id
                  ? 'bg-[#2D332A] text-white shadow-2xs'
                  : 'bg-[#FAF9F6] text-[#5C5952] hover:text-[#2D332A] border border-[#E0DED7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. HERO SECTION: TOP 3 RECOMMENDED SUPPORT CHANNELS */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D48C45]" />
            <h2 className="text-lg font-bold text-[#2D332A] font-serif">
              Top 3 Recommended Support Channels
            </h2>
            <span className="text-xs text-[#5C5952]">
              (Ranked by Multi-Factor Suitability Algorithm)
            </span>
          </div>

          <span className="text-[11px] font-mono text-[#5C5952] bg-white px-2.5 py-1 rounded-md border border-[#E0DED7]">
            Showing 3 of {evaluatedChannels.length} Evaluated Centres
          </span>
        </div>

        {/* Top 3 Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {top3Recommended.map((channel, rankIdx) => {
            const isRankOne = rankIdx === 0;
            const isRankTwo = rankIdx === 1;

            return (
              <div
                key={channel.id}
                className={`rounded-xl border p-5 shadow-xs flex flex-col justify-between transition-all duration-200 relative ${
                  isRankOne
                    ? 'bg-white border-[#4F6D44] ring-2 ring-[#4F6D44]/30'
                    : isRankTwo
                    ? 'bg-white border-[#D48C45]/60'
                    : 'bg-white border-[#E0DED7]'
                }`}
              >
                {/* Rank Banner Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md flex items-center gap-1.5 ${
                      isRankOne
                        ? 'bg-[#E0E7D8] text-[#4F6D44] border border-[#4F6D44]/30'
                        : isRankTwo
                        ? 'bg-[#F8EFE6] text-[#D48C45] border border-[#D48C45]/30'
                        : 'bg-[#F0EEE6] text-[#2D332A] border border-[#D1CFCA]'
                    }`}
                  >
                    {isRankOne ? (
                      <>
                        <Star className="w-3 h-3 fill-[#4F6D44]" />
                        <span>#1 Top Recommendation</span>
                      </>
                    ) : isRankTwo ? (
                      <>
                        <Zap className="w-3 h-3 text-[#D48C45]" />
                        <span>#2 Specialized Match</span>
                      </>
                    ) : (
                      <>
                        <Building className="w-3 h-3 text-[#5C5952]" />
                        <span>#3 Institutional Channel</span>
                      </>
                    )}
                  </span>

                  {/* Suitability Score Badge */}
                  <div className="text-right">
                    <div className="text-base font-extrabold font-mono text-[#2D332A] flex items-center gap-1 justify-end">
                      <span>{channel.suitability.overallScore}</span>
                      <span className="text-[10px] font-normal text-[#5C5952]">/100</span>
                    </div>
                    <span className="text-[9px] font-semibold text-[#4F6D44] uppercase tracking-wider">
                      Suitability Match
                    </span>
                  </div>
                </div>

                {/* Main Body */}
                <div className="space-y-3">
                  {/* Name & Type */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#5C5952] border border-[#E0DED7] font-mono">
                        {channel.categoryLabel || channel.type}
                      </span>
                      {channel.isNodalAuthority && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] flex items-center gap-1">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>Official Nodal Agency</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#2D332A] font-serif leading-snug">
                      {channel.name}
                    </h3>
                  </div>

                  {/* Distance & Drive Time */}
                  <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E0DED7] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-[#2D332A]">
                      <Navigation className="w-3.5 h-3.5 text-[#D48C45]" />
                      <strong>{channel.suitability.distanceKm} km away</strong>
                    </div>
                    <span className="text-[11px] text-[#5C5952]">
                      ~{channel.suitability.drivingTimeEstimateMinutes} mins drive
                    </span>
                  </div>

                  {/* Why Recommended Explanation Box */}
                  <div className="p-3 rounded-lg bg-[#FAF6EC] border border-[#D48C45]/30 space-y-2 text-xs">
                    <div className="flex flex-wrap gap-1">
                      {channel.suitability.whyRecommendedBadges.map((badge, bIdx) => (
                        <span
                          key={bIdx}
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white text-[#D48C45] border border-[#D48C45]/30"
                        >
                          ✓ {badge}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#2D332A] leading-relaxed">
                      {channel.suitability.whyRecommendedSummary}
                    </p>
                  </div>

                  {/* Services Available Highlights */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5952] block">
                      Services Available:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {channel.servicesAvailable.slice(0, 3).map((srv, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-[10px] px-2 py-0.5 rounded bg-[#FAF9F6] text-[#2D332A] border border-[#E0DED7]"
                        >
                          {srv}
                        </span>
                      ))}
                      {channel.servicesAvailable.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#5C5952] border border-[#E0DED7]">
                          +{channel.servicesAvailable.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Address */}
                  <div className="text-xs text-[#5C5952] flex items-start gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#96938A] shrink-0 mt-0.5" />
                    <span className="line-clamp-2">
                      {channel.address}, Pincode: {channel.pincode}
                    </span>
                  </div>
                </div>

                {/* Footer & Direct Action Buttons */}
                <div className="pt-4 mt-4 border-t border-[#E0DED7] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#5C5952] mb-1">
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3 text-[#4F6D44]" />
                      <span>{channel.contactInformation.phone}</span>
                    </span>
                    <span className="text-[10px] text-[#96938A]">
                      Verified: {channel.lastVerifiedDate}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      id={`btn-directions-top-${channel.id}`}
                      href={getDirectionsUrl(channel.latitude, channel.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => safeOpenExternalLink(getDirectionsUrl(channel.latitude, channel.longitude), channel.name, e)}
                      className="py-2 px-3 bg-[#D48C45] hover:bg-[#B87532] text-white text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                      title="Get Directions in Google Maps"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                    </a>

                    <button
                      id={`btn-full-details-top-${channel.id}`}
                      onClick={() => handleOpenDetails(channel)}
                      className="py-2 px-3 bg-[#2D332A] hover:bg-[#3E4639] text-white text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 text-[#E0E7D8]" />
                      <span>Full Details</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Assistance Suggestion & Service Availability Official Note */}
        <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E0DED7] text-xs text-[#5C5952] leading-relaxed flex items-start gap-3">
          <Info className="w-4 h-4 text-[#D48C45] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#2D332A] block mb-0.5 font-serif">
              Assistance Suggestion Notice & Operating Hours Advisory
            </strong>
            <span>
              All channel recommendations above are algorithmic assistance suggestions. While contact numbers, schemes, and nodal jurisdictions are verified periodically (all listed centres audit verified as of August 2026), users are advised to call the nodal desk before travel to confirm token timings and officer availability.
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. ALL SEARCHABLE CHANNELS DIRECTORY */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-xl border border-[#E0DED7] p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#2D332A] font-serif">
              All Verified Support Channels Directory ({filteredChannels.length})
            </h2>
            <p className="text-xs text-[#5C5952]">
              Complete directory of physical support channels with full contact and operating schedules.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#96938A]" />
            <input
              id="input-search-channels"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, scheme, service, or address..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-[#D1CFCA] rounded-lg focus:ring-2 focus:ring-[#4F6D44] focus:outline-none text-[#2D332A]"
            />
          </div>
        </div>

        {/* List of Channels */}
        <div className="space-y-3">
          {filteredChannels.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5C5952] bg-[#FAF9F6] rounded-xl border border-[#E0DED7]">
              No support channels matched your search term "{searchQuery}".
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 block mx-auto text-[#4F6D44] font-bold cursor-pointer"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            filteredChannels.map((channel, index) => (
              <div
                key={channel.id}
                className="p-4 rounded-xl border border-[#E0DED7] hover:border-[#4F6D44] bg-white hover:bg-[#FAF9F6] transition-all flex flex-wrap md:flex-nowrap items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF9F6] text-[#5C5952] border border-[#E0DED7] font-mono">
                      {channel.categoryLabel || channel.type}
                    </span>
                    <span className="text-xs font-bold text-[#4F6D44] bg-[#E0E7D8] px-2 py-0.5 rounded-full border border-[#4F6D44]/30">
                      {channel.suitability.distanceKm} km away
                    </span>
                    <span className="text-xs font-bold font-mono text-[#2D332A] px-2 py-0.5 rounded bg-[#FAF6EC] border border-[#D48C45]/30">
                      Suitability: {channel.suitability.overallScore}/100
                    </span>
                    <span className="text-[10px] text-[#96938A]">
                      Verified: {channel.lastVerifiedDate}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#2D332A] font-serif">
                    {channel.name}
                  </h3>

                  <p className="text-xs text-[#5C5952] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#96938A] shrink-0" />
                    <span>{channel.address}, Pincode: {channel.pincode}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {channel.servicesAvailable.map((srv, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[10px] font-medium bg-[#F0EEE6] text-[#2D332A] px-2 py-0.5 rounded"
                      >
                        ✓ {srv}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch gap-2 shrink-0 w-full md:w-44 pt-2 md:pt-0">
                  <a
                    id={`btn-directions-list-${channel.id}`}
                    href={getDirectionsUrl(channel.latitude, channel.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => safeOpenExternalLink(getDirectionsUrl(channel.latitude, channel.longitude), channel.name, e)}
                    className="py-2 px-3 bg-[#D48C45] hover:bg-[#B87532] text-white text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                    title="Get Directions in Google Maps"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>
                  <a
                    href={`tel:${channel.contactInformation.phone}`}
                    className="py-2 px-3 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Office</span>
                  </a>
                  <button
                    id={`btn-view-profile-${channel.id}`}
                    onClick={() => handleOpenDetails(channel)}
                    className="py-2 px-3 bg-[#FAF9F6] hover:bg-[#E0DED7] text-[#2D332A] text-xs font-bold rounded-lg text-center border border-[#E0DED7] transition-colors cursor-pointer"
                  >
                    <span>View Profile</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. MODAL: DETAILED SUPPORT CENTER PROFILE */}
      {/* ========================================================================= */}
      {selectedCenterDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-support-centre-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseDetails();
            }
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E0DED7] max-w-2xl w-full p-6 shadow-xl space-y-5 my-8 relative">
            <div className="flex items-start justify-between gap-3 border-b border-[#E0DED7] pb-4">
              <div className="pr-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E0E7D8] text-[#4F6D44] font-mono">
                    {selectedCenterDetail.categoryLabel || selectedCenterDetail.type}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#D48C45]">
                    Suitability Score: {selectedCenterDetail.suitability.overallScore}/100
                  </span>
                </div>
                <h2 id="modal-support-centre-title" className="text-lg font-bold text-[#2D332A] font-serif">
                  {selectedCenterDetail.name}
                </h2>
                <p className="text-xs text-[#5C5952]">
                  {selectedCenterDetail.district}, {selectedCenterDetail.state}
                </p>
              </div>

              {/* Prominent, accessible Close (X) button at top right */}
              <button
                id="btn-close-center-details"
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close Support Centre Details"
                title="Close"
                className="w-10 h-10 min-w-[44px] min-h-[44px] -mr-1 -mt-1 rounded-xl bg-[#FAF9F6] hover:bg-[#E0DED7] active:bg-[#D4DEC9] text-[#5C5952] hover:text-[#2D332A] border border-[#E0DED7] flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#4F6D44] active:scale-95"
              >
                <X className="w-5 h-5 text-[#2D332A]" />
              </button>
            </div>

            {/* Suitability Breakdown Box */}
            <div className="p-4 bg-[#FAF9F6] rounded-xl border border-[#E0DED7] space-y-2 text-xs">
              <strong className="text-[#2D332A] block font-serif">
                Why this channel matches your requirements:
              </strong>
              <p className="text-[#5C5952] leading-relaxed">
                {selectedCenterDetail.suitability.whyRecommendedSummary}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[#E0DED7] text-[11px]">
                <div>
                  <span className="text-[#96938A] block">Scheme Authority:</span>
                  <strong className="text-[#2D332A]">{selectedCenterDetail.suitability.schemeSupportScore}/30 pts</strong>
                </div>
                <div>
                  <span className="text-[#96938A] block">Service Match:</span>
                  <strong className="text-[#2D332A]">{selectedCenterDetail.suitability.requiredServiceScore}/25 pts</strong>
                </div>
                <div>
                  <span className="text-[#96938A] block">Document Support:</span>
                  <strong className="text-[#2D332A]">{selectedCenterDetail.suitability.documentAssistanceScore}/20 pts</strong>
                </div>
                <div>
                  <span className="text-[#96938A] block">Distance Proximity:</span>
                  <strong className="text-[#2D332A]">{selectedCenterDetail.suitability.distanceKm} km ({selectedCenterDetail.suitability.distanceScore}/15 pts)</strong>
                </div>
                <div>
                  <span className="text-[#96938A] block">Operating Status:</span>
                  <strong className="text-[#2D332A]">{selectedCenterDetail.suitability.availabilityScore}/10 pts</strong>
                </div>
                <div>
                  <span className="text-[#96938A] block">Drive Time:</span>
                  <strong className="text-[#2D332A]">~{selectedCenterDetail.suitability.drivingTimeEstimateMinutes} mins</strong>
                </div>
              </div>
            </div>

            {/* Detailed Contact & Officer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1">
                <span className="text-[#96938A] text-[10px] uppercase font-bold block">Officer in Charge:</span>
                <strong className="text-[#2D332A] block">
                  {selectedCenterDetail.contactInformation.officerInCharge || 'Helpdesk Officer'}
                </strong>
                <span className="text-[#5C5952] text-[11px] block">Direct Public Facilitation Lead</span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1">
                <span className="text-[#96938A] text-[10px] uppercase font-bold block">Operating Hours:</span>
                <strong className="text-[#2D332A] block">
                  {selectedCenterDetail.contactInformation.operatingHours || 'Mon - Fri: 9:30 AM - 5:30 PM'}
                </strong>
                <span className="text-[#5C5952] text-[11px] block">Public Counter Timings</span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1">
                <span className="text-[#96938A] text-[10px] uppercase font-bold block">Direct Helpline / Phone:</span>
                <a
                  href={`tel:${selectedCenterDetail.contactInformation.phone}`}
                  className="text-[#4F6D44] font-mono font-bold block hover:underline"
                >
                  {selectedCenterDetail.contactInformation.phone}
                </a>
                {selectedCenterDetail.contactInformation.helpline && (
                  <span className="text-[11px] text-[#5C5952] block font-mono">
                    Toll-Free: {selectedCenterDetail.contactInformation.helpline}
                  </span>
                )}
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#E0DED7] space-y-1">
                <span className="text-[#96938A] text-[10px] uppercase font-bold block">Official Email:</span>
                <span className="text-[#2D332A] font-mono text-[11px] block break-all">
                  {selectedCenterDetail.contactInformation.email}
                </span>
                <span className="text-[10px] text-[#96938A]">Audit Verified: {selectedCenterDetail.lastVerifiedDate}</span>
              </div>
            </div>

            {/* Services Available List */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#2D332A] block font-serif">
                Services Available at this Desk:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {selectedCenterDetail.servicesAvailable.map((srv, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-2 rounded bg-[#FAF9F6] border border-[#E0DED7] text-xs text-[#2D332A] flex items-center gap-2"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#4F6D44] shrink-0" />
                    <span>{srv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E0DED7]">
              <span className="text-[11px] text-[#5C5952]">
                Location Coordinates: {selectedCenterDetail.latitude.toFixed(4)}, {selectedCenterDetail.longitude.toFixed(4)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  id="btn-footer-close-modal"
                  type="button"
                  onClick={handleCloseDetails}
                  className="px-4 py-2 bg-[#FAF9F6] hover:bg-[#E0DED7] text-[#2D332A] border border-[#E0DED7] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
                <a
                  href={`tel:${selectedCenterDetail.contactInformation.phone}`}
                  className="px-4 py-2 bg-[#4F6D44] hover:bg-[#3E5635] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Desk</span>
                </a>
                <a
                  id="btn-directions-modal"
                  href={getDirectionsUrl(selectedCenterDetail.latitude, selectedCenterDetail.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => safeOpenExternalLink(getDirectionsUrl(selectedCenterDetail.latitude, selectedCenterDetail.longitude), selectedCenterDetail.name, e)}
                  className="px-4 py-2 bg-[#D48C45] hover:bg-[#B87532] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Open directions in Google Maps"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 11-Step Connected Journey Navigation Footer */}
      {setActiveTab && (
        <JourneyFooter
          currentTab="support-centers"
          setActiveTab={setActiveTab}
          nextStepOverride="ai-assistant"
          prevStepOverride="combination-optimizer"
        />
      )}
    </div>
  );
};
