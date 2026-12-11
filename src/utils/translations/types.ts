import { LanguageCode } from '../../types';

export interface TranslationDictionary {
  [key: string]: any;

  // Navigation & Branding
  brandTagline: string;
  officialGovPortal: string;
  roleEntrepreneur: string;
  roleGovAdmin: string;
  activeVenture: string;
  switchProfile: string;
  personaLabel: string;
  tollFreeText: string;
  freePublicUtilityBadge: string;
  ruleBasedVerificationBadge: string;

  // Tabs
  tabHome: string;
  tabEligibility: string;
  tabMatching: string;
  tabGapAnalyzer: string;
  tabFinancialPlanner: string;
  tabCombinationOptimizer: string;
  tabReadinessScore: string;
  tabScamDetection: string;
  tabSupportCenters: string;
  tabActionRoadmap: string;
  tabAIAssistant: string;
  tabAdminDashboard: string;
  tabProfile: string;
  tabBusinessReq: string;

  // Stepper & Journey Header / Footer
  stepTitleProfile: string;
  stepSubtitleProfile: string;
  stepTitleBusinessReq: string;
  stepSubtitleBusinessReq: string;
  stepTitleFinance: string;
  stepSubtitleFinance: string;
  stepTitleMatching: string;
  stepSubtitleMatching: string;
  stepTitleEligibility: string;
  stepSubtitleEligibility: string;
  stepTitleGapAnalyzer: string;
  stepSubtitleGapAnalyzer: string;
  stepTitleActionPlan: string;
  stepSubtitleActionPlan: string;
  stepTitleReadiness: string;
  stepSubtitleReadiness: string;
  stepTitleCombination: string;
  stepSubtitleCombination: string;
  stepTitleSupportCenters: string;
  stepSubtitleSupportCenters: string;
  stepTitleAIAssistant: string;
  stepSubtitleAIAssistant: string;

  journeyStepCounter: string;
  journeyPrevBtn: string;
  journeyNextBtn: string;
  journeyCentralHubBtn: string;
  journeyCompleteBtn: string;
  journeyDatabaseSynced: string;
  journeyBackToHub: string;

  // Common Actions & Buttons
  actionSearch: string;
  actionFilter: string;
  actionApply: string;
  actionCheckEligibility: string;
  actionCalculate: string;
  actionDownloadDPR: string;
  actionReset: string;
  actionSave: string;
  actionSaveToDatabase: string;
  actionSavingToDatabase: string;
  actionProfileSavedSuccess: string;
  actionEditProfile: string;
  actionViewDetails: string;
  actionNextStep: string;
  actionPreviousStep: string;
  actionExploreSchemes: string;
  actionReadAloud: string;
  actionStopAudio: string;
  actionCopy: string;
  actionCopied: string;
  actionExport: string;
  actionFixGaps: string;
  actionViewRoadmap: string;
  actionEMIPlan: string;
  actionOfficialPortal: string;
  actionReportScam: string;
  actionVerifyLink: string;
  actionGetDirections: string;
  actionExplainGapAI: string;
  actionAskAI: string;

  // Voice Assistant Controls & States
  voiceAssistantTitle: string;
  voiceAssistantSubtitle: string;
  voiceMicTooltip: string;
  voiceStateIdle: string;
  voiceStateListening: string;
  voiceStateProcessing: string;
  voiceStateError: string;
  voicePermissionDenied: string;
  voiceUnsupported: string;
  voiceTrySamplePrompts: string;
  voiceInputPlaceholder: string;
  voiceAskBtn: string;
  voiceGroundedBadge: string;
  voiceDisclaimer: string;
  voiceFreeBadge: string;

  // Scheme Matching & Status
  statusEligible: string;
  statusIneligible: string;
  statusPartiallyEligible: string;
  statusHighMatch: string;
  statusModerateMatch: string;
  statusLowMatch: string;
  collateralFreeBadge: string;
  capitalSubsidy: string;
  ownContribution: string;
  bankLoan: string;
  maxProjectCost: string;
  maxFunding: string;
  govtSubsidy: string;
  promoterMargin: string;
  repaymentPeriod: string;
  nodalAgency: string;
  whyMatches: string;
  whatYouNeed: string;
  whatIsMissing: string;
  howToFix: string;
  actionRoadmapStep: string;
  topActionableGap: string;
  noMatchingSchemesFound: string;
  schemesFoundCount: string;

  // Form Fields & Wizard Labels
  fieldFullName: string;
  fieldBusinessName: string;
  fieldSector: string;
  fieldSocialCategory: string;
  fieldGender: string;
  fieldState: string;
  fieldDistrict: string;
  fieldLocationType: string;
  fieldRural: string;
  fieldUrban: string;
  fieldPincode: string;
  fieldAge: string;
  fieldProjectCost: string;
  fieldAnnualTurnover: string;
  fieldEnterpriseStage: string;
  fieldQualification: string;
  fieldFundingPurpose: string;
  fieldBusinessType: string;
  fieldEmployeesCount: string;
  fieldOwnMarginAvailable: string;
  fieldRequestedLoanAmount: string;
  fieldCreditScore: string;
  fieldExistingDebt: string;
  fieldAnnualIncome: string;

  // Document Checklist Names
  docAadhaarCard: string;
  docPanCard: string;
  docBankAccountActive: string;
  docBankStatement6Months: string;
  docIncomeCertificate: string;
  docUdyamRegistration: string;
  docCasteCertificate: string;
  docProjectReportDPR: string;
  docLandOrRentAgreement: string;
  docElectricityBill: string;
  docGstRegistration: string;
  docItReturns2Years: string;
  docSkillTrainingCertificate: string;
  docDisabilityCertificate: string;

  // Dashboard & Analytics
  dashboardTitle: string;
  dashboardSubtitle: string;
  statEligibleSchemes: string;
  statReadinessScore: string;
  statEstimatedSubsidy: string;
  statMonthlyEmi: string;
  quickQuestionsTitle: string;
  criticalGapsTitle: string;
  nearestSupportTitle: string;
  affordabilityHealthTitle: string;

  // High Contrast Accessibility
  accessibilityTitle: string;
  accessibilityDesc: string;
  accessibilityOn: string;
  accessibilityOff: string;
  accessibilityStandard: string;

  // Footer & Disclaimer
  footerCopyright: string;
  footerZeroCommissions: string;
  footerMoMSMEAligned: string;
  footerHelplineText: string;
}
