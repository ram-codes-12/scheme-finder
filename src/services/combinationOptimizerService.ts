import {
  Scheme,
  EntrepreneurProfile,
  SchemeCompatibilityStatus,
  SupportDimensionType,
  SchemeSupportCapabilities,
  PairwiseCompatibilityRecord,
  SupportCoverageMetrics,
  SequencedRoadmapStep,
  EvaluatedSupportPlan,
  SchemeCombinationOptimization,
  SchemeCombinationOption
} from '../types';

/**
 * ------------------------------------------------------------------
 * 1. SCHEME & PROGRAM SUPPORT CAPABILITIES REGISTRY
 * Maps each scheme or supplementary program to its 6 core support dimensions:
 * - Loan, Subsidy, Training, Equipment, Marketing, Mentorship, Registration
 * ------------------------------------------------------------------
 */
export const SCHEME_SUPPORT_OFFERINGS: Record<string, SchemeSupportCapabilities> = {
  PMEGP: {
    hasLoan: true,
    loanDetails: 'Bank term loan up to 90-95% of total project cost with 7-year repayment & 6-month moratorium.',
    maxLoanAmount: 4750000,
    hasSubsidy: true,
    subsidyDetails: '15% to 35% non-repayable capital margin money subsidy deposited in 3-year locked TDR.',
    maxSubsidyAmount: 1750000,
    subsidyPercent: 35,
    hasTraining: true,
    trainingDetails: 'Mandatory 5 to 10 days Entrepreneurship Development Programme (EDP) online or at RSETI.',
    trainingDurationDays: 10,
    hasEquipmentSupport: true,
    equipmentDetails: 'Covers indigenous and imported plant, machinery, tools, and factory equipment.',
    hasMarketingSupport: false,
    marketingDetails: 'State/District KVIC exhibitions and annual trade fairs.',
    hasMentorship: true,
    mentorshipDetails: 'District Task Force Committee (DTFC) & DIC escort services.',
    hasRegistrationSupport: true,
    registrationDetails: 'Assistance with Udyam MSME and Aadhaar e-KYC integration.'
  },
  CGTMSE: {
    hasLoan: true,
    loanDetails: 'Collateral-free credit guarantee cover up to ₹5 Crore (85% default guarantee for Women/SC/ST).',
    maxLoanAmount: 50000000,
    hasSubsidy: false,
    hasTraining: false,
    hasEquipmentSupport: false,
    hasMarketingSupport: false,
    hasMentorship: false,
    hasRegistrationSupport: false
  },
  PM_VISHWAKARMA: {
    hasLoan: true,
    loanDetails: 'Tranche 1 (₹1 Lakh) & Tranche 2 (₹2 Lakhs) collateral-free credit at concessional 5% fixed interest.',
    maxLoanAmount: 300000,
    hasSubsidy: true,
    subsidyDetails: '8% interest subvention paid directly by MoMSME to lending banks.',
    subsidyPercent: 8,
    hasTraining: true,
    trainingDetails: '5-7 days basic skill verification & 15-day advanced training with ₹500/day daily stipend.',
    trainingDurationDays: 7,
    hasEquipmentSupport: true,
    equipmentDetails: '₹15,000 digital e-voucher for modern toolkit purchase from certified vendors.',
    equipmentGrantAmount: 15000,
    hasMarketingSupport: true,
    marketingDetails: 'National PM Vishwakarma brand linkage, GeM portal onboarding, and exhibition stalls.',
    hasMentorship: true,
    mentorshipDetails: 'NSDC Master Trainer handholding and Gram Panchayat / ULB vetting.',
    hasRegistrationSupport: true,
    registrationDetails: 'Free biometric PM Vishwakarma Digital ID Card and Certificate.'
  },
  PMFME: {
    hasLoan: true,
    loanDetails: 'Credit-linked bank term loan for micro food processing machinery & cold chain storage.',
    maxLoanAmount: 2000000,
    hasSubsidy: true,
    subsidyDetails: '35% capital subsidy (up to ₹10 Lakhs) for micro food units + ₹40,000 seed capital per SHG.',
    maxSubsidyAmount: 1000000,
    subsidyPercent: 35,
    hasTraining: true,
    trainingDetails: 'Food technology, hygiene standards, packaging, and FSSAI compliance training.',
    trainingDurationDays: 5,
    hasEquipmentSupport: true,
    equipmentDetails: 'Subsidized machinery for grading, sorting, packing, grinding, oil pressing, and canning.',
    hasMarketingSupport: true,
    marketingDetails: 'One District One Product (ODOP) branding, packaging support, and retail supermarket tie-ups.',
    hasMentorship: true,
    mentorshipDetails: 'Dedicated District Resource Person (DRP) for one-on-one DPR and FSSAI handholding.',
    hasRegistrationSupport: true,
    registrationDetails: 'Support for FSSAI registration, Udyam MSME, and GST filing.'
  },
  STANDUP_INDIA: {
    hasLoan: true,
    loanDetails: 'Composite loan (Term Loan + Working Capital) from ₹10 Lakhs to ₹1 Crore for Women and SC/ST.',
    maxLoanAmount: 10000000,
    hasSubsidy: false,
    subsidyDetails: 'Convergence enabled with State capital subsidy schemes to lower margin requirement.',
    hasTraining: true,
    trainingDetails: 'Pre-credit financial literacy and business management handholding via SIDBI centers.',
    trainingDurationDays: 4,
    hasEquipmentSupport: true,
    equipmentDetails: 'Financing for greenfield factory equipment, commercial transport, and machinery.',
    hasMarketingSupport: false,
    hasMentorship: true,
    mentorshipDetails: 'Lead District Manager (LDM), SIDBI Mitra desk, and NABARD handholding.',
    hasRegistrationSupport: true,
    registrationDetails: 'StandUp Mitra portal automated loan tracking and compliance linkage.'
  },
  MUDRA_LOAN: {
    hasLoan: true,
    loanDetails: 'Collateral-free micro loans up to ₹20 Lakhs across Shishu, Kishore, and Tarun tiers.',
    maxLoanAmount: 2000000,
    hasSubsidy: false,
    hasTraining: false,
    hasEquipmentSupport: true,
    equipmentDetails: 'Finances purchase of commercial vehicles, power looms, computers, retail racks, etc.',
    hasMarketingSupport: false,
    hasMentorship: false,
    hasRegistrationSupport: false
  },
  MMUY_BIHAR: {
    hasLoan: true,
    loanDetails: '₹5 Lakh loan at 0% interest (Women/SC/ST) or 1% simple interest (Youth) with 84 EMIs.',
    maxLoanAmount: 500000,
    hasSubsidy: true,
    subsidyDetails: '50% direct government grant (₹5 Lakhs) - non-repayable capital assistance.',
    maxSubsidyAmount: 500000,
    subsidyPercent: 50,
    hasTraining: true,
    trainingDetails: 'Mandatory 2-week residential EDP training in Patna or DIET institutes with lodging.',
    trainingDurationDays: 14,
    hasEquipmentSupport: true,
    equipmentDetails: 'Fund allocation for verified industrial machinery models approved by Industries Dept.',
    hasMarketingSupport: false,
    hasMentorship: true,
    mentorshipDetails: 'District Industries Centre (DIC Bihar) engineering wing monitoring and support.',
    hasRegistrationSupport: true,
    registrationDetails: 'Mandatory current account setup and Udyam certification assistance.'
  },
  NEEDS_TN: {
    hasLoan: true,
    loanDetails: 'Term loan assistance through TIIC or commercial banks up to ₹5 Crore project cost.',
    maxLoanAmount: 37500000,
    hasSubsidy: true,
    subsidyDetails: '25% State Capital Subsidy (up to ₹75 Lakhs) + 3% ongoing interest subvention.',
    maxSubsidyAmount: 7500000,
    subsidyPercent: 25,
    hasTraining: true,
    trainingDetails: 'Mandatory 1-month Entrepreneurship Development Programme (EDP) at EDI Chennai.',
    trainingDurationDays: 25,
    hasEquipmentSupport: true,
    equipmentDetails: 'Finances cutting-edge manufacturing machinery and testing laboratory apparatus.',
    hasMarketingSupport: false,
    hasMentorship: true,
    mentorshipDetails: 'TIIC escort officers and DIC General Manager mentoring.',
    hasRegistrationSupport: true,
    registrationDetails: 'Single window clearance facilitation by Tamil Nadu MSME Department.'
  },
  SCLCSS_SCST: {
    hasLoan: true,
    loanDetails: 'Bank institutional credit linkage for SC/ST micro and small enterprises.',
    maxLoanAmount: 10000000,
    hasSubsidy: true,
    subsidyDetails: '25% upfront capital subsidy on plant and machinery up to ₹25 Lakhs via NSIC.',
    maxSubsidyAmount: 2500000,
    subsidyPercent: 25,
    hasTraining: true,
    trainingDetails: 'Capacity building workshops on public procurement and defense supply.',
    trainingDurationDays: 3,
    hasEquipmentSupport: true,
    equipmentDetails: 'Direct capital grant dedicated exclusively to modern technology machinery purchase.',
    hasMarketingSupport: true,
    marketingDetails: '100% reimbursement of tender fees, free vendor exhibition stalls, and GeM onboarding.',
    hasMentorship: true,
    mentorshipDetails: 'National SC-ST Hub (NSSH) facilitation desks across all NSIC branch offices.',
    hasRegistrationSupport: true,
    registrationDetails: 'Single Point Registration Scheme (SPRS) and ZED fee waiver assistance.'
  },
  TREAD_WOMEN: {
    hasLoan: true,
    loanDetails: '70% bank credit facilitated through empaneled women NGOs and SHG federations.',
    maxLoanAmount: 2100000,
    hasSubsidy: true,
    subsidyDetails: '30% Central Government Grant for women micro-enterprises routed through facilitating NGOs.',
    maxSubsidyAmount: 900000,
    subsidyPercent: 30,
    hasTraining: true,
    trainingDetails: 'Vocational trade counseling, accounting, and leadership training by MSME-DFO.',
    trainingDurationDays: 7,
    hasEquipmentSupport: true,
    equipmentDetails: 'Handloom, sewing machines, craft tools, and food packaging equipment support.',
    hasMarketingSupport: true,
    marketingDetails: 'Mahila Udyami haats and regional handicraft fairs.',
    hasMentorship: true,
    mentorshipDetails: 'Dedicated NGO mentors and MSME Development Institute officers.',
    hasRegistrationSupport: true,
    registrationDetails: 'SHG group formalization and Udyam Assist portal onboarding.'
  }
};

