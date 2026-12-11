export type UserRole = 'entrepreneur' | 'government_admin';

export interface SavedApplication {
  id: string;
  schemeCode: string;
  schemeName: string;
  businessName: string;
  projectCost: number;
  requestedSubsidy: number;
  stage: 'draft' | 'profile_complete' | 'dpr_ready' | 'applied_jansamarth' | 'bank_sanctioned';
  status: string;
  readinessScore: number;
  completedSteps: number;
  totalSteps: number;
  lastSavedDate: string;
  notes?: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: UserRole;
  state: string;
  district: string;
  officerDesignation?: string;
  employeeCode?: string;
  department?: string;
  profileId?: string;
  profile?: EntrepreneurProfile;
  createdAt: string;
  lastLoginAt?: string;
  savedApplications?: SavedApplication[];
  applicationProgress?: {
    currentStage: 'draft' | 'profile_complete' | 'dpr_ready' | 'applied_jansamarth' | 'bank_sanctioned';
    stageLabel: string;
    completedSteps: number;
    totalSteps: number;
    lastSavedDate: string;
  };
}

export interface RegisteredEntrepreneurSummary {
  id: string;
  fullName: string;
  maskedEmail: string;
  maskedMobile: string;
  state: string;
  district: string;
  category: SocialCategory;
  sector: BusinessSector;
  businessName: string;
  projectCost: number;
  readinessScore: number;
  eligibleSchemesCount: number;
  applicationStage: 'draft' | 'profile_complete' | 'dpr_ready' | 'applied_jansamarth' | 'bank_sanctioned';
  registrationDate: string;
  lastActive: string;
}

export interface SchemeManagementItem {
  id: string;
  code: string;
  name: string;
  ministry: string;
  isActive: boolean;
  budgetAllocatedCrores: number;
  subsidyRateMax: number;
  priorityLevel: 'High' | 'Normal' | 'Special Focus';
  applicationPortal: string;
  lastUpdated: string;
  notes?: string;
}

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'bn' | 'gu' | 'kn';

export type SocialCategory = 
  | 'General'
  | 'OBC'
  | 'SC'
  | 'ST'
  | 'Minority'
  | 'Women'
  | 'Differently-Abled (PwD)'
  | 'Ex-Serviceman'
  | 'Artisan/Traditional Craftsman'
  | 'Transgender';

export type BusinessSector = 
  | 'Manufacturing'
  | 'Service'
  | 'Trading / Retail'
  | 'Agro & Food Processing'
  | 'Artisan & Handicrafts'
  | 'Textiles & Handloom'
  | 'Technology & Innovations'
  | 'Renewable Energy & Green';

export type EnterpriseStage = 
  | 'idea'
  | 'new_business'
  | 'growth_scaling'
  | 'existing_business'
  | 'distressed_revival';

export type BusinessType =
  | 'Proprietorship'
  | 'Partnership'
  | 'Private Limited'
  | 'LLP'
  | 'One Person Company (OPC)'
  | 'Self Help Group (SHG) / Co-operative'
  | 'Trust / Society / NGO'
  | 'Unregistered / Individual';

export type FundingPurpose =
  | 'Plant & Machinery / Equipment Purchase'
  | 'Working Capital & Raw Materials'
  | 'Factory Shed & Infrastructure'
  | 'Technology Upgradation & Digitization'
  | 'Marketing & Business Expansion'
  | 'Composite (Term Loan + Working Capital)'
  | 'Solar / Green Energy Setup';

export type QualificationLevel = 
  | 'below_8th'
  | '8th_pass'
  | '10th_pass'
  | '12th_pass'
  | 'diploma_iti'
  | 'graduate'
  | 'post_graduate';

export interface DocumentChecklist {
  aadhaarCard: boolean;
  panCard: boolean;
  bankAccountActive: boolean;
  bankStatement6Months: boolean;
  incomeCertificate: boolean;
  udyamRegistration: boolean;
  casteCertificate: boolean;
  projectReportDPR: boolean;
  landOrRentAgreement: boolean;
  electricityBill: boolean;
  disabilityCertificate: boolean;
  gstRegistration: boolean;
  itReturns2Years: boolean;
  skillTrainingCertificate: boolean;
}

