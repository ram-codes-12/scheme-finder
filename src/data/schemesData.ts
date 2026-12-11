import { Scheme, SupportCenter, FraudScamItem } from '../types';

export const VERIFIED_SCHEMES: Scheme[] = [
  {
    id: 'sch-pmegp',
    code: 'PMEGP',
    name: 'Prime Minister’s Employment Generation Programme',
    schemeName: 'Prime Minister’s Employment Generation Programme (PMEGP)',
    officialName: 'Prime Minister’s Employment Generation Programme (PMEGP)',
    ministry: 'Ministry of Micro, Small & Medium Enterprises (MoMSME)',
    nodalAgency: 'Khadi and Village Industries Commission (KVIC)',
    category: 'Subsidy & Grant',
    description: 'Credit-linked subsidy programme aimed at generating self-employment opportunities through establishment of micro-enterprises in non-farm sector for traditional artisans and unemployed youth.',
    shortSummary: 'Up to 35% capital subsidy for manufacturing (up to ₹50 Lakh) and service units (up to ₹20 Lakh). Collateral-free via CGTMSE.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['General', 'SC', 'ST', 'OBC', 'Women', 'Minority', 'Ex-Servicemen', 'Differently-Abled (PwD)', 'Rural Youth', 'Artisans'],
    supportedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Renewable Energy & Green'],
    minAge: 18,
    maxAge: 65,
    incomeCriteria: 'No family income ceiling (Open to all income brackets)',
    businessStage: ['idea', 'new_business'],
    maxFunding: 5000000, // ₹50 Lakh for Manufacturing, ₹20 Lakh for Services
    supportType: 'Capital Subsidy (15% to 35%) & Concessional Bank Loan',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Detailed Project Report (DPR)', '6 Months Bank Statement', 'Educational Proof (8th pass for >10L)', 'Caste/Category Certificate (for 25-35% subsidy)', 'Rural Area Certificate'],
    officialApplicationLink: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp',
    lastVerifiedDate: '2025-02-15',

    minProjectCost: 100000,
    maxProjectCost: 5000000, // ₹50 Lakh for Mfg, ₹20 Lakh for Service
    minLoanAmount: 50000,
    maxLoanAmount: 4750000,
    subsidyRate: {
      generalUrban: 15,
      generalRural: 25,
      specialUrban: 25, // SC/ST/OBC/Minority/Women/Ex-serviceman/PwD/NER/Hill
      specialRural: 35
    },
    marginMoneyPercent: {
      general: 10,
      special: 5
    },
    interestSubventionPercent: 0,
    collateralFree: true,
    moratoriumMonths: 6,
    repaymentPeriodYears: 7,
    rules: {
      minAge: 18,
      maxAge: 65,
      minQualification: '8th_pass', // for projects above 10L in Mfg, 5L in Service
      allowedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Renewable Energy & Green'],
      allowedStages: ['idea', 'new_business'], // only greenfield
      requiredDocuments: ['aadhaarCard', 'panCard', 'projectReportDPR', 'bankStatement6Months'],
      minCreditScore: 600
    },
    combinationRules: {
      canCombineWith: ['CGTMSE', 'UDYAM_ASSIST', 'PMFME_INFRA'],
      disallowedWith: ['STANDUP_INDIA', 'MUDRA_SUBSIDY_OVERLAP'],
      stackingAdvice: 'PMEGP provides back-ended capital subsidy. It cannot be combined with another central capital subsidy on the exact same asset, but working capital or credit guarantee via CGTMSE can be stacked.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Udyam & DPR Preparation',
        description: 'Prepare a viable Detailed Project Report (DPR) detailing machinery, raw material, and working capital needs.',
        authorityName: 'District Industries Centre (DIC) / KVIC',
        expectedDurationDays: 5,
        mandatoryDocs: ['Aadhaar', 'PAN', 'Educational Proof', 'DPR']
      },
      {
        stepNumber: 2,
        title: 'Online Application on KVIC Portal',
        description: 'Submit online form at kviconline.gov.in and choose District Task Force Committee (DTFC) routing.',
        authorityName: 'KVIC Online Portal',
        expectedDurationDays: 3,
        mandatoryDocs: ['Passport Photo', 'Caste Certificate (if claiming 25-35% special category)', 'Rural Area Certificate']
      },
      {
        stepNumber: 3,
        title: 'Task Force Interview & Bank Forwarding',
        description: 'District Task Force Committee reviews viability and forwards the application directly to your preferred financing bank branch.',
        authorityName: 'District Task Force Committee (DTFC)',
        expectedDurationDays: 14,
        mandatoryDocs: ['Original KYC', 'Project Quotations']
      },
      {
        stepNumber: 4,
        title: 'Bank Sanction & EDP Training',
        description: 'Bank issues in-principle sanction letter. Applicant completes mandatory 5 to 10 days Entrepreneurship Development Programme (EDP) online or at RSETI.',
        authorityName: 'Financing Bank / RSETI',
        expectedDurationDays: 10,
        mandatoryDocs: ['EDP Training Completion Certificate']
      },
      {
        stepNumber: 5,
        title: 'Loan Disbursement & Margin Money Lock-in',
        description: 'Bank disburses first installment. KVIC transfers the subsidy into a 3-year term deposit account (TDR), locked in for 3 years without interest.',
        authorityName: 'Bank & KVIC Nodal Branch',
        expectedDurationDays: 7,
        mandatoryDocs: ['Physical Verification Report after 2 years']
      }
    ],
    officialPortalUrl: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 924500,
    annualBudgetCr: 2950,
    status: 'active',
    tags: ['Subsidy', 'Rural', 'Women', 'SC/ST', 'Manufacturing', 'Self-Employment', 'KVIC']
  },
  {
    id: 'sch-standup-india',
    code: 'STANDUP_INDIA',
    name: 'Stand-Up India Scheme',
    schemeName: 'Stand-Up India Scheme for SC/ST and Women Entrepreneurs',
    officialName: 'Stand-Up India Scheme for SC/ST and Women Entrepreneurs',
    ministry: 'Ministry of Finance & SIDBI',
    nodalAgency: 'Scheduled Commercial Banks & SIDBI',
    category: 'Women Empowerment',
    description: 'Facilitates bank loans between ₹10 Lakh and ₹1 Crore to at least one SC/ST borrower and at least one woman borrower per bank branch for setting up greenfield enterprises.',
    shortSummary: 'Loans from ₹10 Lakh to ₹1 Crore for Women & SC/ST entrepreneurs for greenfield manufacturing, services, or trading enterprises.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['Women', 'SC', 'ST'],
    supportedSectors: ['Manufacturing', 'Service', 'Trading / Retail', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Technology & Innovations'],
    minAge: 18,
    maxAge: 70,
    incomeCriteria: 'No annual family income ceiling (Credit appraisal based on project viability)',
    businessStage: ['idea', 'new_business'],
    maxFunding: 10000000, // ₹1 Crore
    supportType: 'Composite Bank Loan (Term Loan + Working Capital) & Credit Guarantee Cover',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Caste Certificate (if SC/ST)', 'Detailed Project Report (DPR)', '6 Months Bank Statement', 'Premises Lease/Ownership Proof'],
    officialApplicationLink: 'https://www.standupmitra.in/',
    lastVerifiedDate: '2025-02-10',

    minProjectCost: 1000000, // ₹10 Lakh
    maxProjectCost: 10000000, // ₹1 Crore
    minLoanAmount: 1000000,
    maxLoanAmount: 10000000,
    subsidyRate: {
      generalUrban: 0,
      generalRural: 0,
      specialUrban: 0,
      specialRural: 0
    },
    marginMoneyPercent: {
      general: 15,
      special: 15
    },
    interestSubventionPercent: 0,
    collateralFree: true, // Through Credit Guarantee Scheme for Stand Up India (CGFSI)
    moratoriumMonths: 18,
    repaymentPeriodYears: 7,
    rules: {
      minAge: 18,
      maxAge: 70,
      allowedSectors: ['Manufacturing', 'Service', 'Trading / Retail', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Technology & Innovations'],
      allowedStages: ['idea', 'new_business'],
      requiredCategories: ['Women', 'SC', 'ST'],
      requiresWomenOwnership: true,
      requiredDocuments: ['aadhaarCard', 'panCard', 'projectReportDPR', 'bankStatement6Months'],
      minCreditScore: 650
    },
    combinationRules: {
      canCombineWith: ['CGFSI_GUARANTEE', 'STATE_SUBSIDY_CONVERGENCE'],
      disallowedWith: ['PMEGP'],
      stackingAdvice: 'Stand-Up India loans can be combined with State Government capital subsidies to bring down the borrower own margin contribution below 10%.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Eligibility & Greenfield Project Definition',
        description: 'Verify borrower is SC/ST or Woman. Enterprise must be a first-time venture in manufacturing, services, trading, or agri-allied sector.',
        authorityName: 'Stand-Up Mitra Portal',
        expectedDurationDays: 3,
        mandatoryDocs: ['Caste Certificate (if SC/ST)', 'Identity Proof']
      },
      {
        stepNumber: 2,
        title: 'Application via Standupmitra.in',
        description: 'Register as Ready Borrower or Trainee Borrower at StandUp Mitra portal to connect with Handholding agencies.',
        authorityName: 'SIDBI Portal',
        expectedDurationDays: 4,
        mandatoryDocs: ['DPR', 'Quotations', 'Bank Details']
      },
      {
        stepNumber: 3,
        title: 'Handholding & Credit Facilitation',
        description: 'Lead District Manager (LDM) or SIDBI desk assists in completing documentation and bank interview preparation.',
        authorityName: 'LDM / NABARD Desk',
        expectedDurationDays: 10,
        mandatoryDocs: ['Project Viability Report']
      },
      {
        stepNumber: 4,
        title: 'Sanction by Commercial Bank',
        description: 'Bank branch evaluates composite loan (Term Loan + Working Capital) under CGFSI cover without asking for third-party collateral.',
        authorityName: 'Branch Manager (Public/Private Bank)',
        expectedDurationDays: 15,
        mandatoryDocs: ['Sanction Agreement', 'Hypothecation Agreement']
      }
    ],
    officialPortalUrl: 'https://www.standupmitra.in/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 236800,
    annualBudgetCr: 5500,
    status: 'active',
    tags: ['Women', 'SC/ST', 'Greenfield', 'High-Value', 'SIDBI', 'Collateral-Free']
  },
  {
    id: 'sch-pm-vishwakarma',
    code: 'PM_VISHWAKARMA',
    name: 'PM Vishwakarma Scheme',
    schemeName: 'PM Vishwakarma Scheme for Traditional Artisans & Craftspersons',
    officialName: 'PM Vishwakarma Scheme for Traditional Artisans & Craftspersons',
    ministry: 'Ministry of MSME & Ministry of Skill Development',
    nodalAgency: 'National Skill Development Corporation (NSDC) & MoMSME',
    category: 'Artisan & Craft',
    description: 'Holistic scheme providing end-to-end support to traditional artisans and craftspersons engaged in 18 trades, including collateral-free credit at concessional 5% interest rate, skill upgradation, ₹15,000 modern toolkit incentive, and market linkage.',
    shortSummary: 'Collateral-free credit up to ₹3 Lakh in 2 tranches at concessional 5% interest + ₹15,000 toolkit voucher for 18 traditional artisan trades.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['Artisans/Traditional Craftsmen', 'SC', 'ST', 'OBC', 'Women', 'Minority', 'Self-Employed'],
    supportedSectors: ['Artisan & Handicrafts', 'Textiles & Handloom', 'Manufacturing', 'Service'],
    minAge: 18,
    maxAge: 75,
    incomeCriteria: 'Annual family turnover up to ₹20,00,000',
    businessStage: ['idea', 'new_business', 'growth_scaling'],
    maxFunding: 300000, // ₹3 Lakh (Tranche 1: ₹1L, Tranche 2: ₹2L)
    supportType: 'Concessional Loan (5% Interest) + ₹15,000 Digital Toolkit Grant + Skill Stipend',
    requiredDocumentsList: ['Aadhaar Card', 'Aadhaar-Linked Mobile Number', 'Active Bank Passbook', 'Traditional Trade Self-Declaration'],
    officialApplicationLink: 'https://pmvishwakarma.gov.in/',
    lastVerifiedDate: '2025-02-18',

    minProjectCost: 15000,
    maxProjectCost: 300000,
    minLoanAmount: 15000,
    maxLoanAmount: 300000,
    subsidyRate: {
      generalUrban: 0,
      generalRural: 0,
      specialUrban: 0,
      specialRural: 0
    },
    marginMoneyPercent: {
      general: 0,
      special: 0
    },
    interestSubventionPercent: 8, // Concessional rate charged is 5%, MoMSME pays 8% subvention to banks
    collateralFree: true,
    moratoriumMonths: 3,
    repaymentPeriodYears: 3,
    rules: {
      minAge: 18,
      maxAge: 75,
      allowedSectors: ['Artisan & Handicrafts', 'Textiles & Handloom', 'Manufacturing', 'Service'],
      requiredCategories: ['Artisan/Traditional Craftsman', 'SC', 'ST', 'OBC', 'Minority', 'Women'],
      requiredDocuments: ['aadhaarCard', 'bankStatement6Months'],
      maxAnnualTurnover: 2000000
    },
    combinationRules: {
      canCombineWith: ['UDYAM_REGISTRATION', 'ODOP_ONE_DISTRICT_ONE_PRODUCT'],
      disallowedWith: ['PMEGP_ACTIVE_TRANCHE'],
      stackingAdvice: 'Beneficiaries receive PM Vishwakarma ID card, digital toolkit, and can progress from Tranche 1 (₹1 Lakh) to Tranche 2 (₹2 Lakh) after successful repayment.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'CSC Biometric Verification & Trade Declaration',
        description: 'Visit nearest Common Service Centre (CSC) for free biometric verification in one of the 18 eligible trades (e.g. Carpenter, Potter, Blacksmith, Cobbler, Tailor, Sculptor).',
        authorityName: 'Common Service Centre (CSC)',
        expectedDurationDays: 1,
        mandatoryDocs: ['Aadhaar', 'Mobile linked with Aadhaar', 'Bank Passbook']
      },
      {
        stepNumber: 2,
        title: 'Gram Panchayat / ULB Verification',
        description: 'Gram Panchayat (in rural) or Urban Local Body Executive (in urban) verifies traditional trade credentials.',
        authorityName: 'Gram Pradhan / Ward Officer',
        expectedDurationDays: 5,
        mandatoryDocs: ['Traditional Trade Declaration']
      },
      {
        stepNumber: 3,
        title: 'Basic Skill Training & ₹15,000 Toolkit E-Voucher',
        description: 'Complete 5-7 days basic skill training with ₹500/day stipend, and receive ₹15,000 digital incentive e-voucher for branded tools.',
        authorityName: 'NSDC Training Partner',
        expectedDurationDays: 7,
        mandatoryDocs: ['Skill Assessment Certificate']
      },
      {
        stepNumber: 4,
        title: 'Tranche 1 Loan Disbursement (₹1 Lakh at 5%)',
        description: 'Bank disburses first enterprise credit tranche of ₹1,00,000 without collateral or processing fees.',
        authorityName: 'Public Sector Bank / RRB',
        expectedDurationDays: 7,
        mandatoryDocs: ['PM Vishwakarma Digital Certificate']
      }
    ],
    officialPortalUrl: 'https://pmvishwakarma.gov.in/',
    applicationMode: 'Hybrid (Portal + Physical Verification)',
    activeBeneficiariesTotal: 1850000,
    annualBudgetCr: 13000,
    status: 'active',
    tags: ['Artisan', 'Toolkit', '5% Interest', 'CSC Registration', 'Voucher', 'Self-Employed']
  },
  {
    id: 'sch-pmfme',
    code: 'PMFME',
    name: 'PM Formalisation of Micro Food Processing Enterprises',
    schemeName: 'Pradhan Mantri Formalisation of Micro Food Processing Enterprises (PMFME)',
    officialName: 'Pradhan Mantri Formalisation of Micro Food Processing Enterprises (PMFME)',
    ministry: 'Ministry of Food Processing Industries (MoFPI)',
    nodalAgency: 'State Nodal Agencies (SNA) & MoFPI',
    category: 'Agro & Food Processing',
    description: 'Provides financial, technical and business support for upgradation of existing micro food processing enterprises, SHGs, FPOs and Producer Co-operatives with a special One District One Product (ODOP) focus.',
    shortSummary: '35% credit-linked capital subsidy (up to ₹10 Lakh) for individual micro food processing units + seed capital of ₹40,000 per SHG member.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['General', 'SC', 'ST', 'OBC', 'Women', 'Food Entrepreneurs', 'SHG Groups', 'Farmer Producer Orgs (FPO)'],
    supportedSectors: ['Agro & Food Processing', 'Manufacturing'],
    minAge: 18,
    maxAge: 65,
    incomeCriteria: 'No annual turnover limit (Enterprise must be micro food processing unit)',
    businessStage: ['new_business', 'growth_scaling', 'distressed_revival'],
    maxFunding: 3000000, // ₹30 Lakh (35% subsidy up to ₹10 Lakhs)
    supportType: '35% Capital Subsidy (Up to ₹10 Lakhs) & Bank Loan + Seed Capital',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Udyam Registration', 'Detailed Project Report (DPR)', 'Food Machinery Invoices/Quotations', 'FSSAI License/Registration'],
    officialApplicationLink: 'https://pmfme.mofpi.gov.in/',
    lastVerifiedDate: '2025-02-12',

    minProjectCost: 200000,
    maxProjectCost: 3000000,
    minLoanAmount: 100000,
    maxLoanAmount: 2000000,
    subsidyRate: {
      generalUrban: 35,
      generalRural: 35,
      specialUrban: 35,
      specialRural: 35
    },
    marginMoneyPercent: {
      general: 10,
      special: 10
    },
    interestSubventionPercent: 0,
    collateralFree: true,
    moratoriumMonths: 6,
    repaymentPeriodYears: 5,
    rules: {
      minAge: 18,
      maxAge: 65,
      allowedSectors: ['Agro & Food Processing', 'Manufacturing'],
      allowedStages: ['new_business', 'growth_scaling', 'distressed_revival'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'udyamRegistration', 'projectReportDPR'],
      minCreditScore: 620
    },
    combinationRules: {
      canCombineWith: ['ODOP_DISTRICT_BRANDING', 'FSSAI_UPGRADATION_SUPPORT'],
      disallowedWith: ['PMEGP_AGRO_SUBSIDY'],
      stackingAdvice: 'PMFME focuses specifically on food items (pickles, spices, bakery, dairy, cold pressed oil). Upgradation of FSSAI and food safety lab access is fully included.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'District Resource Person (DRP) Consultation',
        description: 'Connect with free District Resource Person assigned to help prepare DPR, FSSAI compliance, and bank loan documentation.',
        authorityName: 'District Resource Person / DIC',
        expectedDurationDays: 5,
        mandatoryDocs: ['FSSAI Application / Reg', 'Udyam Registration', 'DPR']
      },
      {
        stepNumber: 2,
        title: 'Online Application Submission on PMFME MIS',
        description: 'Upload project proposal aligning with district ODOP or other eligible food processing domain.',
        authorityName: 'MoFPI MIS Portal',
        expectedDurationDays: 3,
        mandatoryDocs: ['Food Machinery Quotations', 'Premises Lease']
      },
      {
        stepNumber: 3,
        title: 'District Level Committee (DLC) Clearance',
        description: 'DLC headed by District Collector sanctions suitability and forwards to preferred bank branch.',
        authorityName: 'District Collectorate / DLC',
        expectedDurationDays: 10,
        mandatoryDocs: ['DRP Recommendation Form']
      },
      {
        stepNumber: 4,
        title: 'Bank Sanction & 35% Capital Subsidy Credit',
        description: 'Financing bank sanctions loan; 35% subsidy is held in bank escrow and credited against the loan principal.',
        authorityName: 'Partner Commercial Bank',
        expectedDurationDays: 14,
        mandatoryDocs: ['Sanction Acceptance', 'Inspection Report']
      }
    ],
    officialPortalUrl: 'https://pmfme.mofpi.gov.in/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 142000,
    annualBudgetCr: 2000,
    status: 'active',
    tags: ['Food Processing', '35% Subsidy', 'ODOP', 'Bakery', 'Spices', 'SHG Support']
  },
  {
    id: 'sch-mudra',
    code: 'MUDRA_LOAN',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    schemeName: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    officialName: 'Pradhan Mantri MUDRA Yojana (PMMY) - Shishu, Kishore & Tarun Plus',
    ministry: 'Ministry of Finance & MUDRA Ltd',
    nodalAgency: 'All Public Banks, Private Banks, RRBs, MFIs & NBFCs',
    category: 'Credit Support',
    description: 'Provides collateral-free institutional credit up to ₹20 Lakh to non-corporate, non-farm small and micro enterprises across Shishu (up to ₹50k), Kishore (₹50k-₹5L), Tarun (₹5L-₹10L), and Tarun Plus (up to ₹20L for entrepreneurs with clean repayment track record).',
    shortSummary: 'Collateral-free micro loans from ₹50,000 up to ₹20 Lakhs with zero processing fees for Shishu/Kishore categories.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['General', 'SC', 'ST', 'OBC', 'Women', 'Small Shopkeepers', 'Micro Enterprises', 'Artisans', 'Service Providers'],
    supportedSectors: ['Manufacturing', 'Service', 'Trading / Retail', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Technology & Innovations', 'Renewable Energy & Green'],
    minAge: 18,
    maxAge: 70,
    incomeCriteria: 'No annual family income ceiling (Open to micro and nano businesses)',
    businessStage: ['idea', 'new_business', 'growth_scaling'],
    maxFunding: 2000000, // ₹20 Lakhs
    supportType: 'Collateral-Free Term Loan / Working Capital (Mudra Card)',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Business Address Proof', '6 Months Bank Statement', 'Quotation of Machinery / Stock'],
    officialApplicationLink: 'https://www.mudra.org.in/',
    lastVerifiedDate: '2025-02-20',

    minProjectCost: 20000,
    maxProjectCost: 2000000,
    minLoanAmount: 20000,
    maxLoanAmount: 2000000,
    subsidyRate: {
      generalUrban: 0,
      generalRural: 0,
      specialUrban: 0,
      specialRural: 0
    },
    marginMoneyPercent: {
      general: 5,
      special: 0
    },
    interestSubventionPercent: 2, // Available under prompt repayment schemes for Shishu
    collateralFree: true,
    moratoriumMonths: 3,
    repaymentPeriodYears: 5,
    rules: {
      minAge: 18,
      maxAge: 70,
      allowedSectors: ['Manufacturing', 'Service', 'Trading / Retail', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Technology & Innovations', 'Renewable Energy & Green'],
      allowedStages: ['idea', 'new_business', 'growth_scaling'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'bankStatement6Months'],
      minCreditScore: 580
    },
    combinationRules: {
      canCombineWith: ['UDYAM_ASSIST', 'PM_SVANIDHI_EXPANSION'],
      disallowedWith: ['PMEGP_ACTIVE_SAME_MACHINE'],
      stackingAdvice: 'MUDRA is ideal for working capital and equipment purchase where no capital subsidy is required and quick disbursement within 7 days is essential.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Choose MUDRA Tier (Shishu / Kishore / Tarun)',
        description: 'Identify requirement: Shishu (up to ₹50k), Kishore (₹50k-5L), Tarun (₹5L-10L), Tarun Plus (₹10L-20L).',
        authorityName: 'Udyamimitra / Bank Branch',
        expectedDurationDays: 1,
        mandatoryDocs: ['Aadhaar', 'PAN', 'Business Address Proof']
      },
      {
        stepNumber: 2,
        title: 'Apply on JanSamarth Portal or Direct Branch',
        description: 'Submit digital application on jansamarth.in to get digital In-Principle Approval across 125+ lenders.',
        authorityName: 'JanSamarth Portal',
        expectedDurationDays: 2,
        mandatoryDocs: ['6 Months Bank Statement', 'Udyam Registration']
      },
      {
        stepNumber: 3,
        title: 'MUDRA Card & Working Capital Activation',
        description: 'Bank disburses term loan and issues MUDRA RuPay Debit Card for seamless ATM/POS working capital withdrawals.',
        authorityName: 'Lending Bank / MFI',
        expectedDurationDays: 5,
        mandatoryDocs: ['Signed Loan Agreement']
      }
    ],
    officialPortalUrl: 'https://www.mudra.org.in/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 44000000,
    annualBudgetCr: 450000,
    status: 'active',
    tags: ['Collateral-Free', 'Mudra Card', 'Quick Sanction', 'Retail', 'Street Vendors', 'Services']
  },
  {
    id: 'sch-cgtmse',
    code: 'CGTMSE',
    name: 'Credit Guarantee Scheme for Micro & Small Enterprises',
    schemeName: 'Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)',
    officialName: 'Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)',
    ministry: 'Ministry of MSME & SIDBI',
    nodalAgency: 'CGTMSE Trust',
    category: 'Credit Support',
    description: 'Enables micro and small entrepreneurs to obtain collateral-free credit facilities (Term Loan and/or Working Capital) up to ₹5 Crore from banks without providing any third-party guarantee or property mortgage.',
    shortSummary: 'Collateral-free bank loan coverage up to ₹5 Crore with 85% guarantee coverage for Women and SC/ST MSEs.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['General', 'SC', 'ST', 'OBC', 'Women', 'MSE Entrepreneurs', 'Startups'],
    supportedSectors: ['Manufacturing', 'Service', 'Technology & Innovations', 'Agro & Food Processing', 'Textiles & Handloom', 'Renewable Energy & Green'],
    minAge: 18,
    maxAge: 70,
    incomeCriteria: 'No annual family income ceiling (Credit appraised on enterprise cashflow)',
    businessStage: ['new_business', 'growth_scaling'],
    maxFunding: 50000000, // ₹5 Crore
    supportType: '100% Collateral-Free Credit Guarantee (Up to 85% default cover to banks)',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Udyam MSME Certificate', 'GST Registration', 'Detailed Project Report (DPR)', 'Audited Financials / Projections'],
    officialApplicationLink: 'https://www.cgtmse.in/',
    lastVerifiedDate: '2025-02-16',

    minProjectCost: 500000,
    maxProjectCost: 50000000,
    minLoanAmount: 500000,
    maxLoanAmount: 50000000,
    subsidyRate: {
      generalUrban: 0,
      generalRural: 0,
      specialUrban: 0,
      specialRural: 0
    },
    marginMoneyPercent: {
      general: 15,
      special: 10
    },
    interestSubventionPercent: 1, // Concessional guarantee fee for women/SC/ST
    collateralFree: true,
    moratoriumMonths: 12,
    repaymentPeriodYears: 8,
    rules: {
      minAge: 18,
      maxAge: 70,
      allowedSectors: ['Manufacturing', 'Service', 'Technology & Innovations', 'Agro & Food Processing', 'Textiles & Handloom', 'Renewable Energy & Green'],
      allowedStages: ['new_business', 'growth_scaling'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'udyamRegistration', 'gstRegistration', 'bankStatement6Months', 'projectReportDPR'],
      minCreditScore: 650
    },
    combinationRules: {
      canCombineWith: ['PMEGP', 'STANDUP_INDIA', 'STATE_INTEREST_SUBSIDY'],
      disallowedWith: [],
      stackingAdvice: 'CGTMSE acts as the safety net for banks to disburse big loans without taking home/land documents as security. It stacks perfectly with capital subsidies.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Project Appraisal & CGTMSE Eligibility Confirmation',
        description: 'Bank assesses credit proposal for MSE manufacturing or service enterprise (Udyam registered).',
        authorityName: 'Scheduled Commercial Bank',
        expectedDurationDays: 7,
        mandatoryDocs: ['Udyam Certificate', 'DPR', 'Audited/Projected Balance Sheets']
      },
      {
        stepNumber: 2,
        title: 'Trust Guarantee Fee Coverage Application',
        description: 'Bank directly applies to CGTMSE portal for guarantee cover (up to 85% for women and SC/ST units, up to ₹5 Crore).',
        authorityName: 'Bank Member Lending Institution (MLI)',
        expectedDurationDays: 3,
        mandatoryDocs: ['Bank Sanction Letter']
      },
      {
        stepNumber: 3,
        title: 'Collateral-Free Disbursement',
        description: 'Loan disbursed without registering mortgage deed or taking fixed deposit lien.',
        authorityName: 'Disbursing Bank Branch',
        expectedDurationDays: 5,
        mandatoryDocs: ['Hypothecation of Plant & Machinery']
      }
    ],
    officialPortalUrl: 'https://www.cgtmse.in/',
    applicationMode: 'Offline DIC/Bank',
    activeBeneficiariesTotal: 6850000,
    annualBudgetCr: 9000,
    status: 'active',
    tags: ['Collateral-Free', 'Up to 5 Crore', 'SIDBI', '85% Guarantee', 'High-Growth']
  },
  {
    id: 'sch-bihar-udyami',
    code: 'MMUY_BIHAR',
    name: 'Mukhyamantri Udyami Yojana (Bihar MMUY)',
    schemeName: 'Mukhyamantri Udyami Yojana (SC/ST/EBC/Women/Youth)',
    officialName: 'Bihar Mukhyamantri Udyami Yojana (MMUY)',
    ministry: 'Department of Industries, Government of Bihar',
    nodalAgency: 'Directorate of Technical Development & DIC Bihar',
    category: 'Subsidy & Grant',
    description: 'Provides ₹10 Lakhs financial assistance (50% direct grant + 50% interest-free/1% loan) to young, women, SC/ST, and EBC entrepreneurs of Bihar to establish new industrial and service enterprises.',
    shortSummary: '₹10 Lakhs total package: ₹5 Lakh grant (100% subsidy) + ₹5 Lakh loan at 0% to 1% interest repayable in 84 installments for Bihar residents.',

    // Database Table Columns:
    governmentLevel: 'State',
    state: 'Bihar',
    targetBeneficiaries: ['SC', 'ST', 'OBC', 'Women', 'Youth', 'General Category Youth in Bihar'],
    supportedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom', 'Technology & Innovations'],
    minAge: 18,
    maxAge: 50,
    incomeCriteria: 'Domicile of Bihar with 10+2 / Intermediate or ITI/Diploma pass',
    businessStage: ['idea', 'new_business'],
    maxFunding: 1000000, // ₹10 Lakhs
    supportType: '50% Direct Govt Grant (₹5 Lakhs) + 50% Concessional Loan (0-1% Interest)',
    requiredDocumentsList: ['Bihar Domicile Certificate', 'Aadhaar Card', 'PAN Card', '10+2 / ITI / Diploma Certificate', 'Caste Certificate (if SC/ST/EBC)', 'Cancelled Bank Cheque', 'Detailed Project Report (DPR)'],
    officialApplicationLink: 'https://udyami.bihar.gov.in/',
    lastVerifiedDate: '2025-02-14',

    minProjectCost: 200000,
    maxProjectCost: 1000000,
    minLoanAmount: 100000,
    maxLoanAmount: 500000,
    subsidyRate: {
      generalUrban: 50,
      generalRural: 50,
      specialUrban: 50,
      specialRural: 50
    },
    marginMoneyPercent: {
      general: 0,
      special: 0
    },
    interestSubventionPercent: 9, // 0% interest for women and SC/ST; 1% simple interest for general youth
    collateralFree: true,
    moratoriumMonths: 12,
    repaymentPeriodYears: 7,
    rules: {
      minAge: 18,
      maxAge: 50,
      minQualification: '12th_pass',
      allowedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Artisan & Handicrafts', 'Textiles & Handloom'],
      allowedStages: ['idea', 'new_business'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'casteCertificate', 'bankStatement6Months'],
      applicableStates: ['Bihar']
    },
    combinationRules: {
      canCombineWith: ['BIHAR_STARTUP_POLICY', 'UDYAM_REGISTRATION'],
      disallowedWith: ['PMEGP_SUBSIDY_SAME_UNIT'],
      stackingAdvice: 'Beneficiaries receive 2-week residential entrepreneurship training in Patna or local DIET institutes with daily allowance before capital transfer.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Online Portal Registration on udyami.bihar.gov.in',
        description: 'Register with Aadhaar and Bihar domicile certificate during annual selection portal window.',
        authorityName: 'Department of Industries, Bihar',
        expectedDurationDays: 3,
        mandatoryDocs: ['Bihar Residential Certificate', 'Aadhaar Card', 'Educational Certificate']
      },
      {
        stepNumber: 2,
        title: 'Computerized Lottery Selection & Document Scrutiny',
        description: 'Transparent computerized selection followed by physical document verification at District Industries Centre (DIC).',
        authorityName: 'District Industries Centre (DIC Bihar)',
        expectedDurationDays: 14,
        mandatoryDocs: ['Original Marksheets', 'Caste/Income Certificate']
      },
      {
        stepNumber: 3,
        title: 'Two-Week Residential EDP Training',
        description: 'Mandatory technical and business management training at designated government institutes.',
        authorityName: 'Department of Industries Training Wing',
        expectedDurationDays: 14,
        mandatoryDocs: ['Training Enrollment Form']
      },
      {
        stepNumber: 4,
        title: 'Tranche Disbursement (₹1.5L + ₹4L + ₹4.5L)',
        description: 'Direct DBT transfer into current bank account for machinery purchase and factory shed setup.',
        authorityName: 'State Treasury Bihar',
        expectedDurationDays: 10,
        mandatoryDocs: ['Current Account Details', 'Machinery Invoices']
      }
    ],
    officialPortalUrl: 'https://udyami.bihar.gov.in/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 32000,
    annualBudgetCr: 1000,
    status: 'active',
    tags: ['Bihar', 'State Scheme', '50% Subsidy', '₹10 Lakh', '0% Interest for Women', 'Youth']
  },
  {
    id: 'sch-tamilnadu-needs',
    code: 'NEEDS_TN',
    name: 'New Entrepreneur-cum-Enterprise Development Scheme (NEEDS)',
    schemeName: 'NEEDS Scheme - Tamil Nadu',
    officialName: 'New Entrepreneur-cum-Enterprise Development Scheme (NEEDS) Tamil Nadu',
    ministry: 'MSME Department, Government of Tamil Nadu',
    nodalAgency: 'Tamil Nadu Industrial Investment Corporation (TIIC) & DIC',
    category: 'Subsidy & Grant',
    description: 'Assists educated first-generation entrepreneurs in Tamil Nadu with 25% capital subsidy (up to ₹75 Lakhs) and 3% interest subvention for setting up manufacturing or service enterprises.',
    shortSummary: '25% state capital subsidy (up to ₹75 Lakh) + 3% interest rebate for first-generation graduates and diploma holders in Tamil Nadu.',

    // Database Table Columns:
    governmentLevel: 'State',
    state: 'Tamil Nadu',
    targetBeneficiaries: ['Educated Youth', 'First Generation Entrepreneurs', 'Women', 'SC', 'ST', 'Graduates/Diploma Holders in TN'],
    supportedSectors: ['Manufacturing', 'Service', 'Technology & Innovations', 'Agro & Food Processing', 'Textiles & Handloom', 'Renewable Energy & Green'],
    minAge: 21,
    maxAge: 45, // 45 for special category, 35 for general
    incomeCriteria: 'First generation entrepreneur without previous government industrial subsidy',
    businessStage: ['idea', 'new_business'],
    maxFunding: 50000000, // ₹5 Crore project cost cap (25% subsidy up to ₹75L)
    supportType: '25% State Capital Subsidy (Up to ₹75 Lakhs) + 3% Interest Subvention',
    requiredDocumentsList: ['Tamil Nadu Domicile Certificate', 'Degree / Diploma Certificate', 'Aadhaar Card', 'PAN Card', 'Detailed Project Report (DPR)', 'Bank Loan Sanction'],
    officialApplicationLink: 'https://msmeonline.tn.gov.in/needs/',
    lastVerifiedDate: '2025-02-17',

    minProjectCost: 1000000, // ₹10 Lakhs
    maxProjectCost: 50000000, // ₹5 Crores
    minLoanAmount: 750000,
    maxLoanAmount: 37500000,
    subsidyRate: {
      generalUrban: 25,
      generalRural: 25,
      specialUrban: 25,
      specialRural: 25
    },
    marginMoneyPercent: {
      general: 10,
      special: 5
    },
    interestSubventionPercent: 3,
    collateralFree: true,
    moratoriumMonths: 12,
    repaymentPeriodYears: 7,
    rules: {
      minAge: 21,
      maxAge: 45,
      minQualification: 'diploma_iti',
      allowedSectors: ['Manufacturing', 'Service', 'Technology & Innovations', 'Agro & Food Processing', 'Textiles & Handloom'],
      allowedStages: ['idea', 'new_business'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'projectReportDPR', 'bankStatement6Months'],
      applicableStates: ['Tamil Nadu']
    },
    combinationRules: {
      canCombineWith: ['TIIC_TERM_LOAN', 'CGTMSE_GUARANTEE'],
      disallowedWith: ['PMEGP'],
      stackingAdvice: 'Covers up to ₹75 Lakhs subsidy which is higher than central PMEGP limits, tailored for modern factories.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'Online Application on msmeonline.tn.gov.in',
        description: 'Submit project profile, degree proof, and chosen bank / TIIC branch preference.',
        authorityName: 'DIC Tamil Nadu / TIIC',
        expectedDurationDays: 4,
        mandatoryDocs: ['Degree/Diploma Certificate', 'DPR', 'Land/Building Proof']
      },
      {
        stepNumber: 2,
        title: 'Task Force Interview & EDI Entrepreneurship Training',
        description: 'District Task Force Committee evaluates business plan; candidate completes 1-month EDI training.',
        authorityName: 'Entrepreneurship Development Institute (EDI Chennai)',
        expectedDurationDays: 25,
        mandatoryDocs: ['EDI Training Certificate']
      },
      {
        stepNumber: 3,
        title: 'Loan Sanction & Subsidy Disbursement',
        description: 'TIIC or commercial bank releases loan; 25% subsidy released directly into escrow account.',
        authorityName: 'TIIC / Financing Bank',
        expectedDurationDays: 14,
        mandatoryDocs: ['Sanction Acceptance', 'Machinery Quotations']
      }
    ],
    officialPortalUrl: 'https://msmeonline.tn.gov.in/needs/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 18400,
    annualBudgetCr: 400,
    status: 'active',
    tags: ['Tamil Nadu', 'State Scheme', '25% Subsidy up to 75 Lakh', 'Graduates', 'TIIC']
  },
  {
    id: 'sch-sclcss',
    code: 'SCLCSS_SCST',
    name: 'Special Credit Linked Capital Subsidy Scheme for SC/ST MSEs',
    schemeName: 'Special Credit Linked Capital Subsidy Scheme (SCLCSS)',
    officialName: 'Special Credit Linked Capital Subsidy Scheme under National SC-ST Hub (NSSH)',
    ministry: 'Ministry of MSME',
    nodalAgency: 'National Small Industries Corporation (NSIC)',
    category: 'SC/ST Special',
    description: 'Provides 25% upfront capital subsidy for technology upgradation and procurement of plant and machinery for SC/ST micro and small enterprises without any sector restrictions.',
    shortSummary: '25% upfront capital subsidy on institutional credit up to ₹1 Crore for SC/ST owned micro & small enterprises.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['SC', 'ST'],
    supportedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Textiles & Handloom', 'Technology & Innovations'],
    minAge: 18,
    maxAge: 70,
    incomeCriteria: 'No annual family income limit (Promoter must hold 51%+ SC/ST equity in enterprise)',
    businessStage: ['new_business', 'growth_scaling', 'distressed_revival'],
    maxFunding: 10000000, // ₹1 Crore
    supportType: '25% Direct Capital Subsidy on Plant & Machinery (Up to ₹25 Lakhs)',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Caste Certificate (SC/ST)', 'Udyam Registration Certificate', 'Detailed Project Report (DPR)', 'Original OEM Quotations'],
    officialApplicationLink: 'https://www.scsthub.in/',
    lastVerifiedDate: '2025-02-15',

    minProjectCost: 500000,
    maxProjectCost: 10000000,
    minLoanAmount: 500000,
    maxLoanAmount: 10000000,
    subsidyRate: {
      generalUrban: 0,
      generalRural: 0,
      specialUrban: 25,
      specialRural: 25
    },
    marginMoneyPercent: {
      general: 15,
      special: 10
    },
    interestSubventionPercent: 0,
    collateralFree: true,
    moratoriumMonths: 6,
    repaymentPeriodYears: 5,
    rules: {
      minAge: 18,
      maxAge: 70,
      requiredCategories: ['SC', 'ST'],
      allowedSectors: ['Manufacturing', 'Service', 'Agro & Food Processing', 'Textiles & Handloom', 'Technology & Innovations'],
      allowedStages: ['new_business', 'growth_scaling', 'distressed_revival'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'casteCertificate', 'udyamRegistration', 'gstRegistration', 'projectReportDPR'],
      minCreditScore: 620
    },
    combinationRules: {
      canCombineWith: ['CGTMSE', 'NSSH_SINGLE_POINT_REGISTRATION', 'FREE_TENDER_FILING'],
      disallowedWith: ['PMEGP_CAPITAL_SUBSIDY_SAME_ASSET'],
      stackingAdvice: 'SC/ST entrepreneurs can get 25% capital subsidy through SCLCSS and combine it with 100% reimbursement of tender fees and ISO certification under National SC-ST Hub.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'NSSH Registration & Caste Verification',
        description: 'Verify 51%+ SC or ST equity ownership in enterprise and register on scsthub.in portal.',
        authorityName: 'National SC-ST Hub (NSSH) / NSIC',
        expectedDurationDays: 3,
        mandatoryDocs: ['Caste Certificate (Digital)', 'Udyam Certificate']
      },
      {
        stepNumber: 2,
        title: 'Machinery Quotation & Bank Sanction',
        description: 'Procure proforma invoices from established machinery manufacturers and submit to commercial bank.',
        authorityName: 'Lending Bank',
        expectedDurationDays: 10,
        mandatoryDocs: ['DPR', 'OEM Quotations']
      },
      {
        stepNumber: 3,
        title: 'Direct Subsidy Release via NSIC',
        description: 'Bank claims 25% capital subsidy from MoMSME/NSIC nodal agency; amount is credited directly to loan account.',
        authorityName: 'NSIC / MoMSME',
        expectedDurationDays: 20,
        mandatoryDocs: ['Machinery Installation Certificate']
      }
    ],
    officialPortalUrl: 'https://www.scsthub.in/',
    applicationMode: 'Online',
    activeBeneficiariesTotal: 84000,
    annualBudgetCr: 1200,
    status: 'active',
    tags: ['SC/ST', '25% Subsidy', 'NSSH', 'Technology Upgradation', 'NSIC']
  },
  {
    id: 'sch-tread',
    code: 'TREAD_WOMEN',
    name: 'TREAD Scheme for Women Entrepreneurs',
    schemeName: 'Trade Related Entrepreneurship Assistance and Development (TREAD)',
    officialName: 'Trade Related Entrepreneurship Assistance and Development (TREAD) for Women',
    ministry: 'Ministry of MSME',
    nodalAgency: 'Micro, Small & Medium Enterprises Development Institutes (MSME-DI)',
    category: 'Women Empowerment',
    description: 'Envisages economic empowerment of women through trade related training, information, and counseling extension activities. Central Government grant up to 30% of total project cost is provided through registered NGOs and Self-Help Group federations.',
    shortSummary: 'Up to 30% Government grant for women micro-enterprises routed through non-profit facilitating organizations with bank loan support.',

    // Database Table Columns:
    governmentLevel: 'Central',
    state: 'All India',
    targetBeneficiaries: ['Women', 'Women SHGs', 'Rural Women Cooperatives'],
    supportedSectors: ['Artisan & Handicrafts', 'Textiles & Handloom', 'Agro & Food Processing', 'Service', 'Trading / Retail'],
    minAge: 18,
    maxAge: 65,
    incomeCriteria: 'Annual family income up to ₹3,00,000 for maximum grant prioritization',
    businessStage: ['idea', 'new_business', 'growth_scaling'],
    maxFunding: 3000000, // ₹30 Lakh
    supportType: '30% Central Government Grant + Bank Credit Handholding',
    requiredDocumentsList: ['Aadhaar Card', 'PAN Card', 'Self-Help Group Resolution / NGO Sponsorship', 'Bank Account Details', 'Project Plan'],
    officialApplicationLink: 'https://msme.gov.in/schemes/trade-related-entrepreneurship-assistance-and-development-tread-scheme-women',
    lastVerifiedDate: '2025-02-11',

    minProjectCost: 100000,
    maxProjectCost: 3000000,
    minLoanAmount: 70000,
    maxLoanAmount: 2100000,
    subsidyRate: {
      generalUrban: 30,
      generalRural: 30,
      specialUrban: 30,
      specialRural: 30
    },
    marginMoneyPercent: {
      general: 10,
      special: 10
    },
    interestSubventionPercent: 0,
    collateralFree: true,
    moratoriumMonths: 6,
    repaymentPeriodYears: 5,
    rules: {
      minAge: 18,
      maxAge: 65,
      requiredCategories: ['Women'],
      requiresWomenOwnership: true,
      allowedSectors: ['Artisan & Handicrafts', 'Textiles & Handloom', 'Agro & Food Processing', 'Service', 'Trading / Retail'],
      allowedStages: ['idea', 'new_business', 'growth_scaling'],
      requiredDocuments: ['aadhaarCard', 'panCard', 'bankStatement6Months']
    },
    combinationRules: {
      canCombineWith: ['NRLM_SHG_REVOLVING_FUND', 'UDYAM_REGISTRATION'],
      disallowedWith: ['PMEGP'],
      stackingAdvice: 'Empowers rural women groups and individual women who lack land titles for commercial loans.'
    },
    milestones: [
      {
        stepNumber: 1,
        title: 'SHG / NGO Federation Formation',
        description: 'Women group or individual entrepreneur associates with empaneled NGO/institution.',
        authorityName: 'MSME-DFO / Registered NGO',
        expectedDurationDays: 7,
        mandatoryDocs: ['Group Resolution', 'Member KYC']
      },
      {
        stepNumber: 2,
        title: 'Project Appraisal & Grant Approval',
        description: 'MSME-DI inspects project proposal and sanctions 30% GoI grant component.',
        authorityName: 'MSME Development Institute',
        expectedDurationDays: 14,
        mandatoryDocs: ['Project Feasibility Document']
      }
    ],
    officialPortalUrl: 'https://msme.gov.in/schemes/trade-related-entrepreneurship-assistance-and-development-tread-scheme-women',
    applicationMode: 'Hybrid (Portal + Physical Verification)',
    activeBeneficiariesTotal: 65000,
    annualBudgetCr: 450,
    status: 'active',
    tags: ['Women', '30% Grant', 'SHG', 'Micro-Enterprise', 'Empowerment']
  }
];