/**
 * ------------------------------------------------------------------
 * 2. OFFICIAL PAIRWISE COMPATIBILITY KNOWLEDGE BASE
 * Explicit verified pairing rules across Central, State, Credit, and Grant programs.
 * Rule: NEVER assume two financial benefits combine without verified data!
 * ------------------------------------------------------------------
 */
export const PAIRWISE_COMPATIBILITY_DATABASE: PairwiseCompatibilityRecord[] = [
  // 1. PMEGP + CGTMSE (Verified Combinable)
  {
    schemeA: 'PMEGP',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'PMEGP provides non-repayable capital subsidy (up to 35%), while CGTMSE provides credit guarantee (up to 85%) to the bank so they disburse the remaining term loan without demanding third-party land or residential mortgage collateral.',
    ruleSource: 'KVIC Operational Guidelines Para 14.3 & MoMSME Circular 2022/CGTMSE',
    verifiedDate: '2025-02-15'
  },
  // 2. PMEGP + STANDUP_INDIA (Cannot Combine - Dual Central Greenfield Subsidy)
  {
    schemeA: 'PMEGP',
    schemeB: 'STANDUP_INDIA',
    status: 'CANNOT_COMBINE',
    reason: 'Both schemes are Central Government flagship greenfield setups. Claiming simultaneous central capital subsidies on the exact same plant machinery is strictly prohibited under anti-double dipping regulations.',
    ruleSource: 'MoMSME Circular No. 12/2023 & Stand-Up India Guidelines Sec 3.1',
    statutoryWarning: 'Applying for both simultaneously will result in automatic rejection during Task Force or Bank appraisal.',
    verifiedDate: '2025-02-10'
  },
  // 3. PMEGP + PMFME (Cannot Combine - Duplicate Food Machinery Subsidy)
  {
    schemeA: 'PMEGP',
    schemeB: 'PMFME',
    status: 'CANNOT_COMBINE',
    reason: 'Both provide 35% capital subsidy on food processing machinery. Government rules mandate choosing PMFME for dedicated agro-food units (higher FSSAI/ODOP support) or PMEGP for general manufacturing.',
    ruleSource: 'MoFPI PMFME Operational Guidelines Sec 4.2',
    statutoryWarning: 'Both draw from Central Ministry capital subsidy budgets; duplicate asset claims are blocked via Aadhaar/PAN tracking.',
    verifiedDate: '2025-02-12'
  },
  // 4. PM_VISHWAKARMA + MUDRA_LOAN (Verified Combinable - Stepped Growth Ladder)
  {
    schemeA: 'PM_VISHWAKARMA',
    schemeB: 'MUDRA_LOAN',
    status: 'CAN_COMBINE',
    reason: 'PM Vishwakarma provides ₹15,000 toolkit voucher + ₹1 Lakh at 5% concessional rate. Once repaid on time, the enterprise can legally graduate to MUDRA Kishore (up to ₹5L) or Tarun (up to ₹10L) for commercial scaling.',
    ruleSource: 'MoMSME PM Vishwakarma Stepped Graduation Framework 2024',
    verifiedDate: '2025-02-18'
  },
  // 5. PM_VISHWAKARMA + PMEGP (Cannot Combine simultaneously)
  {
    schemeA: 'PM_VISHWAKARMA',
    schemeB: 'PMEGP',
    status: 'CANNOT_COMBINE',
    reason: 'Artisans with an active subsidized tranche under PM Vishwakarma cannot simultaneously open a new PMEGP enterprise loan until the PM Vishwakarma loan is fully serviced or upgraded.',
    ruleSource: 'KVIC Circular KVIC/PMEGP/Vishwakarma-Convergence/2024',
    statutoryWarning: 'You must complete and close or formally transition your artisan loan before seeking ₹50L PMEGP industrial funding.',
    verifiedDate: '2025-02-18'
  },
  // 6. STANDUP_INDIA + CGTMSE (Verified Combinable)
  {
    schemeA: 'STANDUP_INDIA',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'Stand-Up India composite loans (₹10L - ₹1 Cr) utilize Credit Guarantee Scheme for Stand Up India (CGFSI) / CGTMSE cover so banks cannot ask for collateral from SC/ST and Women borrowers.',
    ruleSource: 'Department of Financial Services (DFS) Stand-Up India Master Circular',
    verifiedDate: '2025-02-10'
  },
  // 7. PMFME + CGTMSE (Verified Combinable)
  {
    schemeA: 'PMFME',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'PMFME 35% capital subsidy is credited to loan principal, and the commercial bank term loan component is fully eligible for CGTMSE collateral-free guarantee cover.',
    ruleSource: 'MoFPI PMFME Credit Linkage Circular No. 8/2023',
    verifiedDate: '2025-02-12'
  },
  // 8. MMUY_BIHAR + PMEGP (Cannot Combine - Central vs State Grant Exclusivity)
  {
    schemeA: 'MMUY_BIHAR',
    schemeB: 'PMEGP',
    status: 'CANNOT_COMBINE',
    reason: 'Bihar Mukhyamantri Udyami Yojana gives 50% state grant (₹5 Lakhs). Under State Industries Dept rules, beneficiaries cannot claim PMEGP central margin money for the same machinery establishment.',
    ruleSource: 'Bihar Dept of Industries MMUY Scheme Guidelines Clause 6.4',
    statutoryWarning: 'State audit checks Aadhaar records against KVIC portal to prevent double-subsidy.',
    verifiedDate: '2025-02-14'
  },
  // 9. MMUY_BIHAR + CGTMSE (Verified Combinable)
  {
    schemeA: 'MMUY_BIHAR',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'The ₹5 Lakh loan portion or supplementary bank working capital credit under MMUY can be secured through CGTMSE coverage.',
    ruleSource: 'SLBC Bihar MSME Resolution 2024',
    verifiedDate: '2025-02-14'
  },
  // 10. NEEDS_TN + CGTMSE (Verified Combinable)
  {
    schemeA: 'NEEDS_TN',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'Tamil Nadu NEEDS term loans issued by TIIC or commercial banks are eligible for CGTMSE collateral-free guarantee cover up to ₹5 Crores.',
    ruleSource: 'Tamil Nadu MSME Dept G.O. Ms. No. 42',
    verifiedDate: '2025-02-17'
  },
  // 11. NEEDS_TN + PMEGP (Cannot Combine - State vs Central Capital Subsidy)
  {
    schemeA: 'NEEDS_TN',
    schemeB: 'PMEGP',
    status: 'CANNOT_COMBINE',
    reason: 'Entrepreneurs cannot stack NEEDS 25% state subsidy (up to ₹75L) with PMEGP 35% central subsidy on the same unit. NEEDS is superior for larger projects (>₹50L).',
    ruleSource: 'TIIC Operational Policy Sec 11',
    statutoryWarning: 'Choose NEEDS if project cost is ₹50L to ₹5 Cr; choose PMEGP for projects under ₹50L.',
    verifiedDate: '2025-02-17'
  },
  // 12. SCLCSS_SCST + CGTMSE (Verified Combinable)
  {
    schemeA: 'SCLCSS_SCST',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'SC/ST MSEs obtain 25% upfront capital subsidy for technology upgradation and secure the underlying term loan via CGTMSE guarantee without collateral.',
    ruleSource: 'National SC-ST Hub (NSSH) Operational Guidelines Para 5',
    verifiedDate: '2025-02-15'
  },
  // 13. SCLCSS_SCST + PMEGP (Cannot Combine - Dual Central Tech Subsidy)
  {
    schemeA: 'SCLCSS_SCST',
    schemeB: 'PMEGP',
    status: 'CANNOT_COMBINE',
    reason: 'Dual central capital subsidy on the same plant machinery is prohibited. SCLCSS is meant for machinery upgradation, while PMEGP is for greenfield startups.',
    ruleSource: 'MoMSME Circular No. 5/2021',
    statutoryWarning: 'SCLCSS cannot be combined with PMEGP on the same asset purchase invoice.',
    verifiedDate: '2025-02-15'
  },
  // 14. TREAD_WOMEN + PMEGP (Cannot Combine)
  {
    schemeA: 'TREAD_WOMEN',
    schemeB: 'PMEGP',
    status: 'CANNOT_COMBINE',
    reason: 'TREAD central grant (30%) cannot be clubbed with PMEGP margin money subsidy.',
    ruleSource: 'MSME-DI Guidelines on Women Self-Help Schemes',
    verifiedDate: '2025-02-11'
  },
  // 15. TREAD_WOMEN + CGTMSE (Verified Combinable)
  {
    schemeA: 'TREAD_WOMEN',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'Bank loan component of TREAD is covered under CGTMSE guarantee.',
    ruleSource: 'MoMSME TREAD Manual',
    verifiedDate: '2025-02-11'
  },
  // 16. MUDRA_LOAN + CGTMSE (Verified Combinable - Credit guarantee under CGFMU / CGTMSE)
  {
    schemeA: 'MUDRA_LOAN',
    schemeB: 'CGTMSE',
    status: 'CAN_COMBINE',
    reason: 'MUDRA loans are inherently backed by Credit Guarantee Fund for Micro Units (CGFMU) and CGTMSE, allowing banks to issue loans up to ₹20 Lakhs with 0 collateral.',
    ruleSource: 'MUDRA Master Circular & DFS Directives',
    verifiedDate: '2025-02-20'
  },
  // 17. PMFME + MUDRA_LOAN (Requires Verification - Conditional Working Capital Linkage)
  {
    schemeA: 'PMFME',
    schemeB: 'MUDRA_LOAN',
    status: 'REQUIRES_VERIFICATION',
    reason: 'PMFME provides capital subsidy for plant and machinery. Financing working capital separately via MUDRA requires bank branch clearance to ensure no duplicate invoice financing.',
    ruleSource: 'MoFPI DRP Circular 2024',
    statutoryWarning: 'Working capital MUDRA loan is permitted only if clearly segregated from the machinery invoices covered under PMFME subsidy.',
    verifiedDate: '2025-02-12'
  },
  // 18. PMEGP + MUDRA_LOAN (Cannot Combine for Initial Setup)
  {
    schemeA: 'PMEGP',
    schemeB: 'MUDRA_LOAN',
    status: 'CANNOT_COMBINE',
    reason: 'PMEGP already provides a composite term loan + working capital component. Applying for a separate MUDRA loan for the same initial project setup is considered duplicate financing.',
    ruleSource: 'RBI Master Directions on Priority Sector Lending',
    statutoryWarning: 'Banks will reject concurrent PMEGP and MUDRA applications for the same greenfield business.',
    verifiedDate: '2025-02-15'
  }
];