export interface EntrepreneurProfile {
  id: string;
  // Personal Information
  fullName: string;
  age: number;
  gender: 'female' | 'male' | 'transgender' | 'other';
  socialCategory: SocialCategory;
  state: string;
  district: string;
  pincode: string;
  qualification: QualificationLevel;
  annualIncome: number; // in INR (household / applicant annual income)
  phone?: string;
  email?: string;
  isSpecialCategory: boolean; // Women, SC/ST, PwD, NER, Hill areas
  isRuralArea: boolean; // Rural vs Urban (affects PMEGP subsidy: 25% vs 35%)
  isAspirationalDistrict: boolean;
  
  // Business Information
  businessName: string;
  sector: BusinessSector;
  subSector?: string;
  businessType: BusinessType;
  stage: EnterpriseStage;
  employeesCount: number;
  annualTurnover: number; // in INR
  
  // Financial Information
  estimatedProjectCost: number; // Total estimated business cost in INR
  ownContributionAvailable: number; // Own investment in INR
  requestedLoanAmount: number; // Funding required in INR
  fundingPurpose: FundingPurpose;
  collateralAvailable: boolean;
  collateralValue: number; // in INR
  creditScore: number; // 300 to 900
  existingDebt: number; // in INR

  // Document Information
  documents: DocumentChecklist;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
}

export interface RuleCriterion {
  id: string;
  field: string;
  operator: 'gte' | 'lte' | 'eq' | 'in' | 'boolean_eq' | 'custom';
  value: any;
  label: string;
  description: string;
  remediationGuide: string;
  remediationDaysEstimate: number;
  remediationCostEstimateINR: number;
}

export interface SchemeMilestone {
  stepNumber: number;
  step?: number;
  title: string;
  description: string;
  authorityName: string;
  nodalOffice?: string;
  expectedDurationDays: number;
  estimatedDays?: string | number;
  mandatoryDocs: string[];
  checklist?: string[];
}

export type GovernmentLevel = 'Central' | 'State' | 'UT';

export type EligibilityStatus = 'Eligible' | 'Partially Eligible' | 'Not Eligible';

export interface Scheme {
  id: string;
  code: string;
  name: string;
  schemeName?: string; // Explicit alias for scheme name
  officialName: string;
  ministry: string;
  nodalAgency: string;
  category: 'Credit Support' | 'Subsidy & Grant' | 'Artisan & Craft' | 'Women Empowerment' | 'SC/ST Special' | 'Agro & Food Processing' | 'Technology & Innovation';
  description: string;
  shortSummary: string;

  // Database Table Columns required by specification:
  governmentLevel: GovernmentLevel;
  state: string; // 'All India' or specific state like 'Bihar', 'Tamil Nadu', 'Maharashtra', etc.
  targetBeneficiaries: string[]; // e.g. ['General', 'SC', 'ST', 'OBC', 'Women', 'Minority', 'Artisans', 'Youth']
  supportedSectors: string[]; // e.g. ['Manufacturing', 'Service', 'Agro & Food Processing', 'Artisan & Handicrafts']
  minAge: number; // e.g. 18
  maxAge: number; // e.g. 65 or 99 if no upper ceiling
  incomeCriteria: string; // e.g. 'No annual family income ceiling' or 'Household income <= ₹3,00,000'
  businessStage: string[]; // e.g. ['Idea / Greenfield', 'Early Stage', 'Expansion / Scaling']
  maxFunding: number; // e.g. 5000000 (INR 50 Lakhs)
  supportType: string; // e.g. 'Capital Subsidy (15-35%) & Concessional Bank Loan'
  requiredDocumentsList: string[]; // e.g. ['Aadhaar Card', 'PAN Card', 'DPR Project Report', 'Bank Statement']
  officialApplicationLink: string; // e.g. 'https://www.kviconline.gov.in/pmegpeportal'
  lastVerifiedDate: string; // e.g. '2025-02-15'
  
  // Financial parameters
  minProjectCost: number;
  maxProjectCost: number;
  minLoanAmount: number;
  maxLoanAmount: number;
  
  subsidyRate: {
    generalUrban: number; // in %
    generalRural: number;
    specialUrban: number;
    specialRural: number;
  };
  
  marginMoneyPercent: {
    general: number;
    special: number;
  };
  
  interestSubventionPercent: number; // e.g. 2%, 3%, 5%
  collateralFree: boolean;
  moratoriumMonths: number;
  repaymentPeriodYears: number;
  
  // Eligibility rule engine definitions
  rules: {
    minAge?: number;
    maxAge?: number;
    allowedSectors?: BusinessSector[];
    allowedStages?: EnterpriseStage[];
    minQualification?: QualificationLevel;
    requiredCategories?: SocialCategory[];
    maxAnnualTurnover?: number;
    maxAnnualFamilyIncome?: number;
    requiresRural?: boolean;
    requiresWomenOwnership?: boolean;
    requiredDocuments?: (keyof DocumentChecklist)[];
    minCreditScore?: number;
    applicableStates?: string[];
  };