export const MOCK_SUPPORT_CENTERS: SupportCenter[] = [
  {
    id: 'sc-dic-patna',
    name: 'District Industries Centre (DIC) - Central Support Cell',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Industrial Area Phase 1, Opposite Collectorate Office, Road No 4, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    latitude: 25.5941,
    longitude: 85.1376,
    distanceKm: 2.4,
    servicesAvailable: [
      'PMEGP Task Force Documentation & Guidance',
      'Free DPR Preparation Support',
      'Udyam Aadhaar Instant Registration Desk',
      'PM Vishwakarma Biometric Verification Helpdesk'
    ],
    servicesOffered: [
      'PMEGP Task Force Documentation & Guidance',
      'Free DPR Preparation Support',
      'Udyam Aadhaar Instant Registration Desk',
      'PM Vishwakarma Biometric Verification Helpdesk'
    ],
    supportedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'UDYAM', 'STANDUP_INDIA', 'PMFME', 'MUDRA'],
    contactInformation: {
      phone: '+91-612-2215432',
      email: 'gm-dicpatna@bihar.gov.in',
      officerInCharge: 'Shri Manoj Kumar (General Manager, DIC)',
      operatingHours: 'Mon - Sat: 9:30 AM - 5:30 PM (Closed on 2nd/4th Sat)',
      helpline: '0612-2215433'
    },
    phone: '+91-612-2215432',
    email: 'gm-dicpatna@bihar.gov.in',
    officerInCharge: 'Shri Manoj Kumar (General Manager, DIC)',
    workingHours: 'Mon - Sat: 9:30 AM - 5:30 PM (Closed on 2nd/4th Sat)',
    lastVerifiedDate: '2026-08-20',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri'],
    isNodalAuthority: true
  },
  {
    id: 'sc-csc-kankarbagh',
    name: 'CSC Digital Seva Kendra #4102',
    type: 'CSC',
    categoryLabel: 'Common Service Centre',
    address: 'Main Market Road, Near Post Office, Kankarbagh, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800020',
    latitude: 25.5891,
    longitude: 85.1524,
    distanceKm: 4.8,
    servicesAvailable: [
      'PM Vishwakarma Free Artisan Registration',
      'JanSamarth Loan Portal Upload',
      'Caste & Income Digital Certificate Application',
      'Aadhaar Biometric e-KYC'
    ],
    servicesOffered: [
      'PM Vishwakarma Free Artisan Registration',
      'JanSamarth Loan Portal Upload',
      'Caste & Income Digital Certificate Application',
      'Aadhaar Biometric e-KYC'
    ],
    supportedSchemes: ['PM_VISHWAKARMA', 'JANSAMARTH', 'UDYAM', 'PMEGP', 'MUDRA'],
    contactInformation: {
      phone: '+91-9835012489',
      email: 'csc.kankarbagh4102@digitalindia.gov.in',
      officerInCharge: 'Rameshwar Singh (VLE Incharge)',
      operatingHours: 'Mon - Sun: 8:00 AM - 8:00 PM',
      helpline: '14599'
    },
    phone: '+91-9835012489',
    email: 'csc.kankarbagh4102@digitalindia.gov.in',
    officerInCharge: 'Rameshwar Singh (VLE Incharge)',
    workingHours: 'Mon - Sun: 8:00 AM - 8:00 PM',
    lastVerifiedDate: '2026-08-24',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: false
  },
  {
    id: 'sc-msme-dfo-varanasi',
    name: 'MSME Development & Facilitation Office (MSME-DFO)',
    type: 'MSME_DFO',
    categoryLabel: 'MSME Support Centre',
    address: 'Babu Mohan Prasad Building, Cantt Industrial Zone, Varanasi',
    district: 'Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    pincode: '221002',
    latitude: 25.3176,
    longitude: 82.9739,
    distanceKm: 12.0,
    servicesAvailable: [
      'Stand-Up India Handholding',
      'National SC-ST Hub Facilitation',
      'TREAD Women Scheme Advisory',
      'ZED (Zero Defect Zero Effect) Certification Guidance'
    ],
    servicesOffered: [
      'Stand-Up India Handholding',
      'National SC-ST Hub Facilitation',
      'TREAD Women Scheme Advisory',
      'ZED (Zero Defect Zero Effect) Certification Guidance'
    ],
    supportedSchemes: ['STANDUP_INDIA', 'SC_ST_HUB', 'TREAD', 'PMEGP', 'CGTMSE'],
    contactInformation: {
      phone: '+91-542-2503412',
      email: 'dfo-vns@dcmsme.gov.in',
      officerInCharge: 'Dr. Anita Srivastava (Joint Director)',
      operatingHours: 'Mon - Fri: 9:00 AM - 5:30 PM',
      helpline: '0542-2503413'
    },
    phone: '+91-542-2503412',
    email: 'dfo-vns@dcmsme.gov.in',
    officerInCharge: 'Dr. Anita Srivastava (Joint Director)',
    workingHours: 'Mon - Fri: 9:00 AM - 5:30 PM',
    lastVerifiedDate: '2026-08-20',
    documentAssistanceLevel: 'DPR & Appraisal',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-ldm-bank-ranchi',
    name: 'Lead District Manager (LDM Office) - State Level Bankers Committee',
    type: 'LEAD_BANK',
    categoryLabel: 'Bank / Lead District Manager',
    address: 'Bank of India Lead Bank Office, Main Road, Ranchi',
    district: 'Ranchi',
    city: 'Ranchi',
    state: 'Jharkhand',
    pincode: '834001',
    latitude: 23.3441,
    longitude: 85.3096,
    distanceKm: 6.5,
    servicesAvailable: [
      'Resolution of Bank Loan Rejection Grievances',
      'MUDRA Scheme Bank Allotment Escalations',
      'Stand-Up India Bank Connect',
      'CGTMSE Guarantee Compliance Tracking'
    ],
    servicesOffered: [
      'Resolution of Bank Loan Rejection Grievances',
      'MUDRA Scheme Bank Allotment Escalations',
      'Stand-Up India Bank Connect',
      'CGTMSE Guarantee Compliance Tracking'
    ],
    supportedSchemes: ['MUDRA', 'PMEGP', 'STANDUP_INDIA', 'CGTMSE', 'JANSAMARTH'],
    contactInformation: {
      phone: '+91-651-2331908',
      email: 'ldm.ranchi@bankofindia.co.in',
      officerInCharge: 'Shri A. K. Banerjee (Lead District Manager)',
      operatingHours: 'Mon - Fri: 10:00 AM - 5:00 PM',
      helpline: '1800-220-229'
    },
    phone: '+91-651-2331908',
    email: 'ldm.ranchi@bankofindia.co.in',
    officerInCharge: 'Shri A. K. Banerjee (Lead District Manager)',
    workingHours: 'Mon - Fri: 10:00 AM - 5:00 PM',
    lastVerifiedDate: '2026-08-22',
    documentAssistanceLevel: 'Credit Sanction',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-rseti-jaipur',
    name: 'RSETI - Rural Self Employment Training Institute',
    type: 'RSETI',
    categoryLabel: 'Entrepreneurship / Incubation Centre',
    address: 'Sitapura Industrial Area, Near PNB Training Centre, Jaipur',
    district: 'Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302022',
    latitude: 26.7828,
    longitude: 75.8271,
    distanceKm: 8.2,
    servicesAvailable: [
      'Free 10-Day PMEGP EDP Training Certification',
      'Free Food Processing & Tailoring Vocational Courses',
      'Free Food & Accommodation for Rural Trainees',
      'Handholding for Bank Credit Linkage'
    ],
    servicesOffered: [
      'Free 10-Day PMEGP EDP Training Certification',
      'Free Food Processing & Tailoring Vocational Courses',
      'Free Food & Accommodation for Rural Trainees',
      'Handholding for Bank Credit Linkage'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'PMFME', 'PM_VISHWAKARMA'],
    contactInformation: {
      phone: '+91-141-2770541',
      email: 'rsetijaipur@pnb.co.in',
      officerInCharge: 'Smt. Kavita Sharma (Director)',
      operatingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
      helpline: '0141-2770542'
    },
    phone: '+91-141-2770541',
    email: 'rsetijaipur@pnb.co.in',
    officerInCharge: 'Smt. Kavita Sharma (Director)',
    workingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
    lastVerifiedDate: '2026-08-21',
    documentAssistanceLevel: 'EDP Certification',
    languagesSupported: ['Hindi', 'English', 'Rajasthani'],
    isNodalAuthority: true
  }
];