/**
 * Helper to query pairwise compatibility between two schemes
 */
export function getPairwiseCompatibility(codeA: string, codeB: string): PairwiseCompatibilityRecord {
  if (codeA === codeB) {
    return {
      schemeA: codeA,
      schemeB: codeB,
      status: 'CAN_COMBINE',
      reason: 'Same scheme.',
      ruleSource: 'Internal',
      verifiedDate: '2025-02-20'
    };
  }

  const match = PAIRWISE_COMPATIBILITY_DATABASE.find(
    rec =>
      (rec.schemeA === codeA && rec.schemeB === codeB) ||
      (rec.schemeA === codeB && rec.schemeB === codeA)
  );

  if (match) {
    return match;
  }

  // Strict anti-assumption safeguard for unverified pairs
  return {
    schemeA: codeA,
    schemeB: codeB,
    status: 'REQUIRES_VERIFICATION',
    reason: `No official bilateral combination circular found between ${codeA} and ${codeB}. Stacking multiple financial benefits requires written clearance from the District Industries Centre (DIC) and financing bank to avoid anti-double dipping disqualification.`,
    ruleSource: 'Statutory MSME Anti-Double Dipping Prerequisite Check',
    statutoryWarning: `Compatibility between ${codeA} and ${codeB} has NOT been officially verified by published gazette notifications. Do not commit funds until the bank Branch Manager or DIC General Manager confirms no policy conflict.`,
    verifiedDate: 'Unverified'
  };
}