  // Stackability & Combinations
  combinationRules: {
    canCombineWith: string[]; // scheme codes
    disallowedWith: string[]; // scheme codes
    stackingAdvice: string;
  };

  // Step-by-step roadmap
  milestones: SchemeMilestone[];

  officialPortalUrl: string;
  applicationMode: 'Online' | 'Offline DIC/Bank' | 'Hybrid (Portal + Physical Verification)';
  activeBeneficiariesTotal: number;
  annualBudgetCr: number;
  status: 'active' | 'accepting_applications' | 'under_revision';
  tags: string[];
}

export interface MatchFactorScore {
  factorName: string;
  status: 'pass' | 'fail' | 'partial' | 'Passed' | 'Failed' | 'Partial';
  score: number;
  maxScore: number;
  details: string;
  whyMatchReason?: string;
  missingReason?: string;
  remedyAction?: string;
}

export type GapClassification = 'Fixable Gap' | 'Time-Based Gap' | 'Scheme Mismatch';

export type FinancialRiskLevel = 'LOW RISK' | 'MODERATE RISK' | 'HIGH RISK';

export interface StartupCostBreakdown {
  equipment: number;
  shopSetup: number;
  rawMaterial: number;
  licensesRegistration: number;
  marketing: number;
  otherExpenses: number;
}

export interface PersonalFundingInput {
  ownSavingsInvestment: number;
}

export interface LoanParametersInput {
  requiredLoanAmount: number;
  annualInterestRate: number;
  loanTenureYears: number;
}

export interface BusinessForecastInput {
  expectedMonthlyRevenue: number;
  expectedMonthlyExpenses: number;
}

export interface FinancialHealthReport {
  totalStartupCost: number;
  ownInvestment: number;
  fundingGap: number;
  recommendedFunding: number;
  annualInterestRate: number;
  loanTenureYears: number;
  monthlyEmi: number;
  totalRepayment: number;
  totalInterest: number;
  expectedMonthlyRevenue: number;
  expectedMonthlyExpenses: number;
  expectedMonthlyProfit: number;
  netProfitAfterEmi: number;
  emiToProfitRatio: number; // in percentage, e.g. 25.5%
  profitMarginPercent: number;
  financialRiskLevel: FinancialRiskLevel;
  riskScore: number; // 0 (safest) to 100 (highest risk)
  riskRationale: string[];
  strengths: string[];
  actionRecommendations: string[];
}

export interface AlternativeSchemeRecommendation {
  schemeCode: string;
  schemeName: string;
  matchScore: number;
  reason: string;
  advantage: string;
}

export interface FailedCriterion {
  criterion: string;
  reason: string;
  currentValue: string;
  requiredValue: string;
  gapType: GapClassification;
  howToFix: string;
  actionSteps?: string[];
  fixTimeline: string;
  fixCost: string;
  alternativeSchemes?: AlternativeSchemeRecommendation[];
}

export interface MissingRequirementItem {
  requirement: string;
  currentStatus?: string;
  issue?: string;
  resolution?: string;
  remedyAction?: string;
  estimatedTimeline?: string;
  estimatedDays?: string;
  estimatedCost?: string;
}

export interface FundingSupportAvailable {
  maxFundingAmount?: number;
  maxFundingText?: string;
  supportTypeDescription?: string;
  supportTypeText?: string;
  subsidyPercentage?: number;
  potentialSubsidyText?: string;
  maxSubsidyAmount?: number;
  promoterMarginPercentage?: number;
  marginRequiredText?: string;
  estimatedLoanAmount?: number;
  loanFacilityText?: string;
  estimatedMonthlyEmi?: number;
  collateralFree?: boolean;
  collateralStatusText?: string;
  moratoriumPeriod?: string;
  repaymentDuration?: string;
}

export interface EligibilityResult {
  schemeId: string;
  schemeCode: string;
  schemeName: string;
  isEligible: boolean;
  eligibilityStatus: EligibilityStatus; // 'Eligible' | 'Partially Eligible' | 'Not Eligible'
  matchScore: number; // 0 to 100%
  matchPercentage?: number;
  
  // Affirmative reasoning & insights
  whyItMatches: string[];
  benefits?: string[];
  missingRequirements: MissingRequirementItem[];
  factorBreakdown: MatchFactorScore[];
  