export const VERIFIED_FRAUD_SCAMS: FraudScamItem[] = [
  {
    id: 'scam-01',
    title: 'Fake "PMEGP Loan Approved - Pay ₹2,500 Registration Fee" SMS',
    scamType: 'Fake Approval SMS',
    indicator: 'SMS from sender like "VK-PMEGPL" asking for upfront processing fee before loan disbursement.',
    redFlags: [
      'Demand for fee via UPI / GPay / PhonePe to a personal account',
      'Promise of 100% guaranteed loan sanction without bank inspection',
      'Fake sanction letter bearing forged KVIC emblem'
    ],
    officialClarification: 'KVIC and Government of India NEVER charge any registration fee, upfront commission, or processing fee on UPI. All PMEGP applications are 100% FREE on kviconline.gov.in.',
    verifiedOfficialDomain: 'https://www.kviconline.gov.in',
    reportedDate: '2026-06-15',
    severity: 'critical'
  },
  {
    id: 'scam-02',
    title: 'Fake Website: "www.pm-mudra-loan-online-apply.org.in"',
    scamType: 'Fake Phishing Website',
    indicator: 'Google Ad link masquerading as official Mudra loan portal asking for Aadhaar OTP & bank passwords.',
    redFlags: [
      'Domain ends in .org.in / .xyz / .online instead of official .gov.in or .in',
      'Asks for netbanking password or ATM PIN',
      'Claims to disburse ₹10 Lakhs in 15 minutes without KYC verification'
    ],
    officialClarification: 'The only official portals for MUDRA are mudra.org.in and jansamarth.in. Government sites always end with .gov.in or .nic.in.',
    verifiedOfficialDomain: 'https://www.mudra.org.in',
    reportedDate: '2026-07-02',
    severity: 'critical'
  },
  {
    id: 'scam-03',
    title: 'Fraudulent Middlemen demanding 10% Cash Cut for PM Vishwakarma Toolkit',
    scamType: 'Unauthorized Broker / Agent Fee',
    indicator: 'Agents in village markets claiming they will get ₹15,000 toolkit voucher sanctioned in exchange for ₹2,000 cash cut.',
    redFlags: [
      'Unregistered agent asking for cash upfront',
      'Attempting to hold applicant Aadhaar card',
      'Promise to skip mandatory Gram Panchayat verification'
    ],
    officialClarification: 'PM Vishwakarma registration at CSC is completely free of charge. The ₹15,000 incentive is issued as a direct digital e-voucher in the artisan’s name and cannot be encashed by agents.',
    verifiedOfficialDomain: 'https://pmvishwakarma.gov.in',
    reportedDate: '2026-08-01',
    severity: 'high'
  },
  {
    id: 'scam-04',
    title: 'WhatsApp Group Scam: "Stand-Up India Fast Track Grant Sanction"',
    scamType: 'WhatsApp Registration Fee',
    indicator: 'WhatsApp messages offering to "approve Stand-Up India files directly through Ministry contacts".',
    redFlags: [
      'Unverified phone numbers claiming to be Ministry Secretaries',
      'Asking to deposit security deposit into private saving bank account',
      'No branch visit required claim'
    ],
    officialClarification: 'Stand-Up India is sanctioned solely by commercial bank branches and verified via standupmitra.in. Ministry officials do not directly disburse funds over WhatsApp.',
    verifiedOfficialDomain: 'https://www.standupmitra.in',
    reportedDate: '2026-08-10',
    severity: 'high'
  }
];