/**
 * Evaluates the multi-scheme combination bundle for conflicts, unverified pairs, and synergy
 */
export function evaluateBundleCompatibility(schemeCodes: string[]): {
  status: SchemeCompatibilityStatus;
  reasons: string[];
  warnings: string[];
  conflictPairs: PairwiseCompatibilityRecord[];
  unverifiedPairs: PairwiseCompatibilityRecord[];
  combinablePairs: PairwiseCompatibilityRecord[];
} {
  const uniqueCodes = Array.from(new Set(schemeCodes));
  const reasons: string[] = [];
  const warnings: string[] = [];
  const conflictPairs: PairwiseCompatibilityRecord[] = [];
  const unverifiedPairs: PairwiseCompatibilityRecord[] = [];
  const combinablePairs: PairwiseCompatibilityRecord[] = [];

  if (uniqueCodes.length <= 1) {
    return {
      status: 'CAN_COMBINE',
      reasons: ['Single standalone scheme selected.'],
      warnings: [],
      conflictPairs: [],
      unverifiedPairs: [],
      combinablePairs: []
    };
  }

  for (let i = 0; i < uniqueCodes.length; i++) {
    for (let j = i + 1; j < uniqueCodes.length; j++) {
      const pair = getPairwiseCompatibility(uniqueCodes[i], uniqueCodes[j]);
      if (pair.status === 'CANNOT_COMBINE') {
        conflictPairs.push(pair);
        reasons.push(`❌ CONFLICT (${pair.schemeA} + ${pair.schemeB}): ${pair.reason}`);
        if (pair.statutoryWarning) warnings.push(pair.statutoryWarning);
      } else if (pair.status === 'REQUIRES_VERIFICATION') {
        unverifiedPairs.push(pair);
        reasons.push(`⚠️ REQUIRES VERIFICATION (${pair.schemeA} + ${pair.schemeB}): ${pair.reason}`);
        if (pair.statutoryWarning) warnings.push(pair.statutoryWarning);
      } else {
        combinablePairs.push(pair);
        reasons.push(`✅ SYNERGY (${pair.schemeA} + ${pair.schemeB}): ${pair.reason}`);
      }
    }
  }

  let finalStatus: SchemeCompatibilityStatus = 'CAN_COMBINE';
  if (conflictPairs.length > 0) {
    finalStatus = 'CANNOT_COMBINE';
  } else if (unverifiedPairs.length > 0) {
    finalStatus = 'REQUIRES_VERIFICATION';
  }

  return {
    status: finalStatus,
    reasons,
    warnings,
    conflictPairs,
    unverifiedPairs,
    combinablePairs
  };
}

/**
 * ------------------------------------------------------------------
 * 3. SUPPORT COVERAGE CALCULATOR
 * Calculates 6-dimensional coverage metrics:
 * Funding, Training, Equipment, Marketing, Mentorship, Registration
 * ------------------------------------------------------------------
 */