  fundingSupportAvailable: FundingSupportAvailable;
  officialApplicationLink: string;

  passedCriteria: { criterion: string; valueFound: string }[];
  failedCriteria: FailedCriterion[];
  potentialSubsidyAmount: number;
  potentialLoanAmount: number;
  requiredOwnContribution: number;
  estimatedEmiMonthly: number;
  keyBenefits: string[];
}

export type SupportCenterType =
  | 'BANK'
  | 'LEAD_BANK'
  | 'LEAD_BANK_LDM'
  | 'LDM_BANK'
  | 'CSC'
  | 'DIC'
  | 'MSME_CENTRE'
  | 'MSME_DFO'
  | 'INCUBATION_CENTRE'
  | 'RSETI'
  | 'SCHEME_OFFICE'
  | 'KVIC'
  | 'KVIC_STATE_OFFICE'
  | 'PMFME_DESK';

export interface SupportCenterContactInfo {
  phone: string;
  email: string;
  officerInCharge?: string;
  operatingHours?: string;
  helpline?: string;
}

export interface SupportCenter {
  id: string;
  name: string;
  type: string;
  categoryLabel?: string;
  address: string;
  district: string;
  city?: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  servicesAvailable: string[];
  servicesOffered?: string[]; // for backward compatibility
  supportedSchemes: string[];
  contactInformation: SupportCenterContactInfo;
  phone?: string; // for backward compatibility
  email?: string; // for backward compatibility
  officerInCharge?: string; // for backward compatibility
  contactPerson?: string;
  workingHours?: string;
  timings?: string;
  lastVerifiedDate: string;
  documentAssistanceLevel?: 'Comprehensive Hands-on' | 'DPR & Appraisal' | 'Biometric e-KYC' | 'Credit Sanction' | 'EDP Certification' | 'Advisory & Grievance';
  languagesSupported?: string[];
  distanceKm?: number;
  isNodalAuthority?: boolean;
}

export interface SupportChannelSuitabilityScore {
  overallScore: number; // 0 - 100
  schemeSupportScore: number; // 0 - 30
  requiredServiceScore: number; // 0 - 25
  documentAssistanceScore: number; // 0 - 20
  distanceScore: number; // 0 - 15
  availabilityScore: number; // 0 - 10
  matchedSchemes: string[];
  matchedServices: string[];
  whyRecommendedBadges: string[];
  whyRecommendedSummary: string;
  distanceKm: number;
  drivingTimeEstimateMinutes: number;
}

export interface EvaluatedSupportCenter extends SupportCenter {
  suitability: SupportChannelSuitabilityScore;
}

export interface FraudScamItem {
  id: string;
  title: string;
  scamType: string;
  indicator: string;
  redFlags: string[];
  officialClarification: string;
  verifiedOfficialDomain: string;
  reportedDate: string;
  severity: 'high' | 'critical' | 'medium';
}

export interface AnalyticsFilterParams {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  state: string;
  district: string;
  sector: string;
  schemeCode: string;
}

export interface PlatformOverviewMetrics {
  totalUsers: number;
  successfullyMatchedUsers: number;
  applicationReadyUsers: number;
  usersFacingBarriers: number;
  matchRatePercent: number;
  readinessRatePercent: number;
  barrierRatePercent: number;
  totalSubsidyUnlockedINR: number;
  totalCreditDemandedINR: number;
  activeDistrictsCovered: number;
}

export interface SupportDemandItem {
  category: 'Funding' | 'Training' | 'Equipment' | 'Marketing' | 'Registration' | 'Mentorship';
  label: string;
  description: string;
  demandCount: number;
  percentageOfTotal: number;
  estimatedBudgetRequiredINR: number;
  topRequestedDetail: string;
  growthRateMomPercent: number;
}

export interface SupportDemandMetrics {
  funding: SupportDemandItem;
  training: SupportDemandItem;
  equipment: SupportDemandItem;
  marketing: SupportDemandItem;
  registration: SupportDemandItem;
  mentorship: SupportDemandItem;
  allDemandsList: SupportDemandItem[];
}

export interface BarrierAnalysisItem {
  barrierCategory: 'Missing Documents' | 'Eligibility Mismatch' | 'Low Awareness' | 'Financial Affordability' | 'Lack of Nearby Support';
  label: string;
  affectedUserCount: number;
  percentageOfBarriers: number;
  severityLevel: 'High' | 'Medium' | 'Low';
  primaryRootCause: string;
  recommendedPolicyAction: string;
  topSubIssues: { issue: string; count: number }[];
}