export const DEFAULT_ENTREPRENEUR_PROFILE: import('../types').EntrepreneurProfile = {
  id: 'user-sunita-01',
  fullName: 'Sunita Devi',
  phone: '+91 9876543210',
  email: 'sunita.weaver@example.com',
  role: 'entrepreneur',
  age: 34,
  gender: 'female',
  socialCategory: 'OBC',
  isSpecialCategory: true,
  state: 'Bihar',
  district: 'Patna',
  pincode: '800020',
  isRuralArea: true,
  isAspirationalDistrict: false,
  qualification: '10th_pass',
  annualIncome: 180000,
  businessName: 'Ma Sharda Handloom & Silk Weaving',
  sector: 'Artisan & Handicrafts',
  subSector: 'Traditional Silk & Khadi Weaving',
  businessType: 'Proprietorship',
  stage: 'new_business',
  annualTurnover: 180000,
  estimatedProjectCost: 350000,
  requestedLoanAmount: 332500,
  ownContributionAvailable: 17500,
  fundingPurpose: 'Plant & Machinery / Equipment Purchase',
  collateralAvailable: false,
  collateralValue: 0,
  creditScore: 680,
  existingDebt: 0,
  employeesCount: 3,
  documents: {
    aadhaarCard: true,
    panCard: true,
    bankAccountActive: true,
    bankStatement6Months: true,
    incomeCertificate: true,
    udyamRegistration: true,
    casteCertificate: true,
    projectReportDPR: true,
    landOrRentAgreement: true,
    electricityBill: true,
    disabilityCertificate: false,
    gstRegistration: false,
    itReturns2Years: false,
    skillTrainingCertificate: true
  },
  created_at: '2026-08-01T10:00:00Z',
  updated_at: '2026-08-26T10:00:00Z'
};