export function calculateSupportCoverage(
  schemeCodes: string[],
  profile: EntrepreneurProfile,
  verifiedSchemes: Scheme[]
): SupportCoverageMetrics {
  const targetProjectCost = profile.estimatedProjectCost || 1500000;
  const uniqueCodes = Array.from(new Set(schemeCodes));

  let maxLoanAccessible = 0;
  let maxSubsidyAccessible = 0;
  
  const trainingPrograms: string[] = [];
  const equipmentBenefits: string[] = [];
  const marketingBenefits: string[] = [];
  const mentorshipBenefits: string[] = [];
  const registrationBenefits: string[] = [];

  uniqueCodes.forEach(code => {
    const offerings = SCHEME_SUPPORT_OFFERINGS[code];
    const scheme = verifiedSchemes.find(s => s.code === code);

    if (offerings) {
      // 1. Funding (Loan & Subsidy)
      if (offerings.hasLoan && offerings.maxLoanAmount) {
        maxLoanAccessible = Math.max(maxLoanAccessible, offerings.maxLoanAmount);
      }
      if (offerings.hasSubsidy) {
        let subAmount = 0;
        if (scheme) {
          const rate = profile.isRuralArea
            ? (profile.isSpecialCategory ? scheme.subsidyRate.specialRural : scheme.subsidyRate.generalRural)
            : (profile.isSpecialCategory ? scheme.subsidyRate.specialUrban : scheme.subsidyRate.generalUrban);
          const calculatedSub = Math.round(targetProjectCost * (rate / 100));
          const subsidyCap = offerings.maxSubsidyAmount || scheme.maxFunding;
          subAmount = Math.min(subsidyCap, calculatedSub);
        } else if (offerings.maxSubsidyAmount) {
          subAmount = offerings.maxSubsidyAmount;
        }
        maxSubsidyAccessible = Math.max(maxSubsidyAccessible, subAmount);
      }

      // 2. Training
      if (offerings.hasTraining && offerings.trainingDetails) {
        trainingPrograms.push(`${code}: ${offerings.trainingDetails}`);
      }

      // 3. Equipment Support
      if (offerings.hasEquipmentSupport && offerings.equipmentDetails) {
        equipmentBenefits.push(`${code}: ${offerings.equipmentDetails}`);
      }

      // 4. Marketing Support
      if (offerings.hasMarketingSupport && offerings.marketingDetails) {
        marketingBenefits.push(`${code}: ${offerings.marketingDetails}`);
      }

      // 5. Mentorship
      if (offerings.hasMentorship && offerings.mentorshipDetails) {
        mentorshipBenefits.push(`${code}: ${offerings.mentorshipDetails}`);
      }

      // 6. Registration Support
      if (offerings.hasRegistrationSupport && offerings.registrationDetails) {
        registrationBenefits.push(`${code}: ${offerings.registrationDetails}`);
      }
    }
  });

  // Calculate percentages
  const fundingCoveragePercent = Math.min(100, Math.round(((maxLoanAccessible + maxSubsidyAccessible) / targetProjectCost) * 100));
  const trainingCoveragePercent = trainingPrograms.length > 0 ? 100 : 0;
  const equipmentCoveragePercent = equipmentBenefits.length > 0 ? 100 : 0;
  const marketingCoveragePercent = marketingBenefits.length > 0 ? 100 : 0;
  const mentorshipCoveragePercent = mentorshipBenefits.length > 0 ? 100 : 0;
  const registrationCoveragePercent = registrationBenefits.length > 0 ? 100 : 0;

  // Overall Holistic Support Score (0 to 100)
  const overallCoverageScore = Math.round(
    (fundingCoveragePercent * 0.35) +
    (trainingCoveragePercent * 0.15) +
    (equipmentCoveragePercent * 0.15) +
    (marketingCoveragePercent * 0.12) +
    (mentorshipCoveragePercent * 0.13) +
    (registrationCoveragePercent * 0.10)
  );

  return {
    fundingCoveragePercent,
    fundingDetails: `Total credit access up to ₹${(maxLoanAccessible / 100000).toFixed(1)}L with ₹${(maxSubsidyAccessible / 100000).toFixed(1)}L potential capital subsidy.`,
    maxLoanAccessible,
    maxSubsidyAccessible,

    trainingCoveragePercent,
    trainingDetails: trainingPrograms.length > 0
      ? `${trainingPrograms.length} structured skill/EDP module(s) included.`
      : 'No formal training program included in this combination.',
    trainingProgramsIncluded: trainingPrograms,

    equipmentCoveragePercent,
    equipmentDetails: equipmentBenefits.length > 0
      ? `${equipmentBenefits.length} equipment / machinery financing grant(s) included.`
      : 'No dedicated equipment subsidy.',
    equipmentBenefitsIncluded: equipmentBenefits,

    marketingCoveragePercent,
    marketingDetails: marketingBenefits.length > 0
      ? `${marketingBenefits.length} market linkage / ODOP / GeM channel(s) activated.`
      : 'No dedicated marketing support in this stack.',
    marketingBenefitsIncluded: marketingBenefits,

    mentorshipCoveragePercent,
    mentorshipDetails: mentorshipBenefits.length > 0
      ? `${mentorshipBenefits.length} mentorship & handholding agency linkage(s).`
      : 'Self-guided execution (no formal mentor assigned).',
    mentorshipBenefitsIncluded: mentorshipBenefits,

    registrationCoveragePercent,
    registrationDetails: registrationBenefits.length > 0
      ? 'Includes formal compliance onboarding & certificate issuance.'
      : 'Standard self-registration.',

    overallCoverageScore
  };
}

/**
 * ------------------------------------------------------------------
 * 4. SEQUENCED IMPLEMENTATION ROADMAP GENERATOR
 * Outputs strict, phased execution order:
 * Step 1: Complete Training & Skill Upgradation
 * Step 2: Apply for Business Registration & Compliance
 * Step 3: Apply for Core Funding Scheme & Subsidy
 * Step 4: Explore Equipment Support, Guarantee & Marketing Linkage
 * ------------------------------------------------------------------
 */