export interface SchemeFunnelStage {
  stageId: 'interested' | 'eligible' | 'doc_ready' | 'app_ready';
  stageName: string;
  userCount: number;
  conversionPercentFromTop: number;
  dropOffCount: number;
  dropOffRatePercent: number;
  primaryDropOffReason: string;
}

export interface SchemeFunnelBreakdown {
  schemeCode: string;
  schemeName: string;
  ministry: string;
  interested: number;
  eligible: number;
  docReady: number;
  appReady: number;
  overallConversionPercent: number;
  primaryBottleneck: string;
}

export interface GeographicDemandPoint {
  district: string;
  state: string;
  isAspirational: boolean;
  totalUsers: number;
  matchedUsers: number;
  applicationReadyUsers: number;
  usersFacingBarriers: number;
  topDemandCategory: string;
  primaryBarrier: string;
  ruralRatioPercent: number;
  avgRequestedLoanINR: number;
  sanctionTurnaroundDays: number;
}

export interface FraudRiskAnalytics {
  totalScamReports: number;
  riskDistribution: {
    highRiskCount: number;
    highRiskPercent: number;
    mediumRiskCount: number;
    mediumRiskPercent: number;
    lowRiskCount: number;
    lowRiskPercent: number;
  };
  commonSuspiciousPatterns: {
    patternName: string;
    incidentCount: number;
    percentage: number;
    riskSeverity: 'Critical' | 'High' | 'Medium';
    modusOperandi: string;
    counterMeasure: string;
  }[];
  geographicHotspots: {
    state: string;
    district: string;
    reportCount: number;
    predominantScamType: string;
  }[];
  preventedFraudEstimateINR: number;
}

export interface SupportChannelInsight {
  channelType: string; // 'DIC' | 'CSC' | 'LEAD_BANK' | 'MSME_DFO' | 'RSETI' | 'PMFME_DESK'
  channelName: string;
  totalReferrals: number;
  referralSharePercent: number;
  avgEngagementScore: number; // 0 - 100
  avgResolutionDays: number;
  successfulVisitsCount: number;
  satisfactionRating: number; // 0 - 5.0
  commonSupportNeeds: { need: string; frequency: number }[];
}

export interface PolicyAIInsight {
  executiveSummary: string;
  keyPositiveTrends: string[];
  criticalBottlenecks: string[];
  districtActionPriorities: { district: string; priorityAction: string; reason: string }[];
  demographicInclusionAssessment: string;
  suggestedAdministrativeMeasures: string[];
  generatedTimestamp: string;
  groundedStatisticsHash: string;
}

export interface GovernmentAnalytics {
  platformOverview?: PlatformOverviewMetrics;
  supportDemand?: SupportDemandMetrics;
  barrierAnalysis?: BarrierAnalysisItem[];
  schemeFunnel?: {
    overallFunnel: SchemeFunnelStage[];
    schemeBreakdowns: SchemeFunnelBreakdown[];
  };
  geographicAnalysis?: {
    districts: GeographicDemandPoint[];
    stateAggregates: { state: string; users: number; ready: number; barrierRate: number }[];
    urbanRuralSplit: { ruralPercent: number; urbanPercent: number };
    aspirationalDistrictInclusionPercent: number;
  };
  fraudAnalytics?: FraudRiskAnalytics;
  supportChannelInsights?: {
    channels: SupportChannelInsight[];
    totalReferrals: number;
    avgSatisfaction: number;
  };
  aiPolicyInsights?: PolicyAIInsight;
  filterApplied?: AnalyticsFilterParams;

  // Legacy compatibility fields
  totalEntrepreneursRegistered?: number;
  totalEntrepreneursAssisted: number;
  totalSubsidyDisbursed: number;
  applicationsCompleted: number;
  pendingApplications: number;
  averageProcessingDays: number;
  totalEligibilityChecksRun: number;
  demographicInclusion: {
    womenPercent: number;
    scStPercent: number;
    obcPercent: number;
    ruralPercent: number;
    artisanPercent: number;
  };
  topEligibilityGapsEncountered: {
    reason: string;
    count: number;
    percentage: number;
  }[];
  sectorBreakdown: {
    sector: string;
    count: number;
    subsidyAmount: number;
  }[];
  schemeDemandMetrics?: {
    schemeCode: string;
    schemeName: string;
    checksCount: number;
    eligibleRatio: number;
    averageProjectCost: number;
  }[];
  topRejectionGaps?: {
    gapName: string;
    affectedCount: number;
    percentage: number;
    remedyAction: string;
  }[];
  districtWiseCoverage?: {
    district: string;
    state: string;
    applicants: number;
    sanctionRate: number;
  }[];
}

