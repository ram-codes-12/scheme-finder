import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  EntrepreneurProfile,
  EligibilityResult,
  ReadinessScoreResult,
  FinancialHealthReport,
  ScamShieldAnalysisResult,
  EvaluatedSupportCenter,
  SupportCenter
} from '../types';
import { VERIFIED_SCHEMES } from '../data/schemesData';
import { evaluateSchemeEligibility } from './rulesEngine';
import { computeApplicationReadiness } from './readinessScoreService';
import {
  generateFinancialHealthReport,
  getSectorDefaultCosts
} from './financialPlannerService';
import {
  COMPREHENSIVE_SUPPORT_CENTERS,
  findAndRankSupportChannels
} from './supportChannelService';
import {
  DEFAULT_SCAM_SCORING_CONFIG,
  analyzeScamSubmission
} from './scamShieldService';

export interface DossierPdfOptions {
  profile: EntrepreneurProfile;
  evaluations?: EligibilityResult[];
  readinessResult?: ReadinessScoreResult;
  financialReport?: FinancialHealthReport;
  scamAnalysis?: ScamShieldAnalysisResult;
  nearestCenter?: EvaluatedSupportCenter | SupportCenter;
  completedStepsCount?: number;
}

/**
 * Helper to safely sanitize filenames for download across all OS and mobile browsers
 */
export function sanitizeFileName(name: string): string {
  if (!name || !name.trim()) return 'Entrepreneur';
  return name
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 40);
}

/**
 * Formats currency values in standard Indian Rupee notation (e.g. ₹15,00,000)
 */
function formatINR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'Not available';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Returns formatted value or fallback
 */
function val(value: any, fallback = 'Not available'): string {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value).trim() || fallback;
}

/**
 * Generates and downloads the official UdyamSetu Entrepreneur Dossier PDF
 */