export function generateSequencedRoadmap(
  schemeCodes: string[],
  profile: EntrepreneurProfile,
  verifiedSchemes: Scheme[]
): SequencedRoadmapStep[] {
  const steps: SequencedRoadmapStep[] = [];
  let stepIndex = 1;

  const hasVishwakarma = schemeCodes.includes('PM_VISHWAKARMA');
  const hasPmegp = schemeCodes.includes('PMEGP');
  const hasPmfme = schemeCodes.includes('PMFME');
  const hasStandup = schemeCodes.includes('STANDUP_INDIA');
  const hasCgtmse = schemeCodes.includes('CGTMSE');
  const hasMudra = schemeCodes.includes('MUDRA_LOAN');
  const hasMmuy = schemeCodes.includes('MMUY_BIHAR');
  const hasNeeds = schemeCodes.includes('NEEDS_TN');
  const hasSclcss = schemeCodes.includes('SCLCSS_SCST');

  // STEP 1: TRAINING & SKILL PHASE
  if (hasVishwakarma) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Complete 5-7 Days Basic Skill Assessment & Training',
      description: 'Undergo certified trade training at nearest NSDC centre with ₹500/day daily stipend and unlock your ₹15,000 digital toolkit e-voucher.',
      authorityName: 'National Skill Development Corporation (NSDC) & CSC',
      timeframe: '5 - 7 Days',
      supportType: 'training',
      actionItems: [
        'Visit CSC with Aadhaar for biometric trade verification',
        'Attend mandatory 5-day hands-on training module',
        'Receive Skill Assessment Certificate and PM Vishwakarma ID'
      ]
    });
  } else if (hasMmuy) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Complete 2-Week Residential EDP Training',
      description: 'Attend mandatory business management and technical curriculum at designated DIET / Industries Dept training campus in Bihar.',
      authorityName: 'Department of Industries, Bihar',
      timeframe: '14 Days',
      supportType: 'training',
      actionItems: [
        'Obtain call letter following computerized lottery selection',
        'Complete 14-day residential EDP module with daily allowance',
        'Finalize Machinery DPR with technical professors'
      ]
    });
  } else if (hasNeeds) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Complete 1-Month EDI Entrepreneurship Training',
      description: 'Undergo comprehensive enterprise training at Entrepreneurship Development Institute (EDI Chennai) before loan sanction.',
      authorityName: 'EDI Tamil Nadu / DIC',
      timeframe: '25 Days',
      supportType: 'training',
      actionItems: [
        'Appear for DTFC District Committee interview',
        'Complete full-time entrepreneurship training curriculum',
        'Obtain EDI Certificate for TIIC bank forwarding'
      ]
    });
  } else if (hasPmfme) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Connect with District Resource Person (DRP) for Food Tech & Training',
      description: 'Engage free DRP mentor for food hygiene protocol, DPR preparation, and FSSAI standard operating procedures.',
      authorityName: 'State Nodal Agency (SNA) / DIC',
      timeframe: '5 - 7 Days',
      supportType: 'mentorship',
      actionItems: [
        'Schedule consultation with assigned District Resource Person',
        'Finalize ODOP product formulation and machinery specifications',
        'Obtain DRP recommendation sign-off on PMFME MIS portal'
      ]
    });
  } else {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Complete Mandatory EDP / Entrepreneurship Orientation',
      description: 'Complete 5 to 10 days Entrepreneurship Development Programme (EDP) online on KVIC/Udyami portal or at your local RSETI institute.',
      authorityName: 'RSETI / KVIC EDP Portal',
      timeframe: '5 - 10 Days',
      supportType: 'training',
      actionItems: [
        'Enroll in free EDP online portal or nearest RSETI center',
        'Complete project management and accounting modules',
        'Generate official EDP completion certificate'
      ]
    });
  }

  // STEP 2: BUSINESS REGISTRATION & COMPLIANCE
  const regActions: string[] = [
    'Register 100% free on udyamregistration.gov.in with Aadhaar & PAN',
    'Open dedicated Current Bank Account in enterprise commercial name'
  ];
  if (hasPmfme) regActions.push('Apply for FSSAI Basic / State Food Business License on FoSCoS portal');
  if (profile.socialCategory !== 'General') regActions.push('Ensure digital state caste certificate is ready for maximum subsidy claim');

  steps.push({
    stepNumber: stepIndex++,
    title: 'Apply for Udyam Business Registration & Statutory Clearances',
    description: 'Formalize your enterprise identity. MSME Udyam registration is mandatory for all credit subsidies, interest concessions, and government procurement preferences.',
    authorityName: 'Ministry of MSME (udyamregistration.gov.in) & FSSAI',
    timeframe: '2 - 4 Days',
    supportType: 'registration',
    actionItems: regActions
  });

  // STEP 3: APPLY FOR CORE FUNDING & SUBSIDY SCHEME
  if (hasPmegp) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Submit PMEGP Online Application on KVIC Portal for Capital Subsidy',
      description: 'Apply on kviconline.gov.in. District Task Force Committee (DTFC) reviews and forwards your proposal to your chosen bank branch for sanction.',
      authorityName: 'KVIC / District Task Force Committee (DTFC)',
      timeframe: '14 - 21 Days',
      supportType: 'subsidy',
      actionItems: [
        'Upload DPR, Machinery Quotations, Udyam Certificate, and Caste Proof',
        'Attend DTFC district interview clearance session',
        'Bank issues in-principle sanction and requests margin money deposit'
      ]
    });
  } else if (hasStandup) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Apply for Stand-Up India Composite Loan on Standupmitra.in',
      description: 'Submit greenfield proposal for composite term loan and working capital between ₹10 Lakhs and ₹1 Crore with SIDBI handholding.',
      authorityName: 'Scheduled Commercial Bank & SIDBI Mitra Desk',
      timeframe: '15 - 25 Days',
      supportType: 'loan',
      actionItems: [
        'Register as Ready Borrower on standupmitra.in',
        'Lead District Manager (LDM) facilitates preferred commercial bank branch',
        'Bank appraises composite loan under CGFSI collateral-free cover'
      ]
    });
  } else if (hasPmfme) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Submit PMFME 35% Capital Subsidy Loan Application on MoFPI MIS',
      description: 'Apply on pmfme.mofpi.gov.in. District Level Committee (DLC) headed by District Collector approves and routes to bank.',
      authorityName: 'Ministry of Food Processing Industries (MoFPI) & Partner Bank',
      timeframe: '14 - 21 Days',
      supportType: 'subsidy',
      actionItems: [
        'Submit food machinery proforma invoices on portal',
        'DLC clears 35% capital subsidy recommendation',
        'Bank disburses term loan and credits subsidy to escrow account'
      ]
    });
  } else if (hasVishwakarma) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Disburse PM Vishwakarma Tranche 1 Enterprise Credit (₹1 Lakh @ 5%)',
      description: 'Receive collateral-free credit tranche from participating commercial bank or RRB without processing fees.',
      authorityName: 'Public Sector Bank / RRB',
      timeframe: '7 - 10 Days',
      supportType: 'loan',
      actionItems: [
        'Sign concessional 5% loan agreement',
        'Disbursement directly into current bank account',
        'Adopt digital UPI transaction scanner to unlock ₹1,000 monthly digital cashbacks'
      ]
    });
  } else if (hasMudra) {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Apply for Collateral-Free MUDRA Loan on JanSamarth Portal',
      description: 'Apply digitally on jansamarth.in to secure in-principle digital sanction across 125+ lenders with zero margin money for Shishu.',
      authorityName: 'JanSamarth Portal & Lending Bank',
      timeframe: '5 - 7 Days',
      supportType: 'loan',
      actionItems: [
        'Select required MUDRA category (Shishu / Kishore / Tarun)',
        'Upload 6-month bank statement and machinery quotation',
        'Activate MUDRA RuPay card for flexible cash credit withdrawals'
      ]
    });
  } else {
    steps.push({
      stepNumber: stepIndex++,
      title: 'Submit Formal Institutional Loan & Subsidy Application',
      description: 'Submit project file to chosen commercial bank with verified Detailed Project Report (DPR).',
      authorityName: 'Financing Bank / DIC',
      timeframe: '10 - 15 Days',
      supportType: 'loan',
      actionItems: [
        'Present project financial model and revenue projections',
        'Execute bank hypothecation agreement'
      ]
    });
  }

  // STEP 4: EXPLORE EQUIPMENT SUPPORT, CREDIT GUARANTEE & MARKETING
  const step4Items: string[] = [];
  if (hasCgtmse) {
    step4Items.push('Instruct bank branch to tag loan file under CGTMSE portal for up to 85% collateral-free default guarantee cover');
  }
  if (hasVishwakarma) {
    step4Items.push('Redeem ₹15,000 digital toolkit e-voucher at certified tool vendor outlets');
    step4Items.push('List enterprise products on PM Vishwakarma national artisan directory and GeM portal');
  }
  if (hasPmfme) {
    step4Items.push('Integrate with One District One Product (ODOP) packaging and regional marketing federation');
  }
  if (hasSclcss) {
    step4Items.push('Claim 100% tender fee waiver and free exhibition stalls via National SC-ST Hub');
  }
  step4Items.push('Onboard on Government e-Marketplace (GeM) to access 25% mandatory public procurement tenders');

  steps.push({
    stepNumber: stepIndex++,
    title: 'Explore Equipment Grant, Credit Guarantee & Market Linkages',
    description: 'Activate collateral-free trust guarantees, procure subsidized machinery, and plug into public procurement markets and ODOP channels.',
    authorityName: 'CGTMSE Trust / GeM Portal / MoMSME',
    timeframe: '7 - 14 Days',
    supportType: 'equipment',
    actionItems: step4Items
  });

  return steps;
}