export interface ReadinessDimensionDetail {
  name: string;
  score: number; // 0 to 100
  weight: number; // percentage weight in overall score
  status: 'Ready' | 'Needs Attention' | 'Critical Gap';
  missingItems: {
    id: string;
    title: string;
    description: string;
    impact: string;
    fixAction?: string;
    actionKey?: string;
    docKey?: keyof DocumentChecklist;
  }[];
  completedItems: {
    id: string;
    title: string;
    description?: string;
  }[];
}

export interface PrioritizedActionItem {
  priorityNumber: number;
  priorityLevel: 'High' | 'Medium' | 'Low';
  category: 'Documents' | 'Eligibility' | 'Financial Preparation' | 'Business Preparation' | 'Profile';
  title: string;
  action: string;
  whyItMatters: string;
  timeEstimate: string;
  impactScoreIncrease: number;
  targetField?: string;
  actionType?: 'toggle_doc' | 'edit_profile' | 'external_link';
  docKey?: keyof DocumentChecklist;
  externalUrl?: string;
}

export interface ReadinessScoreResult {
  overallScore: number; // 0 to 100
  
  // 4 Core Required Dimension Scores
  documentsScore: number; // 0 to 100
  eligibilityScore: number; // 0 to 100
  financialScore: number; // 0 to 100 (Financial Preparation)
  businessScore: number; // 0 to 100 (Business Preparation)
  profileScore: number; // 0 to 100 (Profile Completion)
  
  // Backwards compatibility properties
  profileCompletenessScore: number;
  documentScore: number;
  financialReadinessScore: number;
  complianceScore: number;
  
  // Diagnostic details for each dimension
  dimensions: {
    documents: ReadinessDimensionDetail;
    eligibility: ReadinessDimensionDetail;
    financial: ReadinessDimensionDetail;
    business: ReadinessDimensionDetail;
    profile: ReadinessDimensionDetail;
  };

  // Prioritized Action Checklist
  prioritizedActions: PrioritizedActionItem[];

  // Missing items summary
  missingSummary: {
    documents: string[];
    eligibility: string[];
    financial: string[];
    business: string[];
  };

  statusBadge: 'Ready to Apply' | 'Minor Gaps (Action Needed)' | 'Critical Preparation Required';
  criticalActionItems: {
    title: string;
    priority: 'high' | 'medium' | 'low';
    action: string;
    timeEstimate: string;
  }[];
}

export interface SchemeCombinationOption {
  title: string;
  strategyName: string;
  primaryScheme: Scheme;
  supportingSchemes: Scheme[];
  totalSubsidyBenefit: number;
  totalLoanAccess: number;
  blendedInterestRate: number;
  effectiveMarginMoney: number;
  whyThisComboWorks: string;
  stackingGuidelines: string[];
  conflictRisk: 'Zero Conflict' | 'Low Risk' | 'Disallowed Mutual Exclusivity';
}

export type SupportDimensionType =
  | 'loan'
  | 'subsidy'
  | 'training'
  | 'equipment'
  | 'marketing'
  | 'mentorship'
  | 'registration';

export type SchemeCompatibilityStatus =
  | 'CAN_COMBINE'
  | 'CANNOT_COMBINE'
  | 'REQUIRES_VERIFICATION';

export interface SchemeSupportCapabilities {
  hasLoan: boolean;
  loanDetails?: string;
  maxLoanAmount?: number;
  hasSubsidy: boolean;
  subsidyDetails?: string;
  maxSubsidyAmount?: number;
  subsidyPercent?: number;
  hasTraining: boolean;
  trainingDetails?: string;
  trainingDurationDays?: number;
  hasEquipmentSupport: boolean;
  equipmentDetails?: string;
  equipmentGrantAmount?: number;
  hasMarketingSupport: boolean;
  marketingDetails?: string;
  hasMentorship: boolean;
  mentorshipDetails?: string;
  hasRegistrationSupport: boolean;
  registrationDetails?: string;
}

export interface PairwiseCompatibilityRecord {
  schemeA: string; // schemeCode
  schemeB: string; // schemeCode
  status: SchemeCompatibilityStatus;
  reason: string;
  ruleSource: string;
  statutoryWarning?: string;
  verifiedDate: string;
}