export const KNOWN_FRAUD_PATTERNS = VERIFIED_FRAUD_SCAMS;

export const SAMPLE_PRESET_PROFILES: { label: string; description: string; profile: Partial<import('../types').EntrepreneurProfile> }[] = [
  {
    label: 'Sunita Devi (Rural Woman Handloom Weaver - SHG Artisan)',
    description: 'Rural, OBC, Handloom & Artisan, Age 34, 10th Pass, Project ₹3.5 Lakhs, eligible for 35% PMEGP subsidy & PM Vishwakarma',
    profile: {
      fullName: 'Sunita Devi',
      phone: '+91 9876543210',
      email: 'sunita.weaver@example.com',
      role: 'entrepreneur',
      age: 34,
      gender: 'female',
      socialCategory: 'OBC',
      isSpecialCategory: true,
      state: 'Bihar',
      district: 'Patna',
      pincode: '800020',
      isRuralArea: true,
      isAspirationalDistrict: false,
      qualification: '10th_pass',
      annualIncome: 180000,
      businessName: 'Ma Sharda Handloom & Silk Weaving',
      sector: 'Artisan & Handicrafts',
      subSector: 'Traditional Silk & Khadi Weaving',
      businessType: 'Proprietorship',
      stage: 'new_business',
      annualTurnover: 180000,
      estimatedProjectCost: 350000,
      requestedLoanAmount: 332500,
      ownContributionAvailable: 17500, // 5% for special category
      fundingPurpose: 'Plant & Machinery / Equipment Purchase',
      collateralAvailable: false,
      collateralValue: 0,
      creditScore: 680,
      existingDebt: 0,
      employeesCount: 3,
      documents: {
        aadhaarCard: true,
        panCard: true,
        bankAccountActive: true,
        bankStatement6Months: true,
        incomeCertificate: true,
        udyamRegistration: true,
        casteCertificate: true,
        projectReportDPR: true,
        landOrRentAgreement: true,
        electricityBill: true,
        disabilityCertificate: false,
        gstRegistration: false,
        itReturns2Years: false,
        skillTrainingCertificate: true
      }
    }
  },
  {
    label: 'Rameshwar Paswan (SC Youth - Manufacturing Auto Ancillary)',
    description: 'SC, Urban, Age 26, ITI Diploma, Project ₹25 Lakhs, looking for Greenfield Stand-Up India or PMEGP 25% subsidy',
    profile: {
      fullName: 'Rameshwar Paswan',
      phone: '+91 9123456780',
      email: 'rameshwar.mfg@example.com',
      role: 'entrepreneur',
      age: 26,
      gender: 'male',
      socialCategory: 'SC',
      isSpecialCategory: true,
      state: 'Uttar Pradesh',
      district: 'Varanasi',
      pincode: '221002',
      isRuralArea: false,
      isAspirationalDistrict: true,
      qualification: 'diploma_iti',
      annualIncome: 240000,
      businessName: 'Jai Bhim Precision Engineering Works',
      sector: 'Manufacturing',
      subSector: 'Automotive Components & Sheet Metal',
      businessType: 'Proprietorship',
      stage: 'new_business',
      annualTurnover: 0,
      estimatedProjectCost: 2500000,
      requestedLoanAmount: 2375000,
      ownContributionAvailable: 125000,
      fundingPurpose: 'Plant & Machinery / Equipment Purchase',
      collateralAvailable: false,
      collateralValue: 0,
      creditScore: 710,
      existingDebt: 0,
      employeesCount: 6,
      documents: {
        aadhaarCard: true,
        panCard: true,
        bankAccountActive: true,
        bankStatement6Months: true,
        incomeCertificate: true,
        udyamRegistration: true,
        casteCertificate: true,
        projectReportDPR: true,
        landOrRentAgreement: true,
        electricityBill: true,
        disabilityCertificate: false,
        gstRegistration: true,
        itReturns2Years: false,
        skillTrainingCertificate: true
      }
    }
  },
  {
    label: 'Fatima Begum (Minority Woman - Food Processing Agro Unit)',
    description: 'Minority Woman, Rural, Age 42, 8th Pass, Project ₹8 Lakhs, Spice Processing & Cold Pressed Oil (PMFME & PMEGP)',
    profile: {
      fullName: 'Fatima Begum',
      phone: '+91 9456789012',
      email: 'fatima.spices@example.com',
      role: 'entrepreneur',
      age: 42,
      gender: 'female',
      socialCategory: 'Minority',
      isSpecialCategory: true,
      state: 'Rajasthan',
      district: 'Jaipur',
      pincode: '302022',
      isRuralArea: true,
      isAspirationalDistrict: false,
      qualification: '8th_pass',
      annualIncome: 150000,
      businessName: 'Noor Organic Spice Mill & Cold Press Oil',
      sector: 'Agro & Food Processing',
      subSector: 'Spices Pulverizing & Mustard Oil Extraction',
      businessType: 'Proprietorship',
      stage: 'growth_scaling',
      annualTurnover: 650000,
      estimatedProjectCost: 800000,
      requestedLoanAmount: 720000,
      ownContributionAvailable: 80000,
      fundingPurpose: 'Plant & Machinery / Equipment Purchase',
      collateralAvailable: false,
      collateralValue: 0,
      creditScore: 660,
      existingDebt: 45000,
      employeesCount: 4,
      documents: {
        aadhaarCard: true,
        panCard: true,
        bankAccountActive: true,
        bankStatement6Months: true,
        incomeCertificate: true,
        udyamRegistration: true,
        casteCertificate: false,
        projectReportDPR: true,
        landOrRentAgreement: true,
        electricityBill: true,
        disabilityCertificate: false,
        gstRegistration: false,
        itReturns2Years: false,
        skillTrainingCertificate: false
      }
    }
  },
  {
    label: 'Vikram Singh (General Category - Tech & Green Renewable Startup)',
    description: 'General, Urban, Age 29, Graduate, Project ₹40 Lakhs, Solar Installation & Green EV charging solutions (CGTMSE & MUDRA)',
    profile: {
      fullName: 'Vikram Singh',
      phone: '+91 9789012345',
      email: 'vikram.green@example.com',
      role: 'entrepreneur',
      age: 29,
      gender: 'male',
      socialCategory: 'General',
      isSpecialCategory: false,
      state: 'Jharkhand',
      district: 'Ranchi',
      pincode: '834001',
      isRuralArea: false,
      isAspirationalDistrict: false,
      qualification: 'graduate',
      annualIncome: 600000,
      businessName: 'SuryaTech Clean Energy Solutions',
      sector: 'Renewable Energy & Green',
      subSector: 'Rooftop Solar EPC & Battery Storage',
      businessType: 'Private Limited',
      stage: 'growth_scaling',
      annualTurnover: 2800000,
      estimatedProjectCost: 4000000,
      requestedLoanAmount: 3400000,
      ownContributionAvailable: 600000,
      fundingPurpose: 'Working Capital & Raw Materials',
      collateralAvailable: false,
      collateralValue: 0,
      creditScore: 745,
      existingDebt: 150000,
      employeesCount: 8,
      documents: {
        aadhaarCard: true,
        panCard: true,
        bankAccountActive: true,
        bankStatement6Months: true,
        incomeCertificate: false,
        udyamRegistration: true,
        casteCertificate: false,
        projectReportDPR: true,
        landOrRentAgreement: true,
        electricityBill: true,
        disabilityCertificate: false,
        gstRegistration: true,
        itReturns2Years: true,
        skillTrainingCertificate: true
      }
    }
  }
];