/**
 * ------------------------------------------------------------------
 * 5. COMPREHENSIVE SUPPORT PLAN EVALUATOR
 * Builds evaluated support plan object for any combination of schemes
 * ------------------------------------------------------------------
 */
export function evaluateSupportPlan(
  schemeCodes: string[],
  profile: EntrepreneurProfile,
  verifiedSchemes: Scheme[]
): EvaluatedSupportPlan {
  const bundleCompat = evaluateBundleCompatibility(schemeCodes);
  const coverage = calculateSupportCoverage(schemeCodes, profile, verifiedSchemes);
  const roadmap = generateSequencedRoadmap(schemeCodes, profile, verifiedSchemes);

  const matchedSchemes = schemeCodes
    .map(c => verifiedSchemes.find(s => s.code === c))
    .filter(Boolean) as Scheme[];

  // Compute blended interest rate and effective margin money
  let blendedInterestRate = 8.5;
  let effectiveMargin = 10;

  if (schemeCodes.includes('PM_VISHWAKARMA')) {
    blendedInterestRate = 5.0;
    effectiveMargin = 0;
  } else if (schemeCodes.includes('MMUY_BIHAR')) {
    blendedInterestRate = profile.gender === 'female' || profile.socialCategory === 'SC' || profile.socialCategory === 'ST' ? 0.0 : 1.0;
    effectiveMargin = 0;
  } else if (schemeCodes.includes('PMEGP') && schemeCodes.includes('CGTMSE')) {
    blendedInterestRate = 8.5;
    effectiveMargin = profile.isSpecialCategory ? 5 : 10;
  } else if (schemeCodes.includes('STANDUP_INDIA')) {
    blendedInterestRate = 8.75;
    effectiveMargin = 15;
  }

  // Titles & Strategies
  const title = matchedSchemes.length > 0
    ? matchedSchemes.map(s => s.code).join(' + ') + ' Synergistic Stack'
    : 'Custom Support Plan';

  const strategyName = `${matchedSchemes.map(s => s.category).slice(0, 2).join(' & ')} Integrated Support Architecture`;
  const tagline = `Combines ${coverage.trainingCoveragePercent > 0 ? 'Training, ' : ''}${coverage.fundingCoveragePercent > 0 ? 'Capital Funding, ' : ''}${coverage.equipmentCoveragePercent > 0 ? 'Equipment Grants, ' : ''}and ${coverage.marketingCoveragePercent > 0 ? 'Market Linkages' : 'Credit Guarantees'}.`;

  const recommendationRationale: string[] = [];
  const synergyHighlights: string[] = [];
  const keyRisksToWatch: string[] = [];

  if (bundleCompat.status === 'CAN_COMBINE') {
    recommendationRationale.push('100% Policy Compliant: No mutual exclusivity or duplicate capital subsidy violations.');
    recommendationRationale.push(`Holistic Support Score: ${coverage.overallCoverageScore}/100 across 6 support pillars.`);
    synergyHighlights.push(`Direct Capital Subsidy Potential: ₹${(coverage.maxSubsidyAccessible / 100000).toFixed(2)} Lakhs.`);
    synergyHighlights.push(`Maximum Collateral-Free Credit Line: ₹${(coverage.maxLoanAccessible / 100000).toFixed(2)} Lakhs.`);
    if (coverage.trainingCoveragePercent > 0) synergyHighlights.push('Pre-requisite EDP / technical skill training included to increase bank sanction probability.');
  } else if (bundleCompat.status === 'REQUIRES_VERIFICATION') {
    recommendationRationale.push('⚠️ Requires Bilateral Verification: Stacking permitted only with specific bank/DIC clearance.');
    keyRisksToWatch.push('Formal NOC required from DIC / Lead Bank Manager prior to submitting dual claims.');
    keyRisksToWatch.push(...bundleCompat.warnings);
  } else {
    recommendationRationale.push('❌ Statutory Incompatibility Detected: Central anti-double dipping conflict.');
    keyRisksToWatch.push(...bundleCompat.reasons.filter(r => r.startsWith('❌')));
    keyRisksToWatch.push(...bundleCompat.warnings);
  }

  const unverifiedWarning = bundleCompat.status === 'REQUIRES_VERIFICATION'
    ? bundleCompat.warnings[0] || 'Compatibility between these support schemes has not been officially verified in published central circulars. Confirm with your Lead District Manager before applying.'
    : undefined;

  const conflictWarning = bundleCompat.status === 'CANNOT_COMBINE'
    ? bundleCompat.reasons.find(r => r.startsWith('❌')) || 'This combination contains mutually exclusive subsidy claims.'
    : undefined;

  return {
    id: `plan-${schemeCodes.join('-')}`,
    title,
    strategyName,
    tagline,
    schemeCodes,
    schemes: matchedSchemes,
    compatibilityStatus: bundleCompat.status,
    compatibilityReason: bundleCompat.reasons[0] || 'Standard support plan.',
    unverifiedWarning,
    conflictWarning,
    coverage,
    blendedInterestRate,
    effectiveMarginMoneyPercent: effectiveMargin,
    isRecommendedBest: false,
    recommendationRank: 1,
    recommendationRationale,
    roadmap,
    synergyHighlights,
    keyRisksToWatch
  };
}

/**
 * ------------------------------------------------------------------
 * 6. GENERATE ALL CANDIDATE COMBINATIONS & RECOMMEND BEST PLAN
 * Analyzes candidate bundles and identifies the optimal, verified support plan
 * tailored to the entrepreneur's sector, stage, social category, and location.
 * ------------------------------------------------------------------
 */