export interface SupportCoverageMetrics {
  fundingCoveragePercent: number;
  fundingDetails: string;
  maxLoanAccessible: number;
  maxSubsidyAccessible: number;
  
  trainingCoveragePercent: number;
  trainingDetails: string;
  trainingProgramsIncluded: string[];
  
  equipmentCoveragePercent: number;
  equipmentDetails: string;
  equipmentBenefitsIncluded: string[];
  
  marketingCoveragePercent: number;
  marketingDetails: string;
  marketingBenefitsIncluded: string[];
  
  mentorshipCoveragePercent: number;
  mentorshipDetails: string;
  mentorshipBenefitsIncluded: string[];
  
  registrationCoveragePercent: number;
  registrationDetails: string;
  
  overallCoverageScore: number; // 0 to 100
}

export interface SequencedRoadmapStep {
  stepNumber: number;
  title: string;
  description: string;
  authorityName: string;
  timeframe: string;
  supportType: SupportDimensionType;
  actionItems: string[];
}

export interface EvaluatedSupportPlan {
  id: string;
  title: string;
  strategyName: string;
  tagline: string;
  schemeCodes: string[];
  schemes: Scheme[];
  compatibilityStatus: SchemeCompatibilityStatus;
  compatibilityReason: string;
  unverifiedWarning?: string;
  conflictWarning?: string;
  coverage: SupportCoverageMetrics;
  blendedInterestRate: number;
  effectiveMarginMoneyPercent: number;
  isRecommendedBest: boolean;
  recommendationRank: number;
  recommendationRationale: string[];
  roadmap: SequencedRoadmapStep[];
  synergyHighlights: string[];
  keyRisksToWatch: string[];
}

export interface SchemeCombinationOptimization {
  recommendedCombinations: SchemeCombinationOption[];
  incompatibleCombinations: {
    schemes: string[];
    conflictReason: string;
    ruleSource: string;
  }[];
  bestRecommendedPlan?: EvaluatedSupportPlan;
  allEvaluatedPlans?: EvaluatedSupportPlan[];
}

// ==========================================
// SCHEME SCAM SHIELD TYPES
// ==========================================

export type ScamRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type RedFlagCategory =
  | 'GUARANTEED_APPROVAL'
  | 'GUARANTEED_LOAN'
  | 'ADVANCE_PAYMENT'
  | 'URGENT_PRESSURE'
  | 'PERSONAL_UPI_ACCOUNT'
  | 'OFFICIAL_IMPERSONATION'
  | 'UNREALISTIC_PROMISES'
  | 'SUSPICIOUS_DOMAIN'
  | 'UNVERIFIED_SOURCE';

export interface DetectedWarningSign {
  id: string;
  category: RedFlagCategory;
  title: string;
  matchedPhrase?: string;
  explanation: string;
  severity: 'low' | 'medium' | 'high';
  points: number;
}

export interface VerifiedSourceEntry {
  id: string;
  schemeName: string;
  schemeCode?: string;
  organization: string;
  ministry?: string;
  officialDomain: string;
  officialApplicationLink: string;
  lastVerifiedDate: string;
  helplinePhone?: string;
  description?: string;
  securityNotes?: string;
}

export type UrlVerificationStatus =
  | 'VERIFIED_OFFICIAL'
  | 'THIRD_PARTY_UNVERIFIED'
  | 'SUSPICIOUS_LOOKALIKE'
  | 'NO_URL_PROVIDED';

export interface UrlAnalysisResult {
  rawUrl?: string;
  parsedDomain?: string;
  status: UrlVerificationStatus;
  statusLabel: string;
  matchedOfficialSource?: VerifiedSourceEntry | null;
  riskScore: number;
  remarks: string;
  isGovernmentDomain: boolean;
}

export interface ScamScoringConfig {
  weightAdvancePayment: number; // default 35
  weightPersonalUpi: number; // default 30
  weightGuaranteedApproval: number; // default 25
  weightGuaranteedLoan: number; // default 25
  weightOfficialImpersonation: number; // default 20
  weightUrgentPressure: number; // default 15
  weightUnrealisticPromises: number; // default 20
  weightSuspiciousDomain: number; // default 25
  weightThirdPartySource: number; // default 5
  lowThreshold: number; // default 25 (score < 25 -> LOW)
  mediumThreshold: number; // default 60 (score 25-59 -> MEDIUM, >= 60 -> HIGH)
}

export interface ScamShieldSubmission {
  messageText: string;
  websiteUrl: string;
  screenshotBase64?: string;
  screenshotFileName?: string;
  customConfig?: Partial<ScamScoringConfig>;
}