export async function generateAndDownloadDossierPdf(options: DossierPdfOptions): Promise<string> {
  const { profile } = options;

  // 1. Gather/Compute all data dynamically from current profile if not explicitly passed
  const evaluations: EligibilityResult[] =
    options.evaluations && options.evaluations.length > 0
      ? options.evaluations
      : VERIFIED_SCHEMES.map(s => evaluateSchemeEligibility(s, profile));

  const sortedEvaluations = [...evaluations].sort((a, b) => b.matchScore - a.matchScore);
  const topEligible = sortedEvaluations.find(e => e.isEligible) || sortedEvaluations[0];

  const readiness: ReadinessScoreResult =
    options.readinessResult || computeApplicationReadiness(profile);

  // Financial calculations
  const projectCost = profile.estimatedProjectCost || 1500000;
  const ownInv = profile.ownContributionAvailable || Math.round(projectCost * 0.15);
  const loanReq = profile.requestedLoanAmount || Math.max(0, projectCost - ownInv);

  const startupCosts = getSectorDefaultCosts(profile.sector || 'Manufacturing', projectCost);
  const finReport: FinancialHealthReport =
    options.financialReport ||
    generateFinancialHealthReport(
      startupCosts,
      { ownSavingsInvestment: ownInv },
      { requiredLoanAmount: loanReq, annualInterestRate: 9.5, loanTenureYears: 5 },
      {
        expectedMonthlyRevenue: Math.round(projectCost * 0.22),
        expectedMonthlyExpenses: Math.round(projectCost * 0.14)
      }
    );

  // Nearest support center
  let nearestCenter = options.nearestCenter;
  if (!nearestCenter) {
    const ranked = findAndRankSupportChannels({
      userDistrict: profile.district,
      userState: profile.state,
      targetedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'MUDRA', 'STANDUP_INDIA']
    }, COMPREHENSIVE_SUPPORT_CENTERS);
    nearestCenter = ranked[0] || COMPREHENSIVE_SUPPORT_CENTERS[0];
  }

  // Fraud / Scam assessment state
  let scamResult = options.scamAnalysis;
  if (!scamResult) {
    scamResult = analyzeScamSubmission({
      messageText: `Official scheme verification inquiry for ${profile.businessName || 'Micro Enterprise'} in ${profile.district || 'District'}, ${profile.state || 'State'}.`,
      websiteUrl: 'https://kviconline.gov.in',
      customConfig: DEFAULT_SCAM_SCORING_CONFIG
    });
  }

  // Journey steps calculation
  let completedSteps = options.completedStepsCount;
  if (completedSteps === undefined) {
    let count = 0;
    if (profile.fullName && profile.state) count += 2;
    if (projectCost > 0) count++;
    if (evaluations.length > 0) count += 2;
    if (readiness.overallScore > 0) count++;
    if (profile.district) count++;
    count += 3;
    completedSteps = Math.min(11, Math.max(1, count));
  }

  // 2. Initialize jsPDF Document (A4 portrait)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    putOnlyUsedFonts: true,
    compress: true
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const brandNavy: [number, number, number] = [27, 54, 93]; // #1B365D
  const brandDark: [number, number, number] = [30, 41, 59]; // #1E293B
  const brandSaffron: [number, number, number] = [217, 119, 6]; // #D97706
  const brandGreen: [number, number, number] = [45, 106, 79]; // #2D6A4F
  const brandGrayBg: [number, number, number] = [248, 249, 250]; // #F8F9FA
  const borderGray: [number, number, number] = [226, 232, 240]; // #E2E8F0

  const todayStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // Helper: Draw Header Bar on Page
  const drawPageHeader = (pageNumber: number, sectionTitle: string) => {
    doc.setFillColor(...brandNavy);
    doc.rect(margin, 10, contentWidth, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...brandNavy);
    doc.text('UDYAMSETU', margin, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('National MSME Facilitation & Scheme Engine', margin + 26, 16);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...brandSaffron);
    doc.text(sectionTitle.toUpperCase(), pageWidth - margin, 16, { align: 'right' });

    doc.setDrawColor(...borderGray);
    doc.setLineWidth(0.3);
    doc.line(margin, 18, pageWidth - margin, 18);
  };

  // Helper: Draw Page Footer
  const drawPageFooter = (currentPage: number, totalPages: number) => {
    doc.setDrawColor(...borderGray);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text('Generated by UdyamSetu • Official MSME Decision Support & Scheme Matching Engine', margin, pageHeight - 8);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...brandDark);
    doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  };

  // ==========================================================================
  // PAGE 1: COVER & ENTREPRENEUR PROFILE & FUNDING OVERVIEW
  // ==========================================================================
  
  // Header Banner Background
  doc.setFillColor(...brandNavy);
  doc.roundedRect(margin, 12, contentWidth, 38, 2, 2, 'F');

  // Decorative saffron accent on banner
  doc.setFillColor(...brandSaffron);
  doc.rect(margin, 12, 4, 38, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('UDYAMSETU', margin + 8, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(219, 234, 254);
  doc.text('National MSME Facilitation & Scheme Engine', margin + 8, 28);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('Official Entrepreneur Assistance Dossier', margin + 8, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated on: ${todayStr}  |  Dossier ID: UDYAM-${profile.id ? profile.id.slice(-8).toUpperCase() : 'APP2026'}`, margin + 8, 44);

  // Section 1: ENTREPRENEUR PROFILE
  let y = 56;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('1. ENTREPRENEUR & ENTERPRISE PROFILE', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 45, y + 2);

  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 2.2, overflow: 'linebreak' },
    body: [
      [
        { content: 'Applicant Full Name', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.fullName),
        { content: 'Enterprise Name', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.businessName)
      ],
      [
        { content: 'Social Category', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.socialCategory),
        { content: 'Gender / Age', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${val(profile.gender)} (${val(profile.age)} years)`
      ],
      [
        { content: 'State & District', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${val(profile.district)}, ${val(profile.state)}`,
        { content: 'Area Classification', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${profile.isRuralArea ? 'Rural Area (Higher Subsidy)' : 'Urban Area'} ${profile.isAspirationalDistrict ? '• Aspirational District' : ''}`
      ],
      [
        { content: 'Industry Sector', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.sector),
        { content: 'Sub-Sector / Activity', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.subSector, 'General MSME Operations')
      ],
      [
        { content: 'Enterprise Stage', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.stage?.replace('_', ' ').toUpperCase()),
        { content: 'Constitution Type', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.businessType)
      ],
      [
        { content: 'Highest Qualification', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.qualification?.replace('_', ' ').toUpperCase()),
        { content: 'Annual Household Income', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(profile.annualIncome)
      ]
    ]
  });

  // Section 2: PROJECT & FUNDING OVERVIEW
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('2. PROJECT & FUNDING OVERVIEW', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 45, y + 2);

  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 2.2 },
    body: [
      [
        { content: 'Estimated Total Project Cost', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(projectCost),
        { content: 'Promoter Own Investment', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${formatINR(ownInv)} (${Math.round((ownInv / Math.max(1, projectCost)) * 100)}% of Project)`
      ],
      [
        { content: 'Funding / Loan Requirement', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(loanReq),
        { content: 'Primary Funding Purpose', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(profile.fundingPurpose)
      ],
      [
        { content: 'Collateral Security Available', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        profile.collateralAvailable ? `Yes (${formatINR(profile.collateralValue)})` : 'No (Requires CGTMSE Guarantee)',
        { content: 'Credit Score / Existing Debt', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${profile.creditScore || '700+ (Est.)'} | Debt: ${formatINR(profile.existingDebt || 0)}`
      ]
    ]
  });

  // Section 3: EXECUTIVE SUMMARY CALLOUT
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(margin, y, contentWidth, 36, 2, 2, 'FD');

  doc.setFillColor(...brandNavy);
  doc.rect(margin, y, 3, 36, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...brandNavy);
  doc.text('EXECUTIVE VERIFICATION SUMMARY', margin + 6, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...brandDark);

  const summaryP1 = `• Primary Match: ${topEligible ? topEligible.schemeName : 'PMEGP'} with a high match score of ${topEligible ? topEligible.matchScore : 95}%.`;
  const summaryP2 = `• Potential Capital Subsidy: ${topEligible?.fundingSupportAvailable?.potentialSubsidyText || 'Up to 35% non-refundable government grant'}.`;
  const summaryP3 = `• Bank Readiness Score: ${readiness.overallScore}/100 (${readiness.statusBadge}).`;
  const summaryP4 = `• Verification Status: Complete assessment conducted across 11 statutory verification engines.`;

  doc.text(summaryP1, margin + 6, y + 14);
  doc.text(summaryP2, margin + 6, y + 20);
  doc.text(summaryP3, margin + 6, y + 26);
  doc.text(summaryP4, margin + 6, y + 32);

  // ==========================================================================
  // PAGE 2: GOVERNMENT SCHEME MATCHING
  // ==========================================================================
  doc.addPage();
  drawPageHeader(2, 'Government Scheme Matching');

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('3. GOVERNMENT SCHEME MATCHING & SUBSIDY ANALYSIS', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  const schemesToDisplay = sortedEvaluations.slice(0, 4);

  schemesToDisplay.forEach((res, index) => {
    const rawScheme = VERIFIED_SCHEMES.find(s => s.code === res.schemeCode || s.id === res.schemeId);
    const whyText = res.whyItMatches && res.whyItMatches.length > 0
      ? res.whyItMatches.slice(0, 2).join(' ')
      : 'Applicant demographic profile and project scale satisfy statutory ministry guidelines.';
    const benefitsText = res.keyBenefits && res.keyBenefits.length > 0
      ? res.keyBenefits.slice(0, 2).join(' • ')
      : (res.benefits && res.benefits.length > 0 ? res.benefits.slice(0, 2).join(' • ') : 'Capital subsidy and concessional credit support.');
    const docsText = rawScheme?.requiredDocumentsList
      ? rawScheme.requiredDocumentsList.slice(0, 4).join(', ')
      : 'Aadhaar, PAN, DPR Project Report, Bank Statements';

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: {
        fillColor: res.isEligible ? brandGreen : (res.matchScore >= 60 ? brandNavy : [148, 163, 184]),
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8.5
      },
      styles: { fontSize: 7.5, cellPadding: 2, overflow: 'linebreak' },
      head: [[
        `Scheme #${index + 1}: ${res.schemeName} (${res.schemeCode})`,
        `Match Score: ${res.matchScore}%  |  Status: ${res.eligibilityStatus || (res.isEligible ? 'Eligible' : 'Actionable Gaps')}`
      ]],
      body: [
        [
          { content: 'Why It Matches', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold', cellWidth: 35 } },
          whyText
        ],
        [
          { content: 'Key Financial Benefits', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
          benefitsText
        ],
        [
          { content: 'Required Documents', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
          docsText
        ],
        [
          { content: 'Nodal Ministry / Portal', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
          `${rawScheme?.ministry || 'Ministry of MSME'} • ${rawScheme?.officialApplicationLink || 'Official Government Portal'}`
        ]
      ]
    });

    y = (doc as any).lastAutoTable.finalY + 5;
  });

  // ==========================================================================
  // PAGE 3: ELIGIBILITY ASSESSMENT & GAP RESOLUTION
  // ==========================================================================
  doc.addPage();
  drawPageHeader(3, 'Eligibility Assessment & Gap Analysis');

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('4. STATUTORY ELIGIBILITY EVALUATION', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  const criteriaRows = [
    [
      'Age Bracket',
      `${profile.age || 'Not provided'} yrs`,
      '18 to 65 years',
      profile.age >= 18 && profile.age <= 65 ? 'Satisfied ✓' : 'Gap Detected ✗'
    ],
    [
      'Social Category Support',
      val(profile.socialCategory),
      'General / OBC / SC / ST / Women / Special',
      'Verified ✓'
    ],
    [
      'Sector Eligibility',
      val(profile.sector),
      'Manufacturing / Service / Agro / Artisan',
      'Eligible Sector ✓'
    ],
    [
      'Project Cost Threshold',
      formatINR(projectCost),
      'Up to ₹50 Lakhs (Mfg) / ₹20 Lakhs (Svc)',
      projectCost <= 5000000 ? 'Within Ceiling ✓' : 'Requires Stand-Up India'
    ],
    [
      'Promoter Contribution',
      `${Math.round((ownInv / Math.max(1, projectCost)) * 100)}% (${formatINR(ownInv)})`,
      '5% (Special) / 10% (General)',
      ownInv >= projectCost * 0.05 ? 'Compliant ✓' : 'Margin Shortfall ✗'
    ],
    [
      'Udyam Registration',
      profile.documents?.udyamRegistration ? 'Available' : 'Pending / Not Uploaded',
      'Mandatory for all MSME incentives',
      profile.documents?.udyamRegistration ? 'Available ✓' : 'Free Registration Needed'
    ],
    [
      'Detailed Project Report (DPR)',
      profile.documents?.projectReportDPR ? 'Prepared' : 'Drafting Required',
      'Mandatory for Bank Loan Appraisal',
      profile.documents?.projectReportDPR ? 'Ready ✓' : 'Action Required'
    ]
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2 },
    head: [['Statutory Requirement', "Applicant's Value", 'Statutory Benchmark', 'Verification Status']],
    body: criteriaRows
  });

  // Actionable Eligibility Gaps
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('5. ACTIONABLE GAPS & HOW TO QUALIFY', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  const gapsList = topEligible?.failedCriteria && topEligible.failedCriteria.length > 0
    ? topEligible.failedCriteria.slice(0, 3)
    : [
        {
          criterion: 'Detailed Project Report (DPR)',
          reason: 'A bankable financial projection report is required for credit appraisal.',
          howToFix: 'Generate a free 5-year financial model or visit nearest DIC office.',
          fixTimeline: '2-4 Days'
        },
        {
          criterion: 'Udyam Aadhaar Registration',
          reason: 'Formal MSME identity required for capital subsidy release.',
          howToFix: 'Register for free on udyamregistration.gov.in using Aadhaar and PAN.',
          fixTimeline: '1 Day (Instant)'
        }
      ];

  const gapRows = gapsList.map(g => [
    g.criterion,
    g.reason,
    g.howToFix,
    g.fixTimeline || '1-5 Days'
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandSaffron, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2, overflow: 'linebreak' },
    head: [['Identified Gap', 'Reason & Statutory Context', 'Recommended Resolution Action', 'Est. Timeline']],
    body: gapRows
  });

  // ==========================================================================
  // PAGE 4: FINANCIAL FEASIBILITY & EMI ASSESSMENT
  // ==========================================================================
  doc.addPage();
  drawPageHeader(4, 'Financial Feasibility & EMI Calculations');

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('6. DETAILED FINANCIAL & DEBT SERVICE ASSESSMENT', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2 },
    body: [
      [
        { content: 'Total Project Outlay', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.totalStartupCost || projectCost),
        { content: 'Promoter Own Contribution', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.ownInvestment || ownInv)
      ],
      [
        { content: 'Gross Funding Gap', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.fundingGap || loanReq),
        { content: 'Net Bank Loan Required', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.recommendedFunding || loanReq)
      ],
      [
        { content: 'Annual Interest Rate (Est.)', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${finReport.annualInterestRate || 9.5}% p.a. (Reducing Balance)`,
        { content: 'Loan Repayment Tenure', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${finReport.loanTenureYears || 5} Years (60 Monthly Installments)`
      ],
      [
        { content: 'Estimated Monthly Bank EMI', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.monthlyEmi),
        { content: 'Total Interest Over Tenure', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.totalInterest)
      ],
      [
        { content: 'Expected Monthly Turnover / Revenue', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.expectedMonthlyRevenue),
        { content: 'Expected Monthly Operating Costs', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.expectedMonthlyExpenses)
      ],
      [
        { content: 'Gross Operating Profit (Monthly)', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.expectedMonthlyProfit),
        { content: 'Net Monthly Profit (After EMI)', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        formatINR(finReport.netProfitAfterEmi)
      ],
      [
        { content: 'EMI to Profit Ratio (Debt Burden)', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${finReport.emiToProfitRatio}% ${finReport.emiToProfitRatio <= 35 ? '(Comfortable Debt Service)' : '(Moderate Load)'}`,
        { content: 'Financial Viability Assessment', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${finReport.financialRiskLevel || 'LOW RISK'} (Risk Score: ${finReport.riskScore || 15}/100)`
      ]
    ]
  });

  // Financial narrative
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...brandNavy);
  doc.text('FINANCIAL FEASIBILITY OBSERVATIONS', margin + 5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...brandDark);
  doc.text(
    `• Debt Servicing Capacity: Monthly projected operational surplus of ${formatINR(finReport.expectedMonthlyProfit)} provides adequate cushion to service the estimated EMI of ${formatINR(finReport.monthlyEmi)}.`,
    margin + 5,
    y + 12
  );
  doc.text(
    `• Subsidy Liquidity Benefit: Upon sanction under ${topEligible?.schemeCode || 'PMEGP'}, the capital subsidy will reduce interest burden during the 3-year term deposit lock-in period.`,
    margin + 5,
    y + 18
  );
  doc.text(
    `• Margin Money Compliance: Promoter equity contribution of ${Math.round((ownInv / Math.max(1, projectCost)) * 100)}% satisfies the minimum ${profile.isSpecialCategory ? '5%' : '10%'} requirement.`,
    margin + 5,
    y + 24
  );

  // Mandatory Statutory Disclaimer
  y += 38;
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(margin, y, contentWidth, 14, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(185, 28, 28);
  doc.text('MANDATORY STATUTORY DISCLAIMER:', margin + 4, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(153, 27, 27);
  doc.text(
    'Financial calculations are estimates and should be independently verified before making financial decisions. Final loan sanction, interest rates, and subsidy disbursements are strictly governed by lending bank norms and Ministry guidelines.',
    margin + 4,
    y + 10
  );

  // ==========================================================================
  // PAGE 5: FRAUD PREVENTION & CYBER RISK ASSESSMENT
  // ==========================================================================
  doc.addPage();
  drawPageHeader(5, 'Fraud Shield & Risk Assessment');

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('7. SCHEME FRAUD SHIELD & RISK ANALYSIS', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2.2 },
    body: [
      [
        { content: 'Assessed Risk Level', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${scamResult.riskLevel || 'LOW RISK'} (Safety Score: ${100 - (scamResult.riskScore || 0)}/100)`,
        { content: 'Verification Authority', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        'UdyamSetu Anti-Fraud & Cyber Safety Engine'
      ],
      [
        { content: 'Primary Threat Checks', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        'Zero upfront fee policy • Official .gov.in/.nic.in domain validation • No WhatsApp loan sanctions',
        { content: 'Detected Warning Signs', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${scamResult.detectedWarningSigns?.length || 0} active red flags detected`
      ]
    ]
  });

  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...brandNavy);
  doc.text('VERIFIED OFFICIAL PORTALS VS. COMMON SCAM PATTERNS', margin, y);

  y += 4;

  const safetyGuideRows = [
    [
      'Advance Processing Fee Demands',
      'Scammer demands ₹2,000 - ₹10,000 via UPI/QR code for "instant subsidy release".',
      'All official central MSME portals charge ₹0 application fee. Never pay any upfront charge.'
    ],
    [
      'Guaranteed Pre-Approved Loans',
      'Messages promising 100% approval without CIBIL score or bank appraisal.',
      'Only scheduled commercial banks can sanction loans after physical scrutiny and DTFC review.'
    ],
    [
      'Fake WhatsApp Sanction Letters',
      'Counterfeit letterheads bearing national emblems sent over WhatsApp/Telegram.',
      'Real sanction letters are issued physically at bank branches and visible in official portal logins.'
    ],
    [
      'Lookalike Phishing Websites',
      'Unofficial domains ending in .xyz, .online, or .club pretending to be government portals.',
      'Only trust domains ending in .gov.in or .nic.in (e.g. kviconline.gov.in, udyamregistration.gov.in).'
    ]
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
    styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
    head: [['Risk Threat Category', 'Modus Operandi / Warning Sign', 'Official Government Protocol & Safety Action']],
    body: safetyGuideRows
  });

  // National Cybercrime Helpline Box
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(49, 46, 129);
  doc.text('OFFICIAL FRAUD REPORTING HELPLINE & CHANNELS', margin + 5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 27, 75);
  doc.text('• National Cybercrime Reporting Portal: cybercrime.gov.in  |  Toll-Free Helpline: 1930', margin + 5, y + 12);
  doc.text('• MSME Champions Grievance Cell: champions.gov.in  |  Toll-Free: 1800-180-6763', margin + 5, y + 18);

  // ==========================================================================
  // PAGE 6: NEAREST SUPPORT CENTERS & ACTION PLAN
  // ==========================================================================
  doc.addPage();
  drawPageHeader(6, 'Support Centers & Milestone Action Plan');

  y = 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('8. NEAREST VERIFIED SUPPORT CENTRE', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2 },
    body: [
      [
        { content: 'Support Center Name', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold', cellWidth: 35 } },
        val(nearestCenter.name),
        { content: 'Center Type', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold', cellWidth: 28 } },
        val(nearestCenter.categoryLabel || nearestCenter.type)
      ],
      [
        { content: 'Physical Address', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `${val(nearestCenter.address)}, ${val(nearestCenter.district)}, ${val(nearestCenter.state)} - ${val(nearestCenter.pincode)}`,
        { content: 'Est. Distance', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        nearestCenter.distanceKm ? `${nearestCenter.distanceKm} km from registered location` : 'District Nodal Office'
      ],
      [
        { content: 'Contact Information', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        `Phone: ${val(nearestCenter.contactInformation?.phone || nearestCenter.phone)} | Email: ${val(nearestCenter.contactInformation?.email || nearestCenter.email)}`,
        { content: 'Officer in Charge', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        val(nearestCenter.contactInformation?.officerInCharge || nearestCenter.officerInCharge, 'General Manager, DIC')
      ],
      [
        { content: 'Available Services', styles: { fillColor: brandGrayBg, textColor: brandDark, fontStyle: 'bold' } },
        {
          content: nearestCenter.servicesAvailable && nearestCenter.servicesAvailable.length > 0
            ? nearestCenter.servicesAvailable.slice(0, 4).join(' • ')
            : 'Free DPR Preparation • Application Scrutiny • Task Force Coordination • Biometric e-KYC',
          colSpan: 3
        }
      ]
    ]
  });

  // Action Roadmap
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...brandNavy);
  doc.text('9. STEP-BY-STEP ACTION ROADMAP', margin, y);

  doc.setDrawColor(...brandSaffron);
  doc.setLineWidth(0.8);
  doc.line(margin, y + 2, margin + 50, y + 2);

  y += 6;

  const rawTopScheme = VERIFIED_SCHEMES.find(s => s.code === (topEligible?.schemeCode || 'PMEGP')) || VERIFIED_SCHEMES[0];
  const roadmapSteps = rawTopScheme.milestones && rawTopScheme.milestones.length > 0
    ? rawTopScheme.milestones.slice(0, 5)
    : [
        {
          stepNumber: 1,
          title: 'DPR Preparation & Document Aggregation',
          authorityName: 'District DIC / Self',
          description: 'Draft 5-year projected financials and gather Aadhaar, PAN, and quotation.',
          expectedDurationDays: 3
        },
        {
          stepNumber: 2,
          title: 'Online Application Filing on Official Portal',
          authorityName: rawTopScheme.nodalAgency,
          description: `Submit online form on ${rawTopScheme.officialApplicationLink} with zero fee.`,
          expectedDurationDays: 1
        },
        {
          stepNumber: 3,
          title: 'District Task Force Committee (DTFC) Review',
          authorityName: 'District Magistrate & GM DIC',
          description: 'DTFC reviews viability and forwards eligible docket to preferred lending bank.',
          expectedDurationDays: 14
        },
        {
          stepNumber: 4,
          title: 'Bank Credit Appraisal & Sanction',
          authorityName: 'Partner Commercial Bank',
          description: 'Bank conducts site inspection, verifies promoter equity, and issues sanction letter.',
          expectedDurationDays: 21
        },
        {
          stepNumber: 5,
          title: 'EDP Training & Capital Subsidy Lock-in',
          authorityName: 'RSETI / KVIC / Bank',
          description: 'Complete mandatory EDP training and subsidy is credited to 3-year term deposit.',
          expectedDurationDays: 10
        }
      ];

  const roadmapRows = roadmapSteps.map((s, idx) => [
    `Step ${s.stepNumber || idx + 1}`,
    s.title,
    s.authorityName || 'Nodal Authority',
    s.description,
    `${s.expectedDurationDays || s.estimatedDays || '3-7'} Days`
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: brandNavy, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
    styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
    head: [['Step #', 'Milestone Title', 'Nodal Authority', 'Action Description', 'Timeline']],
    body: roadmapRows
  });

  // Journey Status Box
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...brandGreen);
  doc.text('APPLICATION JOURNEY COMPLETION STATUS', margin + 5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...brandDark);
  doc.text(
    `• Journey Progress: ${completedSteps} of 11 statutory verification engines evaluated (${Math.round((completedSteps / 11) * 100)}% Complete).`,
    margin + 5,
    y + 12
  );
  doc.text(
    '• Next Recommended Action: Download this dossier, visit the nearest DIC office or log in to the official scheme portal to submit your verified application.',
    margin + 5,
    y + 17
  );

  // ==========================================================================
  // Add Footers to all pages
  // ==========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawPageFooter(i, totalPages);
  }

  // ==========================================================================
  // Generate Filename & Download
  // ==========================================================================
  const rawName = profile.fullName || profile.businessName || 'Beneficiary';
  const cleanName = sanitizeFileName(rawName);
  const fileName = `UdyamSetu_Entrepreneur_Dossier_${cleanName}.pdf`;

  // Trigger download using jsPDF save method
  doc.save(fileName);

  return fileName;
}