export function optimizeSupportCombinations(
  profile: EntrepreneurProfile,
  verifiedSchemes: Scheme[]
): SchemeCombinationOptimization {
  // 1. Predefined standard synergy bundles
  const candidateBundles: {
    title: string;
    strategyName: string;
    codes: string[];
    priorityBoost: number;
  }[] = [
    // Bundle A: PMEGP + CGTMSE (Manufacturing & Services Capital Powerhouse)
    {
      title: 'PMEGP Capital Subsidy + CGTMSE Zero-Collateral Guarantee',
      strategyName: 'High-Capital Greenfield Manufacturing & Service Stacking',
      codes: ['PMEGP', 'CGTMSE'],
      priorityBoost: profile.sector === 'Manufacturing' || profile.sector === 'Service' ? 25 : 10
    },
    // Bundle B: PM Vishwakarma + MUDRA (Artisan & Crafts Ecosystem)
    {
      title: 'PM Vishwakarma Toolkit & Concessional Loan + MUDRA Growth Ladder',
      strategyName: 'Artisan & Traditional Craftsman Complete Growth Stack',
      codes: ['PM_VISHWAKARMA', 'MUDRA_LOAN'],
      priorityBoost: profile.sector === 'Artisan & Handicrafts' || profile.sector === 'Textiles & Handloom' ? 35 : 5
    },
    // Bundle C: PMFME + CGTMSE (Agro & Food Processing ODOP Stack)
    {
      title: 'PMFME 35% Capital Subsidy + ODOP Branding + CGTMSE Guarantee',
      strategyName: 'Agro & Micro Food Processing Formalization Stack',
      codes: ['PMFME', 'CGTMSE'],
      priorityBoost: profile.sector === 'Agro & Food Processing' ? 35 : 5
    },
    // Bundle D: Stand-Up India + CGTMSE (High-Value Women & SC/ST Venture)
    {
      title: 'Stand-Up India (Up to ₹1 Cr) + SIDBI Handholding + CGFSI Guarantee',
      strategyName: 'High-Value Greenfield Enterprise for Women & SC/ST',
      codes: ['STANDUP_INDIA', 'CGTMSE'],
      priorityBoost: (profile.gender === 'female' || profile.socialCategory === 'SC' || profile.socialCategory === 'ST') && profile.estimatedProjectCost >= 1000000 ? 30 : 0
    },
    // Bundle E: SCLCSS + CGTMSE (SC/ST Tech Upgradation Stack)
    {
      title: 'SCLCSS 25% Machinery Grant + NSSH Public Procurement Preference',
      strategyName: 'SC/ST Technology Upgradation & GeM Procurement Stack',
      codes: ['SCLCSS_SCST', 'CGTMSE'],
      priorityBoost: (profile.socialCategory === 'SC' || profile.socialCategory === 'ST') ? 25 : 0
    },
    // Bundle F: State Mukhyamantri Udyami Yojana (Bihar) + CGTMSE
    {
      title: 'MMUY Bihar (50% Grant + 0% Loan) + DIC Mentorship Stack',
      strategyName: 'Bihar State High-Grant Greenfield Setup',
      codes: ['MMUY_BIHAR', 'CGTMSE'],
      priorityBoost: profile.state === 'Bihar' ? 35 : 0
    },
    // Bundle G: NEEDS Tamil Nadu + CGTMSE
    {
      title: 'NEEDS Tamil Nadu (25% Subsidy + 3% Interest Subvention) + TIIC Credit',
      strategyName: 'Tamil Nadu Educated First-Gen Graduate Venture Stack',
      codes: ['NEEDS_TN', 'CGTMSE'],
      priorityBoost: profile.state === 'Tamil Nadu' ? 35 : 0
    }
  ];

  // Evaluate candidate plans
  const evaluatedPlans: EvaluatedSupportPlan[] = candidateBundles.map(bundle => {
    const plan = evaluateSupportPlan(bundle.codes, profile, verifiedSchemes);
    plan.title = bundle.title;
    plan.strategyName = bundle.strategyName;
    return plan;
  });

  // Filter only verified compatible plans for primary recommendation
  const validPlans = evaluatedPlans.filter(p => p.compatibilityStatus === 'CAN_COMBINE');

  // Sort valid plans by composite score (Holistic coverage + sector alignment priority boost)
  validPlans.sort((a, b) => {
    const bundleA = candidateBundles.find(c => (c.codes || []).join(',') === (a.schemeCodes || []).join(','));
    const bundleB = candidateBundles.find(c => (c.codes || []).join(',') === (b.schemeCodes || []).join(','));
    const boostA = bundleA ? bundleA.priorityBoost : 0;
    const boostB = bundleB ? bundleB.priorityBoost : 0;

    const totalScoreA = a.coverage.overallCoverageScore + boostA;
    const totalScoreB = b.coverage.overallCoverageScore + boostB;
    return totalScoreB - totalScoreA;
  });

  // Assign ranks
  validPlans.forEach((plan, idx) => {
    plan.recommendationRank = idx + 1;
    if (idx === 0) {
      plan.isRecommendedBest = true;
    }
  });

  const bestPlan = validPlans[0] || evaluatedPlans[0];

  // Build legacy SchemeCombinationOption for backward compatibility
  const legacyOptions: SchemeCombinationOption[] = validPlans.slice(0, 3).map(p => {
    const primary = p.schemes[0] || verifiedSchemes[0];
    const supporting = p.schemes.slice(1);
    return {
      title: p.title,
      strategyName: p.strategyName,
      primaryScheme: primary,
      supportingSchemes: supporting,
      totalSubsidyBenefit: p.coverage.maxSubsidyAccessible,
      totalLoanAccess: p.coverage.maxLoanAccessible,
      blendedInterestRate: p.blendedInterestRate,
      effectiveMarginMoney: p.effectiveMarginMoneyPercent,
      whyThisComboWorks: p.tagline + ' ' + p.compatibilityReason,
      stackingGuidelines: p.roadmap.map(r => `Step ${r.stepNumber}: ${r.title}`),
      conflictRisk: 'Zero Conflict'
    };
  });

  // Disallowed combinations catalog
  const incompatibleCatalog = PAIRWISE_COMPATIBILITY_DATABASE.filter(p => p.status === 'CANNOT_COMBINE').map(p => ({
    schemes: [p.schemeA, p.schemeB],
    conflictReason: p.reason,
    ruleSource: p.ruleSource
  }));

  return {
    recommendedCombinations: legacyOptions,
    incompatibleCombinations: incompatibleCatalog,
    bestRecommendedPlan: bestPlan,
    allEvaluatedPlans: evaluatedPlans
  };
}
