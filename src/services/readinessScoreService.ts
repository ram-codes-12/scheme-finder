import {
  EntrepreneurProfile,
  DocumentChecklist,
  ReadinessScoreResult,
  ReadinessDimensionDetail,
  PrioritizedActionItem
} from '../types';

/**
 * Calculates the comprehensive Application Readiness Score (0 to 100)
 * Evaluates:
 * 1. Profile completion
 * 2. Eligibility criteria completion
 * 3. Required documents availability
 * 4. Financial information completion & preparation
 * 5. Business information completion & preparation
 */
export function computeApplicationReadiness(profile: EntrepreneurProfile): ReadinessScoreResult {
  // =========================================================================
  // 1. PROFILE COMPLETION EVALUATION
  // =========================================================================
  const profileMissing: ReadinessDimensionDetail['missingItems'] = [];
  const profileCompleted: ReadinessDimensionDetail['completedItems'] = [];
  let profileEarned = 0;
  const profileTotal = 100;

  // Name (15 pts)
  if (profile.fullName && profile.fullName.trim().length > 2) {
    profileEarned += 15;
    profileCompleted.push({ id: 'full_name', title: 'Applicant Full Name', description: profile.fullName });
  } else {
    profileMissing.push({
      id: 'full_name',
      title: 'Applicant Full Name Missing',
      description: 'Enter your legal name as per Aadhaar & PAN card.',
      impact: 'Mandatory on all loan applications',
      fixAction: 'Enter full name in Profile'
    });
  }

  // Phone (15 pts)
  if (profile.phone && profile.phone.trim().length >= 10) {
    profileEarned += 15;
    profileCompleted.push({ id: 'phone', title: 'Aadhaar-Linked Mobile Number', description: profile.phone });
  } else {
    profileMissing.push({
      id: 'phone',
      title: 'Mobile Number Missing',
      description: 'Provide an active 10-digit mobile number linked to Aadhaar for OTP e-KYC.',
      impact: 'Required for portal verification & OTP dispatch',
      fixAction: 'Add mobile number in Profile'
    });
  }

  // Email (10 pts)
  if (profile.email && profile.email.includes('@')) {
    profileEarned += 10;
    profileCompleted.push({ id: 'email', title: 'Email Address', description: profile.email });
  } else {
    profileMissing.push({
      id: 'email',
      title: 'Email Address Missing',
      description: 'Provide a valid email to receive digital sanction letters and tracking alerts.',
      impact: 'Recommended for institutional communication',
      fixAction: 'Add email in Profile'
    });
  }

  // Location / Address (State, District, Pincode) (30 pts)
  let locationPoints = 0;
  if (profile.state && profile.state.trim().length > 0) locationPoints += 10;
  if (profile.district && profile.district.trim().length > 0) locationPoints += 10;
  if (profile.pincode && profile.pincode.trim().length === 6) locationPoints += 10;

  profileEarned += locationPoints;
  if (locationPoints === 30) {
    profileCompleted.push({
      id: 'location',
      title: 'Geographical Location & Jurisdiction',
      description: `${profile.district}, ${profile.state} (PIN: ${profile.pincode})`
    });
  } else {
    profileMissing.push({
      id: 'location',
      title: 'Complete Location & Pincode',
      description: 'Ensure State, District, and 6-digit Pincode are filled for local DIC mapping.',
      impact: 'Determines rural/urban subsidy slab and nearest DIC office',
      fixAction: 'Complete District & Pincode in Profile'
    });
  }

  // Demographics & Social Category (15 pts)
  if (profile.socialCategory && profile.gender) {
    profileEarned += 15;
    profileCompleted.push({
      id: 'demographics',
      title: 'Social Category & Gender',
      description: `${profile.socialCategory} • ${profile.gender}`
    });
  } else {
    profileMissing.push({
      id: 'demographics',
      title: 'Social Category or Gender Missing',
      description: 'Select your social category (SC/ST/OBC/Women/General) to unlock enhanced quotas.',
      impact: 'Special category applicants unlock 10% higher capital subsidy',
      fixAction: 'Select social category in Profile'
    });
  }

  // Qualification (15 pts)
  if (profile.qualification) {
    profileEarned += 15;
    profileCompleted.push({
      id: 'qualification',
      title: 'Educational Qualification Level',
      description: profile.qualification.replace('_', ' ').toUpperCase()
    });
  } else {
    profileMissing.push({
      id: 'qualification',
      title: 'Educational Qualification Missing',
      description: 'Specify your highest completed educational milestone.',
      impact: 'Required to determine project cost eligibility thresholds',
      fixAction: 'Select qualification in Profile'
    });
  }

  const profileScore = Math.min(100, Math.round((profileEarned / profileTotal) * 100));

  // =========================================================================
  // 2. REQUIRED DOCUMENTS AVAILABILITY EVALUATION
  // =========================================================================
  const docMissing: ReadinessDimensionDetail['missingItems'] = [];
  const docCompleted: ReadinessDimensionDetail['completedItems'] = [];
  let docEarned = 0;
  const docTotal = 100;

  const docs = profile.documents || ({} as DocumentChecklist);

  // Essential KYC: PAN Card (15 pts)
  if (docs.panCard) {
    docEarned += 15;
    docCompleted.push({ id: 'panCard', title: 'PAN Card Verified', description: 'Mandatory for bank loan and tax verification' });
  } else {
    docMissing.push({
      id: 'panCard',
      title: 'Add PAN Card Information',
      description: 'Individual or Enterprise PAN card is required by all member lending institutions.',
      impact: 'Mandatory for credit verification and Udyam linking',
      fixAction: 'Upload / Check PAN Card in Documents checklist',
      docKey: 'panCard'
    });
  }

  // Essential KYC: Aadhaar Card (15 pts)
  if (docs.aadhaarCard) {
    docEarned += 15;
    docCompleted.push({ id: 'aadhaarCard', title: 'Aadhaar Card Linked', description: 'Required for biometric e-KYC and DBT subsidy credit' });
  } else {
    docMissing.push({
      id: 'aadhaarCard',
      title: 'Add Aadhaar Card Information',
      description: 'Aadhaar card is mandatory for direct benefit transfer (DBT) capital subsidy.',
      impact: 'Mandatory for all central scheme portals',
      fixAction: 'Upload / Check Aadhaar Card in Documents checklist',
      docKey: 'aadhaarCard'
    });
  }

  // Active Bank Account & 6 Months Statement (20 pts)
  let bankDocPoints = 0;
  if (docs.bankAccountActive) bankDocPoints += 10;
  if (docs.bankStatement6Months) bankDocPoints += 10;
  docEarned += bankDocPoints;

  if (docs.bankAccountActive && docs.bankStatement6Months) {
    docCompleted.push({ id: 'bankDocs', title: 'Active Bank Account & 6-Month Statement', description: 'Banking history verified for credit assessment' });
  } else {
    if (!docs.bankStatement6Months) {
      docMissing.push({
        id: 'bankStatement6Months',
        title: 'Upload 6 Months Bank Statement',
        description: 'Provide verified 6-month continuous bank account statement with stamp or digital e-statement.',
        impact: 'Required by bank managers for assessing cash turnover & creditworthiness',
        fixAction: 'Provide bank statement in Documents checklist',
        docKey: 'bankStatement6Months'
      });
    }
    if (!docs.bankAccountActive) {
      docMissing.push({
        id: 'bankAccountActive',
        title: 'Active Commercial Bank Account',
        description: 'A functioning savings or current account in a scheduled commercial bank or RRB.',
        impact: 'Required for loan disbursement and margin deposit',
        fixAction: 'Confirm active bank account in Documents checklist',
        docKey: 'bankAccountActive'
      });
    }
  }

  // Udyam MSME Registration (15 pts)
  if (docs.udyamRegistration) {
    docEarned += 15;
    docCompleted.push({ id: 'udyamRegistration', title: 'Udyam MSME Registration Certificate', description: 'Official Ministry of MSME statutory registration' });
  } else {
    docMissing.push({
      id: 'udyamRegistration',
      title: 'Complete Udyam Business Registration',
      description: 'Obtain free Udyam MSME certificate from udyamregistration.gov.in using Aadhaar & PAN.',
      impact: 'Prerequisite for PMEGP, CGTMSE zero collateral, and priority sector lending',
      fixAction: 'Register on Udyam and mark verified',
      docKey: 'udyamRegistration'
    });
  }

  // Detailed Project Report (DPR) (15 pts)
  if (docs.projectReportDPR) {
    docEarned += 15;
    docCompleted.push({ id: 'projectReportDPR', title: 'Detailed Project Report (DPR)', description: '3-year financial model, machinery quotes & cash flow projections' });
  } else {
    docMissing.push({
      id: 'projectReportDPR',
      title: 'Prepare Detailed Project Report (DPR)',
      description: 'Prepare a technical-financial DPR detailing machinery costs, raw materials, 3-year projected profit & loss, and debt service coverage ratio (DSCR).',
      impact: 'Mandatory for bank loan appraisal above ₹5 Lakhs',
      fixAction: 'Generate / Check DPR in Documents checklist',
      docKey: 'projectReportDPR'
    });
  }

  // Land / Rent / Lease Agreement (10 pts)
  if (docs.landOrRentAgreement) {
    docEarned += 10;
    docCompleted.push({ id: 'landOrRentAgreement', title: 'Premises Proof / Rent Agreement', description: 'Electricity bill / lease agreement for commercial premises' });
  } else {
    docMissing.push({
      id: 'landOrRentAgreement',
      title: 'Add Proof of Business Premises (Rent/Ownership)',
      description: 'Registered lease deed, rent agreement (min 3 years), or property tax receipt for factory/shop.',
      impact: 'Required for physical bank inspection and municipal licensing',
      fixAction: 'Provide lease/rent proof in Documents checklist',
      docKey: 'landOrRentAgreement'
    });
  }

  // Category / Skill / Tax Documents (10 pts)
  let conditionalEarned = 0;
  const isSpecialCategory =
    profile.socialCategory === 'SC' ||
    profile.socialCategory === 'ST' ||
    profile.socialCategory === 'OBC' ||
    profile.socialCategory === 'Minority' ||
    profile.socialCategory === 'Differently-Abled (PwD)';

  if (isSpecialCategory) {
    if (docs.casteCertificate) {
      conditionalEarned += 10;
      docCompleted.push({ id: 'casteCertificate', title: 'Caste / Community Certificate', description: 'e-District verified certificate for special category quota' });
    } else {
      docMissing.push({
        id: 'casteCertificate',
        title: 'Add Digital Caste / Community Certificate',
        description: 'Upload state government verified caste certificate to claim 25% - 35% higher subsidy rates.',
        impact: 'Unlocks ₹5-15 Lakh higher subsidy and lower 5% promoter margin',
        fixAction: 'Upload Caste Certificate in Documents checklist',
        docKey: 'casteCertificate'
      });
    }
  } else {
    if (docs.skillTrainingCertificate || docs.gstRegistration || docs.itReturns2Years) {
      conditionalEarned += 10;
      docCompleted.push({ id: 'skillOrTax', title: 'Skill / Tax Compliance Certificates', description: 'EDP training certificate / GST / IT returns verified' });
    } else {
      conditionalEarned += 6;
      docMissing.push({
        id: 'skillTrainingCertificate',
        title: 'Skill / EDP Training Certificate (Optional)',
        description: '2-week EDP certificate from RSETI/NSDC or IT returns to strengthen bank appraisal.',
        impact: 'Accelerates loan sanction and waives pre-disbursement training',
        fixAction: 'Check EDP / Skill Training in Documents',
        docKey: 'skillTrainingCertificate'
      });
    }
  }
  docEarned += conditionalEarned;

  const documentScore = Math.min(100, Math.round((docEarned / docTotal) * 100));

  // =========================================================================
  // 3. ELIGIBILITY CRITERIA COMPLETION EVALUATION
  // =========================================================================
  const eligMissing: ReadinessDimensionDetail['missingItems'] = [];
  const eligCompleted: ReadinessDimensionDetail['completedItems'] = [];
  let eligEarned = 0;
  const eligTotal = 100;

  // Age Criteria (25 pts)
  if (profile.age >= 18 && profile.age <= 65) {
    eligEarned += 25;
    eligCompleted.push({ id: 'age_criteria', title: `Age Eligibility (${profile.age} yrs)`, description: 'Satisfies standard statutory applicant age requirement (18-65 years)' });
  } else if (profile.age < 18) {
    eligMissing.push({
      id: 'age_criteria',
      title: 'Applicant Below Minimum Age (18 Years)',
      description: 'Government entrepreneurship schemes require the primary borrower/proprietor to be at least 18 years old.',
      impact: 'Statutory bar — adult co-applicant or guardian proprietorship required',
      fixAction: 'Update applicant age or designate eligible adult promoter'
    });
  } else {
    eligEarned += 15;
    eligCompleted.push({ id: 'age_criteria', title: `Age Check (${profile.age} yrs)`, description: 'Senior entrepreneur — eligible under Mudra and CGTMSE with co-borrower' });
  }

  // Educational Criteria for Project Scale (25 pts)
  const projectCostVal = profile.estimatedProjectCost || profile.requestedLoanAmount || 0;
  const isEduEligible =
    projectCostVal <= 1000000 ||
    ['8th_pass', '10th_pass', '12th_pass', 'diploma_iti', 'graduate', 'post_graduate'].includes(profile.qualification);

  if (isEduEligible) {
    eligEarned += 25;
    eligCompleted.push({
      id: 'edu_criteria',
      title: 'Educational Qualification Norms Met',
      description: `For project cost ₹${(projectCostVal / 100000).toFixed(1)}L, qualification (${profile.qualification}) satisfies PMEGP 8th-pass norms`
    });
  } else {
    eligMissing.push({
      id: 'edu_criteria',
      title: '8th Standard Pass Certificate Required',
      description: 'For PMEGP projects exceeding ₹10 Lakhs in manufacturing or ₹5 Lakhs in service, minimum 8th class pass is statutory.',
      impact: 'Mandatory for PMEGP Task Force clearance above ₹10L',
      fixAction: 'Confirm 8th pass certificate or adjust project scale below ₹10 Lakhs'
    });
  }

  // Sector & Activity Suitability (20 pts)
  const negativeList = ['trading', 'retail', 'tobacco', 'meat', 'distillery'];
  const isNegative = profile.sector
    ? negativeList.some(term => (profile.sector || '').toLowerCase().includes(term) || (profile.subSector ? profile.subSector.toLowerCase().includes(term) : false))
    : false;

  if (profile.sector && !isNegative) {
    eligEarned += 20;
    eligCompleted.push({
      id: 'sector_eligibility',
      title: 'Eligible Economic Sector',
      description: `${profile.sector} is on the priority list for central capital subsidies`
    });
  } else if (profile.sector && isNegative) {
    eligEarned += 10;
    eligMissing.push({
      id: 'sector_eligibility',
      title: 'Pure Trading / Negative List Constraint',
      description: 'Direct retail and pure trading are restricted under PMEGP capital subsidy. Consider MUDRA Kishore or value-add processing.',
      impact: 'Ineligible for PMEGP subsidy, but eligible for MUDRA & CGTMSE credit',
      fixAction: 'Refine sector towards processing, value-addition, or service'
    });
  } else {
    eligMissing.push({
      id: 'sector_eligibility',
      title: 'Select Economic Sector',
      description: 'Choose your business sector (Manufacturing / Service / Agro-processing) to verify priority scheme alignment.',
      impact: 'Determines maximum subsidy cap and scheme suitability',
      fixAction: 'Select sector in Profile'
    });
  }

  // Location & Rural/Urban Demarcation (15 pts)
  if (profile.state && profile.district) {
    eligEarned += 15;
    eligCompleted.push({
      id: 'area_eligibility',
      title: 'Area & Population Classification',
      description: `${profile.isRuralArea ? 'Rural Area (Qualifies for 35% PMEGP subsidy)' : 'Urban Area (Qualifies for 25% PMEGP subsidy)'}`
    });
  } else {
    eligMissing.push({
      id: 'area_eligibility',
      title: 'State & District Verification Required',
      description: 'Specify project location to verify whether DIC or KVIC rural office has jurisdiction.',
      impact: 'Determines implementing agency and subsidy quota',
      fixAction: 'Set District in Profile'
    });
  }

  // Special Category Subsidies & Quota Alignment (15 pts)
  if (profile.socialCategory) {
    eligEarned += 15;
    eligCompleted.push({
      id: 'social_quota',
      title: 'Beneficiary Category Status Verified',
      description: `Assigned to ${profile.socialCategory} beneficiary classification`
    });
  }

  const eligibilityScore = Math.min(100, Math.round((eligEarned / eligTotal) * 100));

  // =========================================================================
  // 4. FINANCIAL INFORMATION COMPLETION & PREPARATION EVALUATION
  // =========================================================================
  const finMissing: ReadinessDimensionDetail['missingItems'] = [];
  const finCompleted: ReadinessDimensionDetail['completedItems'] = [];
  let finEarned = 0;
  const finTotal = 100;

  const cost = profile.estimatedProjectCost || 0;
  const ownMargin = profile.ownContributionAvailable || 0;
  const loanReq = profile.requestedLoanAmount || 0;
  const cibil = profile.creditScore || 0;

  // Estimated Project Cost Provided (25 pts)
  if (cost > 0) {
    finEarned += 25;
    finCompleted.push({
      id: 'project_cost',
      title: 'Total Project Cost Defined',
      description: `₹${cost.toLocaleString('en-IN')} estimated across machinery, shed, and working capital`
    });
  } else {
    finMissing.push({
      id: 'project_cost',
      title: 'Confirm Total Project Cost & Funding Requirement',
      description: 'Specify total capital expenditure including machinery quotations, electrification, and initial working capital cycle.',
      impact: 'Prerequisite for determining loan amount and subsidy calculation',
      fixAction: 'Set Estimated Project Cost in Financial profile'
    });
  }

  // Promoter Own Margin Money (25 pts)
  const minRequiredMarginPercent = isSpecialCategory ? 5 : 10;
  const minRequiredMarginINR = Math.round(cost * (minRequiredMarginPercent / 100));
  const currentMarginPercent = cost > 0 ? (ownMargin / cost) * 100 : 0;

  if (cost > 0 && currentMarginPercent >= minRequiredMarginPercent) {
    finEarned += 25;
    finCompleted.push({
      id: 'margin_money',
      title: 'Promoter Margin Money Satisfied',
      description: `₹${ownMargin.toLocaleString('en-IN')} (${currentMarginPercent.toFixed(1)}%) exceeds required ${minRequiredMarginPercent}% norm`
    });
  } else if (cost > 0 && ownMargin > 0) {
    finEarned += 12;
    finMissing.push({
      id: 'margin_money',
      title: `Mobilize Promoter Margin (Minimum ${minRequiredMarginPercent}% = ₹${minRequiredMarginINR.toLocaleString('en-IN')})`,
      description: `Banks mandate at least ${minRequiredMarginPercent}% promoter equity in bank account before loan disbursement. Currently ₹${ownMargin.toLocaleString('en-IN')} is allocated.`,
      impact: 'Bank credit sanction condition precedent',
      fixAction: 'Increase Own Contribution in Financial profile'
    });
  } else {
    finMissing.push({
      id: 'margin_money',
      title: `Promoter Own Contribution Missing (Need min ₹${(cost > 0 ? minRequiredMarginINR : 50000).toLocaleString('en-IN')})`,
      description: `You must demonstrate at least ${minRequiredMarginPercent}% equity margin money to qualify for government interest subvention or capital subsidies.`,
      impact: 'Without promoter margin, loan applications are immediately rejected by banks',
      fixAction: 'Specify available own funds in Financial profile'
    });
  }

  // Requested Loan Amount Specified & Aligned (15 pts)
  if (loanReq > 0) {
    finEarned += 15;
    finCompleted.push({
      id: 'loan_amount',
      title: 'Target Loan Amount Specified',
      description: `₹${loanReq.toLocaleString('en-IN')} requested for ${profile.fundingPurpose || 'Machinery & Working Capital'}`
    });
  } else {
    finMissing.push({
      id: 'loan_amount',
      title: 'Confirm Loan Funding Requirement',
      description: 'Specify the exact bank term loan + cash credit requirement needed from the lender.',
      impact: 'Required to match specific scheme thresholds (e.g. MUDRA vs PMEGP)',
      fixAction: 'Enter requested loan amount in Financial profile'
    });
  }

  // Credit / CIBIL Score Readiness (20 pts)
  if (cibil >= 700) {
    finEarned += 20;
    finCompleted.push({
      id: 'credit_score',
      title: `Excellent Credit Score (${cibil})`,
      description: 'High creditworthiness — fast track approval with low interest markup'
    });
  } else if (cibil >= 620) {
    finEarned += 15;
    finCompleted.push({
      id: 'credit_score',
      title: `Acceptable Credit Score (${cibil})`,
      description: 'Satisfies standard commercial bank underwriting threshold (≥600-650)'
    });
  } else if (cibil > 0) {
    finEarned += 5;
    finMissing.push({
      id: 'credit_score',
      title: `Address Sub-Prime Credit Score (${cibil})`,
      description: 'Credit score is below 620. Clear overdue micro-loans or dispute erroneous CIBIL entries to prevent automated bank rejection.',
      impact: 'Primary reason for private and public sector loan application rejections',
      fixAction: 'Review credit history or consider CGTMSE guaranteed lending'
    });
  } else {
    finMissing.push({
      id: 'credit_score',
      title: 'Provide Estimated Credit / CIBIL Score',
      description: 'Enter your approximate credit bureau score (e.g. 720). For new-to-credit borrowers, enter 0 to trigger New Borrower norms.',
      impact: 'Allows risk calibration and recommendations for collateral-free guarantees',
      fixAction: 'Enter credit score in Financial profile'
    });
  }

  // Banking Documentation & Cash Flow Track (15 pts)
  if (docs.bankStatement6Months && docs.bankAccountActive) {
    finEarned += 15;
    finCompleted.push({
      id: 'banking_track',
      title: 'Banking Track Record Documented',
      description: '6-month statement demonstrates active cash operations'
    });
  } else {
    finMissing.push({
      id: 'banking_track',
      title: 'Bank Statement Evidence for Cash Flow',
      description: 'Provide certified 6 months bank statement showing average quarterly balances.',
      impact: 'Required by branch credit managers to assess repayment ability',
      fixAction: 'Provide bank statement in Documents checklist',
      docKey: 'bankStatement6Months'
    });
  }

  const financialScore = Math.min(100, Math.round((finEarned / finTotal) * 100));

  // =========================================================================
  // 5. BUSINESS INFORMATION COMPLETION & PREPARATION EVALUATION
  // =========================================================================
  const bizMissing: ReadinessDimensionDetail['missingItems'] = [];
  const bizCompleted: ReadinessDimensionDetail['completedItems'] = [];
  let bizEarned = 0;
  const bizTotal = 100;

  // Business Name (20 pts)
  if (profile.businessName && profile.businessName.trim().length > 2) {
    bizEarned += 20;
    bizCompleted.push({
      id: 'biz_name',
      title: 'Business Enterprise Name',
      description: profile.businessName
    });
  } else {
    bizMissing.push({
      id: 'biz_name',
      title: 'Add Business / Trade Name',
      description: 'Provide the proposed or existing trade name of your enterprise.',
      impact: 'Mandatory on Udyam and loan applications',
      fixAction: 'Enter Business Name in Business profile'
    });
  }

  // Sector & Sub-sector (20 pts)
  if (profile.sector) {
    bizEarned += 20;
    bizCompleted.push({
      id: 'biz_sector',
      title: 'Business Sector & Activity',
      description: `${profile.sector} ${profile.subSector ? `• ${profile.subSector}` : ''}`
    });
  } else {
    bizMissing.push({
      id: 'biz_sector',
      title: 'Select Business Sector & Industry',
      description: 'Choose whether your enterprise is Manufacturing, Service, Agro-processing, or Artisanal.',
      impact: 'Directly impacts maximum permissible project cost (₹50L for Manufacturing vs ₹20L for Service)',
      fixAction: 'Select Sector in Business profile'
    });
  }

  // Legal Constitution / Entity Structure (20 pts)
  if (profile.businessType) {
    bizEarned += 20;
    bizCompleted.push({
      id: 'biz_type',
      title: 'Enterprise Legal Constitution',
      description: profile.businessType
    });
  } else {
    bizMissing.push({
      id: 'biz_type',
      title: 'Define Legal Business Structure',
      description: 'Select Proprietorship, Partnership, Private Limited, LLP, or SHG.',
      impact: 'Determines required constitutional documents (Partnership Deed, MOA/AOA)',
      fixAction: 'Select Business Structure in Business profile'
    });
  }

  // Enterprise Stage & Maturity (15 pts)
  if (profile.stage) {
    bizEarned += 15;
    bizCompleted.push({
      id: 'biz_stage',
      title: 'Enterprise Stage of Operation',
      description: profile.stage.replace('_', ' ').toUpperCase()
    });
  } else {
    bizMissing.push({
      id: 'biz_stage',
      title: 'Select Enterprise Lifecycle Stage',
      description: 'Indicate whether this is a greenfield new project, scaling an existing unit, or reviving a distressed unit.',
      impact: 'Differentiates greenfield schemes (PMEGP, Stand-Up India) from scaling schemes (MUDRA Kishore/Tarun)',
      fixAction: 'Select Stage in Business profile'
    });
  }

  // Business Formalization / Udyam Registration (15 pts)
  if (docs.udyamRegistration) {
    bizEarned += 15;
    bizCompleted.push({
      id: 'biz_udyam',
      title: 'Udyam MSME Formalization Complete',
      description: 'Officially registered as Micro/Small Enterprise'
    });
  } else {
    bizMissing.push({
      id: 'biz_udyam',
      title: 'Complete Business Registration (Udyam MSME)',
      description: 'Register the business formally on the Government of India Udyam portal to acquire official MSME recognition.',
      impact: 'Mandatory statutory prerequisite for government subsidy disbursement',
      fixAction: 'Register on udyamregistration.gov.in and mark verified',
      docKey: 'udyamRegistration'
    });
  }

  // Employment & Operational Metrics (10 pts)
  if (profile.employeesCount !== undefined && profile.employeesCount >= 0) {
    bizEarned += 10;
    bizCompleted.push({
      id: 'biz_metrics',
      title: 'Employment & Scale Metrics',
      description: `${profile.employeesCount} Employees • Annual Turnover: ₹${(profile.annualTurnover || 0).toLocaleString('en-IN')}`
    });
  } else {
    bizMissing.push({
      id: 'biz_metrics',
      title: 'Provide Employment & Turnover Estimates',
      description: 'Indicate proposed employment generation (direct + indirect workers). Higher job creation strengthens PMEGP Task Force scoring.',
      impact: 'PMEGP Task Force gives priority scoring to projects creating >5 local jobs',
      fixAction: 'Enter employee count in Business profile'
    });
  }

  const businessScore = Math.min(100, Math.round((bizEarned / bizTotal) * 100));

  // =========================================================================
  // OVERALL WEIGHTED READINESS SCORE (0 TO 100)
  // =========================================================================
  // Weights: Documents (30%), Financial (25%), Eligibility (20%), Business (15%), Profile (10%)
  const rawOverall =
    documentScore * 0.30 +
    financialScore * 0.25 +
    eligibilityScore * 0.20 +
    businessScore * 0.15 +
    profileScore * 0.10;

  const overallScore = Math.min(100, Math.max(0, Math.round(rawOverall)));

  // Status Badge Determination
  let statusBadge: ReadinessScoreResult['statusBadge'] = 'Ready to Apply';
  if (overallScore < 50) {
    statusBadge = 'Critical Preparation Required';
  } else if (overallScore < 75) {
    statusBadge = 'Minor Gaps (Action Needed)';
  } else {
    statusBadge = 'Ready to Apply';
  }

  // =========================================================================
  // PRIORITIZED ACTION CHECKLIST GENERATION
  // =========================================================================
  const prioritizedActions: PrioritizedActionItem[] = [];

  // Priority 1: PAN Card / Essential KYC
  if (!docs.panCard) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'High',
      category: 'Documents',
      title: 'Add PAN Information',
      action: 'Provide valid Individual or Enterprise PAN card number and mark verified.',
      whyItMatters: 'Mandatory by Reserve Bank of India (RBI) and Member Lending Institutions for tax compliance and credit bureau checks.',
      timeEstimate: '5 - 10 mins',
      impactScoreIncrease: 12,
      actionType: 'toggle_doc',
      docKey: 'panCard'
    });
  }

  // Priority 2: Udyam MSME Registration
  if (!docs.udyamRegistration) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'High',
      category: 'Business Preparation',
      title: 'Complete Business Registration (Udyam MSME)',
      action: 'Register at udyamregistration.gov.in (100% free government portal with instant e-certificate).',
      whyItMatters: 'Statutory prerequisite for PMEGP, Stand-Up India, CGTMSE zero collateral guarantee, and electricity tariff concessions.',
      timeEstimate: '15 mins',
      impactScoreIncrease: 15,
      actionType: 'external_link',
      externalUrl: 'https://udyamregistration.gov.in',
      docKey: 'udyamRegistration'
    });
  }

  // Priority 3: Confirm Project Cost & Funding Requirement
  if (!cost || cost <= 0 || !loanReq || loanReq <= 0) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'High',
      category: 'Financial Preparation',
      title: 'Confirm Funding Requirement & Project Cost',
      action: 'Define estimated plant, machinery, electrification, and working capital costs in your profile.',
      whyItMatters: 'Enables the engine to calculate exact subsidy entitlements and match loan brackets accurately.',
      timeEstimate: '10 mins',
      impactScoreIncrease: 14,
      actionType: 'edit_profile',
      targetField: 'financial'
    });
  }

  // Priority 4: Prepare Detailed Project Report (DPR)
  if (!docs.projectReportDPR) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'High',
      category: 'Documents',
      title: 'Prepare Detailed Project Report (DPR)',
      action: 'Create a 3-year financial model with cash flow, DSCR (>1.5), break-even analysis, and machinery quotations.',
      whyItMatters: 'Mandatory for bank loan appraisal above ₹5 Lakhs. 80% of loan delays are caused by incomplete DPRs.',
      timeEstimate: '1 - 2 days',
      impactScoreIncrease: 12,
      actionType: 'toggle_doc',
      docKey: 'projectReportDPR'
    });
  }

  // Priority 5: Mobilize Promoter Margin Money
  if (cost > 0 && currentMarginPercent < minRequiredMarginPercent) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'High',
      category: 'Financial Preparation',
      title: `Mobilize Promoter Margin Money (${minRequiredMarginPercent}% = ₹${minRequiredMarginINR.toLocaleString('en-IN')})`,
      action: `Ensure at least ₹${minRequiredMarginINR.toLocaleString('en-IN')} is deposited in applicant's bank account as proof of promoter equity.`,
      whyItMatters: 'Banks mandate proof of margin money before releasing first loan tranche.',
      timeEstimate: '3 - 5 days',
      impactScoreIncrease: 10,
      actionType: 'edit_profile',
      targetField: 'financial'
    });
  }

  // Priority 6: Upload 6 Months Bank Statement
  if (!docs.bankStatement6Months) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Medium',
      category: 'Documents',
      title: 'Upload 6 Months Bank Statement',
      action: 'Download stamped or digitally signed 6-month bank statement of your primary operating account.',
      whyItMatters: 'Bank managers assess average quarterly balance (AQB) and past debit/credit velocity to determine loan quantum.',
      timeEstimate: '15 mins',
      impactScoreIncrease: 8,
      actionType: 'toggle_doc',
      docKey: 'bankStatement6Months'
    });
  }

  // Priority 7: Aadhaar Card / e-KYC
  if (!docs.aadhaarCard) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Medium',
      category: 'Documents',
      title: 'Add Aadhaar Card Information',
      action: 'Ensure Aadhaar number is linked with mobile for OTP e-KYC on KVIC / Standup Mitra portals.',
      whyItMatters: 'Required for Direct Benefit Transfer (DBT) subsidy credit into your loan account.',
      timeEstimate: '5 mins',
      impactScoreIncrease: 8,
      actionType: 'toggle_doc',
      docKey: 'aadhaarCard'
    });
  }

  // Priority 8: Special Category / Caste Certificate (if applicable)
  if (isSpecialCategory && !docs.casteCertificate) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Medium',
      category: 'Documents',
      title: 'Obtain Digital Caste / Community Certificate',
      action: 'Obtain state e-District digitally signed caste certificate to prove special category eligibility.',
      whyItMatters: 'Unlocks 10% higher PMEGP subsidy (35% vs 25%) and reduces required promoter margin from 10% down to 5%.',
      timeEstimate: '7 - 14 days',
      impactScoreIncrease: 10,
      actionType: 'toggle_doc',
      docKey: 'casteCertificate'
    });
  }

  // Priority 9: Business Name & Legal Structure
  if (!profile.businessName || profile.businessName.trim().length <= 2) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Medium',
      category: 'Business Preparation',
      title: 'Add Trade Name & Legal Structure',
      action: 'Specify business name, activity details, and legal entity type (Proprietorship / Partnership / Pvt Ltd).',
      whyItMatters: 'Ensures application is filed under the appropriate entity type with the Registrar of Companies or DIC.',
      timeEstimate: '5 mins',
      impactScoreIncrease: 8,
      actionType: 'edit_profile',
      targetField: 'business'
    });
  }

  // Priority 10: Address Sub-Prime Credit Score (if low)
  if (cibil > 0 && cibil < 620) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Medium',
      category: 'Financial Preparation',
      title: `Rectify Low Credit Score (${cibil} CIBIL)`,
      action: 'Download detailed credit report, settle unresolved overdue micro-bills, and request correction of incorrect past defaults.',
      whyItMatters: 'A score above 650 prevents branch-level auto-rejection during credit underwriting.',
      timeEstimate: '30 - 45 days',
      impactScoreIncrease: 10,
      actionType: 'edit_profile',
      targetField: 'financial'
    });
  }

  // Priority 11: Premises Proof / Rent Agreement
  if (!docs.landOrRentAgreement) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Low',
      category: 'Documents',
      title: 'Execute Premises Lease / Rent Agreement',
      action: 'Secure a registered rent agreement (minimum 3-5 years) or title deed for the project location.',
      whyItMatters: 'Bank inspectors require confirmed physical premises before issuing sanction letter.',
      timeEstimate: '2 - 3 days',
      impactScoreIncrease: 6,
      actionType: 'toggle_doc',
      docKey: 'landOrRentAgreement'
    });
  }

  // Priority 12: Skill / EDP Training Certificate
  if (!docs.skillTrainingCertificate) {
    prioritizedActions.push({
      priorityNumber: prioritizedActions.length + 1,
      priorityLevel: 'Low',
      category: 'Eligibility',
      title: 'Complete Entrepreneurship Development (EDP) Training',
      action: 'Enroll in 10-day free online or offline EDP training via RSETI / NIESBUD / KVIC online portal.',
      whyItMatters: 'Mandatory completion is required prior to subsidy release. Pre-completing it speeds up disbursement by 4 weeks.',
      timeEstimate: '10 days',
      impactScoreIncrease: 6,
      actionType: 'toggle_doc',
      docKey: 'skillTrainingCertificate'
    });
  }

  // Legacy criticalActionItems array for backwards compatibility
  const criticalActionItems = prioritizedActions.slice(0, 5).map(item => ({
    title: item.title,
    priority: (item.priorityLevel === 'High' ? 'high' : item.priorityLevel === 'Medium' ? 'medium' : 'low') as 'high' | 'medium' | 'low',
    action: item.action,
    timeEstimate: item.timeEstimate
  }));

  // Missing Summary extraction
  const missingSummary = {
    documents: docMissing.map(m => m.title),
    eligibility: eligMissing.map(m => m.title),
    financial: finMissing.map(m => m.title),
    business: bizMissing.map(m => m.title)
  };

  return {
    overallScore,
    documentsScore: documentScore,
    eligibilityScore,
    financialScore,
    businessScore,
    profileScore,
    profileCompletenessScore: profileScore,
    documentScore,
    financialReadinessScore: financialScore,
    complianceScore: businessScore,
    dimensions: {
      documents: {
        name: 'Required Documents',
        score: documentScore,
        weight: 30,
        status: documentScore >= 80 ? 'Ready' : documentScore >= 50 ? 'Needs Attention' : 'Critical Gap',
        missingItems: docMissing,
        completedItems: docCompleted
      },
      eligibility: {
        name: 'Eligibility Criteria',
        score: eligibilityScore,
        weight: 20,
        status: eligibilityScore >= 80 ? 'Ready' : eligibilityScore >= 50 ? 'Needs Attention' : 'Critical Gap',
        missingItems: eligMissing,
        completedItems: eligCompleted
      },
      financial: {
        name: 'Financial Preparation',
        score: financialScore,
        weight: 25,
        status: financialScore >= 80 ? 'Ready' : financialScore >= 50 ? 'Needs Attention' : 'Critical Gap',
        missingItems: finMissing,
        completedItems: finCompleted
      },
      business: {
        name: 'Business Preparation',
        score: businessScore,
        weight: 15,
        status: businessScore >= 80 ? 'Ready' : businessScore >= 50 ? 'Needs Attention' : 'Critical Gap',
        missingItems: bizMissing,
        completedItems: bizCompleted
      },
      profile: {
        name: 'Profile Completion',
        score: profileScore,
        weight: 10,
        status: profileScore >= 80 ? 'Ready' : profileScore >= 50 ? 'Needs Attention' : 'Critical Gap',
        missingItems: profileMissing,
        completedItems: profileCompleted
      }
    },
    prioritizedActions,
    missingSummary,
    statusBadge,
    criticalActionItems
  };
}