export interface ScamShieldAnalysisResult {
  riskLevel: ScamRiskLevel;
  riskScore: number; // 0 - 100
  potentialRiskTitle: string;
  detectedWarningSigns: DetectedWarningSign[];
  urlAnalysis: UrlAnalysisResult;
  sourceVerificationStatus: {
    status: UrlVerificationStatus;
    label: string;
    description: string;
    matchedSource?: VerifiedSourceEntry | null;
  };
  recommendedNextSteps: string[];
  aiPlainLanguageExplanation: string;
  screenshotAnalysis?: {
    uploaded: boolean;
    fileName?: string;
    detectedKeywords: string[];
    summary: string;
  };
  advisoryDisclaimer: string;
  analyzedAt: string;
  scoringBreakdown: {
    basePoints: number;
    cappedScore: number;
    config: ScamScoringConfig;
  };
}

// ==========================================
// AI ASSISTANT TYPES (UDYAMSETU AI ASSISTANT)
// ==========================================

export type AIChatIntent =
  | 'GREETING'
  | 'GENERAL_CONVERSATION'
  | 'SCHEME_SEARCH'
  | 'ELIGIBILITY'
  | 'FINANCIAL_PLANNING'
  | 'FRAUD_DETECTION'
  | 'NEAREST_SUPPORT'
  | 'GENERAL_SCHEME_INFORMATION';

export type AIChatTopicCategory =
  | AIChatIntent
  | 'scheme_requirements'
  | 'ineligibility_reasons'
  | 'financial_calculator_help'
  | 'missing_documents'
  | 'next_step_guidance'
  | 'profile_update'
  | 'general_qa';

export interface ExtractedProfileUpdate {
  fullName?: string;
  socialCategory?: SocialCategory;
  sector?: BusinessSector;
  estimatedProjectCost?: number;
  district?: string;
  state?: string;
  areaType?: 'rural' | 'urban';
  businessStage?: EnterpriseStage;
  annualTurnover?: number;
  gender?: 'Male' | 'Female' | 'Transgender' | 'Other';
  educationLevel?: string;
  hasExistingLoan?: boolean;
  hasDefaultedLoan?: boolean;
  isDifferentlyAbled?: boolean;
  isExServiceman?: boolean;
  summary: string;
  applied?: boolean;
}

export interface VerifiedCitation {
  schemeCode: string;
  schemeName: string;
  officialPortalUrl: string;
  keyRuleCited: string;
}

export interface SuggestedChatAction {
  label: string;
  actionTab?: string;
  actionType?: 'navigate_tab' | 'apply_profile_update' | 'open_calculator' | 'open_gap_analyzer' | 'open_document_checklist' | 'open_support_centers' | 'open_scam_shield' | 'external_link';
  payload?: any;
}

export interface ChatHistoryTurn {
  role: 'user' | 'assistant' | 'model';
  text: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  intent?: AIChatIntent;
  topicCategory?: AIChatTopicCategory;
  isVerifiedGrounded?: boolean;
  verifiedCitations?: VerifiedCitation[];
  suggestedActions?: SuggestedChatAction[];
  extractedProfileUpdates?: ExtractedProfileUpdate | null;
  calculationBreakdown?: {
    projectCost: number;
    ownContribution: number;
    subsidyAmount: number;
    subsidyPercentage: number;
    loanAmount: number;
    lockInPeriodYears: number;
    interestRateNote?: string;
  };
  missingDocumentsSummary?: string[];
  ineligibilityReasons?: string[];
  nextStepsRoadmap?: string[];
  needsVerificationWarning?: boolean;
  language?: string;
}

export interface AIChatRequestPayload {
  message: string;
  language: string;
  profile: EntrepreneurProfile;
  topicContext?: AIChatTopicCategory;
  currentSchemeId?: string;
  conversationHistory?: ChatHistoryTurn[];
}

export interface AIChatResponsePayload {
  success: boolean;
  reply: string;
  intent?: AIChatIntent;
  topicCategory: AIChatTopicCategory;
  isVerifiedGrounded: boolean;
  verifiedCitations: VerifiedCitation[];
  suggestedActions: SuggestedChatAction[];
  extractedProfileUpdates?: ExtractedProfileUpdate | null;
  calculationBreakdown?: AIChatMessage['calculationBreakdown'];
  missingDocumentsSummary?: string[];
  ineligibilityReasons?: string[];
  nextStepsRoadmap?: string[];
  needsVerificationWarning?: boolean;
  language: string;
}