export const DEFAULT_GOVERNMENT_ANALYTICS: import('../types').GovernmentAnalytics = {
  totalEntrepreneursRegistered: 124800,
  totalEntrepreneursAssisted: 124800,
  totalSubsidyDisbursed: 482000000,
  applicationsCompleted: 28450,
  pendingApplications: 4120,
  averageProcessingDays: 14,
  totalEligibilityChecksRun: 348920,
  demographicInclusion: {
    womenPercent: 46.2,
    scStPercent: 32.8,
    obcPercent: 38.4,
    ruralPercent: 58.6,
    artisanPercent: 24.1
  },
  topEligibilityGapsEncountered: [
    { reason: 'Missing Udyam Registration Certificate', count: 41200, percentage: 38.2 },
    { reason: 'No Viable Detailed Project Report (DPR)', count: 34800, percentage: 32.3 },
    { reason: 'Project Cost Exceeds Scheme Ceiling', count: 28400, percentage: 26.4 },
    { reason: 'Low CIBIL / Overdue Microfinance Entry', count: 22100, percentage: 20.5 },
    { reason: 'Unverified Caste/Category Certificate', count: 18900, percentage: 17.5 }
  ],
  sectorBreakdown: [
    { sector: 'Handloom, Khadi & Textile Crafts', count: 8940, subsidyAmount: 128000000 },
    { sector: 'Agro & Food Processing (PMFME)', count: 7420, subsidyAmount: 145000000 },
    { sector: 'Rural Manufacturing & Fabrication', count: 5890, subsidyAmount: 112000000 },
    { sector: 'Renewable Solar & Bio-Energy', count: 3420, subsidyAmount: 58000000 },
    { sector: 'Service & Repair Enterprise', count: 2780, subsidyAmount: 39000000 }
  ],
  schemeDemandMetrics: [
    { schemeCode: 'PMEGP', schemeName: 'PMEGP Scheme', checksCount: 142000, eligibleRatio: 68.4, averageProjectCost: 780000 },
    { schemeCode: 'PM_VISHWAKARMA', schemeName: 'PM Vishwakarma', checksCount: 98000, eligibleRatio: 84.2, averageProjectCost: 150000 },
    { schemeCode: 'STANDUP_INDIA', schemeName: 'Stand-Up India', checksCount: 42000, eligibleRatio: 41.5, averageProjectCost: 2800000 },
    { schemeCode: 'PMFME', schemeName: 'PMFME Food Processing', checksCount: 36000, eligibleRatio: 62.1, averageProjectCost: 920000 },
    { schemeCode: 'MUDRA_LOAN', schemeName: 'Pradhan Mantri MUDRA', checksCount: 89000, eligibleRatio: 79.5, averageProjectCost: 350000 }
  ],
  topRejectionGaps: [
    { gapName: 'Missing Udyam Registration Certificate', affectedCount: 41200, percentage: 38.2, remedyAction: '1-Click Free Udyam Digital Assist desk integration' },
    { gapName: 'No Viable Detailed Project Report (DPR)', affectedCount: 34800, percentage: 32.3, remedyAction: 'Automated DPR Generator & DIC Mentor Assignment' },
    { gapName: 'Low CIBIL / Overdue Microfinance Entry', affectedCount: 22100, percentage: 20.5, remedyAction: 'Credit Repair Counseling at Lead Bank Office' },
    { gapName: 'Unverified Caste/Category Certificate', affectedCount: 18900, percentage: 17.5, remedyAction: 'Integration with State e-District Certificate API' }
  ],
  districtWiseCoverage: [
    { district: 'Patna', state: 'Bihar', applicants: 14200, sanctionRate: 72.4 },
    { district: 'Varanasi', state: 'Uttar Pradesh', applicants: 11800, sanctionRate: 69.1 },
    { district: 'Ranchi', state: 'Jharkhand', applicants: 8900, sanctionRate: 64.8 },
    { district: 'Jaipur', state: 'Rajasthan', applicants: 10400, sanctionRate: 71.0 },
    { district: 'Guwahati', state: 'Assam', applicants: 6200, sanctionRate: 66.5 }
  ]
};

