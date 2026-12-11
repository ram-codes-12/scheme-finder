import {
  SupportCenter,
  SupportCenterType,
  EvaluatedSupportCenter,
  SupportChannelSuitabilityScore,
  EntrepreneurProfile
} from '../types';

// ============================================================================
// 1. CONFIGURABLE SUITABILITY SCORING WEIGHTS
// ============================================================================

export interface SuitabilityWeightsConfig {
  serviceMatchWeight: number; // 40% (default 40)
  schemeSupportWeight: number; // 30% (default 30)
  distanceWeight: number; // 20% (default 20)
  documentAssistanceWeight: number; // 10% (default 10)
}

export const DEFAULT_SUITABILITY_WEIGHTS: SuitabilityWeightsConfig = {
  serviceMatchWeight: 40,
  schemeSupportWeight: 30,
  distanceWeight: 20,
  documentAssistanceWeight: 10
};

// ============================================================================
// 2. COMPREHENSIVE SUPPORT CHANNEL DATABASE
// ============================================================================

export const COMPREHENSIVE_SUPPORT_CENTERS: SupportCenter[] = [
  // --- DISTRICT INDUSTRIES CENTRES (DIC) ---
  {
    id: 'sc-dic-patna',
    name: 'District Industries Centre (DIC) - Patna Headquarters',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Industrial Estate Phase 1, Opposite Collectorate Office, Road No 4, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    latitude: 25.5941,
    longitude: 85.1376,
    servicesAvailable: [
      'PMEGP Task Force Documentation & Guidance',
      'Free DPR Preparation & Financial Modeling Support',
      'Udyam Aadhaar Instant Registration Desk',
      'PM Vishwakarma Biometric Verification Helpdesk',
      'District Task Force Committee (DTFC) Interview Cell',
      'Industrial Land & Power Tariff Subsidy Clearance'
    ],
    supportedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'UDYAM', 'STANDUP_INDIA', 'PMFME', 'MUDRA'],
    contactInformation: {
      phone: '+91-612-2215432',
      email: 'gm-dicpatna@bihar.gov.in',
      officerInCharge: 'Shri Manoj Kumar (General Manager, DIC)',
      operatingHours: 'Mon - Sat: 9:30 AM - 5:30 PM (Closed 2nd/4th Sat)',
      helpline: '0612-2215433'
    },
    lastVerifiedDate: '2026-08-20',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri', 'Maithili'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-varanasi',
    name: 'District Industries Centre (DIC) - Varanasi Nodal Hub',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Chowkaghat Industrial Area, Near Sanskrit University, Varanasi',
    district: 'Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    pincode: '221002',
    latitude: 25.3288,
    longitude: 82.9912,
    servicesAvailable: [
      'ODOP (One District One Product) Banarasi Silk Subsidy Cell',
      'PMEGP Application Scrutiny & DPR Drafting',
      'PM Vishwakarma Weaver & Artisan Facilitation',
      'JanSamarth Credit Linkage Counseling',
      'Government e-Marketplace (GeM) Vendor Onboarding'
    ],
    supportedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'MUDRA', 'STANDUP_INDIA', 'UDYAM', 'CGTMSE'],
    contactInformation: {
      phone: '+91-542-2204192',
      email: 'dicvns-up@nic.in',
      officerInCharge: 'Shri Virendra Kumar (Joint Commissioner, Industries)',
      operatingHours: 'Mon - Fri: 9:30 AM - 6:00 PM',
      helpline: '1800-180-0888'
    },
    lastVerifiedDate: '2026-08-22',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-jaipur',
    name: 'District Industries Centre (DIC) - Jaipur Urban & Rural',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Udyog Bhawan, Tilak Marg, C-Scheme, Jaipur',
    district: 'Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302005',
    latitude: 26.9077,
    longitude: 75.8016,
    servicesAvailable: [
      'Mukhyamantri Laghu Udyog Protsahan Yojana (MLUPY) Desk',
      'PMEGP Subsidy Claim & Bank Forwarding',
      'Handicraft Artisan Identity Card (Pehchan) Issuance',
      'Free DPR Financial Projection Validation',
      'Women Entrepreneur Special Subsidy Desk'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'STANDUP_INDIA', 'PM_VISHWAKARMA', 'TREAD', 'UDYAM'],
    contactInformation: {
      phone: '+91-141-2227748',
      email: 'dic.jaipur@rajasthan.gov.in',
      officerInCharge: 'Shri R. K. Shekhawat (General Manager)',
      operatingHours: 'Mon - Fri: 9:30 AM - 6:00 PM',
      helpline: '0141-2227749'
    },
    lastVerifiedDate: '2026-08-18',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Rajasthani'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-pune',
    name: 'District Industries Centre (DIC) - Pune Industrial Cell',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Agriculture College Compound, Shivajinagar, Pune',
    district: 'Pune',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411005',
    latitude: 18.5314,
    longitude: 73.8446,
    servicesAvailable: [
      'PMEGP Online Submissions & DTFC Vetting',
      'CMEGP (Chief Minister Employment Generation Scheme) Cell',
      'Agro & Food Processing Subsidy Clearance',
      'Export Promotion & Cluster Development Advisory',
      'Udyam & ZED Certification Assistance'
    ],
    supportedSchemes: ['PMEGP', 'PMFME', 'MUDRA', 'STANDUP_INDIA', 'CGTMSE', 'UDYAM'],
    contactInformation: {
      phone: '+91-20-25537241',
      email: 'gmdic.pune@maharashtra.gov.in',
      officerInCharge: 'Shri S. D. Deshmukh (General Manager)',
      operatingHours: 'Mon - Fri: 9:45 AM - 6:15 PM',
      helpline: '020-25537242'
    },
    lastVerifiedDate: '2026-08-25',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Marathi', 'Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-delhi',
    name: 'District Industries Centre (DIC) - Delhi State Industrial Hub',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: '419, FIE Patparganj Industrial Area, New Delhi',
    district: 'Delhi',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110092',
    latitude: 28.6289,
    longitude: 77.3050,
    servicesAvailable: [
      'PMEGP State Task Force Interview Cell',
      'High-Tech MSME DPR & Financial Project Evaluation',
      'Udyam Registration & Export Guidance Desk',
      'PM Vishwakarma Artisan Support Hub',
      'Delhi Industrial Concession Clearance'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'STANDUP_INDIA', 'PM_VISHWAKARMA', 'UDYAM', 'CGTMSE'],
    contactInformation: {
      phone: '+91-11-22156821',
      email: 'dic-delhi@nic.in',
      officerInCharge: 'Shri Arvind Rawat (Joint Director, Industries)',
      operatingHours: 'Mon - Fri: 9:30 AM - 6:00 PM',
      helpline: '011-22156822'
    },
    lastVerifiedDate: '2026-08-24',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Punjabi'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-mumbai',
    name: 'District Industries Centre (DIC) - Mumbai Suburban Hub',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'Old Secretariat Annex, Fort, Mumbai',
    district: 'Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400032',
    latitude: 18.9322,
    longitude: 72.8315,
    servicesAvailable: [
      'CMEGP & PMEGP Special Task Force Cell',
      'Women SHG Micro-Enterprise Subsidy Desk',
      'Startup & Scale-up DPR Verification',
      'MSME Delayed Payment Council Public Counter'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'STANDUP_INDIA', 'UDYAM', 'CGTMSE', 'TREAD'],
    contactInformation: {
      phone: '+91-22-22026842',
      email: 'gmdic.mumbai@maharashtra.gov.in',
      officerInCharge: 'Smt. Pallavi Kulkarni (Joint Director)',
      operatingHours: 'Mon - Fri: 9:45 AM - 6:00 PM',
      helpline: '022-22026843'
    },
    lastVerifiedDate: '2026-08-23',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Marathi', 'Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-dic-bangalore',
    name: 'District Industries Centre (DIC) - Bengaluru Urban',
    type: 'DIC',
    categoryLabel: 'District Industries Centre',
    address: 'West of Chord Road, Rajajinagar Industrial Town, Bengaluru',
    district: 'Bangalore',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560010',
    latitude: 12.9866,
    longitude: 77.5533,
    servicesAvailable: [
      'PMEGP & Prime Minister Vishwakarma Facilitation',
      'Karnataka Chief Minister Self-Employment (CMEGP) Desk',
      'Technology Upgradation (CLCSS) Project Guidance',
      'Udyam Registration Free Helpdesk'
    ],
    supportedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'MUDRA', 'STANDUP_INDIA', 'UDYAM', 'CLCSS'],
    contactInformation: {
      phone: '+91-80-23351982',
      email: 'dicbangalore@karnataka.gov.in',
      officerInCharge: 'Shri K. N. Ramesh (General Manager)',
      operatingHours: 'Mon - Fri: 10:00 AM - 5:30 PM',
      helpline: '080-23351983'
    },
    lastVerifiedDate: '2026-08-22',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Kannada', 'English', 'Hindi'],
    isNodalAuthority: true
  },

  // --- COMMON SERVICE CENTRES (CSC) ---
  {
    id: 'sc-csc-patna-kankarbagh',
    name: 'CSC Digital Seva Kendra #4102 - Kankarbagh',
    type: 'CSC',
    categoryLabel: 'Common Service Centre',
    address: 'Main Market Road, Near Head Post Office, Kankarbagh, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800020',
    latitude: 25.5891,
    longitude: 85.1524,
    servicesAvailable: [
      'PM Vishwakarma Free Artisan Biometric e-KYC Registration',
      'JanSamarth Loan Portal Application & Document Upload',
      'Caste, Domicile & Income Digital Certificate Application',
      'Udyam Registration Certificate Generation',
      'Aadhaar Mobile Linkage & Biometric Authentication',
      'PMEGP Portal Online Document Scanning & Upload'
    ],
    supportedSchemes: ['PM_VISHWAKARMA', 'JANSAMARTH', 'UDYAM', 'PMEGP', 'MUDRA'],
    contactInformation: {
      phone: '+91-9835012489',
      email: 'csc.kankarbagh4102@digitalindia.gov.in',
      officerInCharge: 'Rameshwar Singh (Certified VLE Lead)',
      operatingHours: 'Mon - Sun: 8:00 AM - 8:00 PM (Open 7 Days)',
      helpline: '14599 (CSC Helpdesk)'
    },
    lastVerifiedDate: '2026-08-24',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri'],
    isNodalAuthority: false
  },
  {
    id: 'sc-csc-varanasi-godowlia',
    name: 'CSC Digital Seva Kendra #8914 - Godowlia Market',
    type: 'CSC',
    categoryLabel: 'Common Service Centre',
    address: 'Shop No 14, Dashashwamedh Complex, Godowlia, Varanasi',
    district: 'Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    pincode: '221001',
    latitude: 25.3082,
    longitude: 83.0065,
    servicesAvailable: [
      'PM Vishwakarma Weaver Biometric Registration',
      'PMEGP Application Form Online Submission',
      'Aadhaar / PAN Card Digital Verification',
      'JanSamarth Document Uploading Desk',
      'Bank Account Direct Benefit Transfer (DBT) Seeding'
    ],
    supportedSchemes: ['PM_VISHWAKARMA', 'PMEGP', 'MUDRA', 'UDYAM', 'JANSAMARTH'],
    contactInformation: {
      phone: '+91-9450123984',
      email: 'csc.varanasi8914@digitalindia.gov.in',
      officerInCharge: 'Alok Maurya (VLE Incharge)',
      operatingHours: 'Mon - Sat: 8:30 AM - 7:30 PM',
      helpline: '14599'
    },
    lastVerifiedDate: '2026-08-23',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: false
  },
  {
    id: 'sc-csc-jaipur-sanganer',
    name: 'CSC Digital Seva Kendra #3201 - Sanganer Artisan Hub',
    type: 'CSC',
    categoryLabel: 'Common Service Centre',
    address: 'Block Printing Market, Near Bus Terminal, Sanganer, Jaipur',
    district: 'Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302029',
    latitude: 26.8184,
    longitude: 75.7686,
    servicesAvailable: [
      'PM Vishwakarma Artisan Registration & Verification',
      'PMEGP Online Form Scanning & Submission',
      'Udyam MSME Certificate Generation',
      'JanSamarth Portal Application',
      'Digital Signature (DSC) Issuance'
    ],
    supportedSchemes: ['PM_VISHWAKARMA', 'PMEGP', 'UDYAM', 'MUDRA', 'STANDUP_INDIA'],
    contactInformation: {
      phone: '+91-9829045123',
      email: 'csc.sanganer3201@digitalindia.gov.in',
      officerInCharge: 'Sunil Choudhary (VLE)',
      operatingHours: 'Mon - Sun: 8:00 AM - 8:00 PM',
      helpline: '14599'
    },
    lastVerifiedDate: '2026-08-21',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'Rajasthani', 'English'],
    isNodalAuthority: false
  },
  {
    id: 'sc-csc-delhi-connaught',
    name: 'CSC Digital Seva Kendra #1105 - Central Delhi Hub',
    type: 'CSC',
    categoryLabel: 'Common Service Centre',
    address: 'Palika Kendra Complex, Near Rajiv Chowk Metro Gate 4, New Delhi',
    district: 'Delhi',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    latitude: 28.6328,
    longitude: 77.2197,
    servicesAvailable: [
      'PM Vishwakarma Instant Biometric Verification',
      'Udyam Registration Certificate Desk',
      'JanSamarth Loan Document Scanning & Upload',
      'PMEGP Online Portal Filing'
    ],
    supportedSchemes: ['PM_VISHWAKARMA', 'UDYAM', 'JANSAMARTH', 'PMEGP', 'MUDRA'],
    contactInformation: {
      phone: '+91-9810234567',
      email: 'csc.connaught1105@digitalindia.gov.in',
      officerInCharge: 'Rajeev Sharma (VLE Manager)',
      operatingHours: 'Mon - Sun: 8:30 AM - 8:00 PM',
      helpline: '14599'
    },
    lastVerifiedDate: '2026-08-25',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: false
  },

  // --- MSME SUPPORT CENTRES & DFOS ---
  {
    id: 'sc-msme-dfo-patna',
    name: 'MSME Development & Facilitation Office (MSME-DFO) - Bihar',
    type: 'MSME_DFO',
    categoryLabel: 'MSME Support Centre',
    address: 'Gosai Tola, Patliputra Colony, Industrial Area, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800013',
    latitude: 25.6312,
    longitude: 85.1098,
    servicesAvailable: [
      'National SC-ST Hub Special Handholding & Tender Support',
      'Stand-Up India Greenfield Project Appraisal Assistance',
      'TREAD Scheme for Women SHGs Project Formulation',
      'ZED (Zero Defect Zero Effect) Green Subsidy Certification',
      'MSME Champions Grievance Escalation Desk',
      'Credit Linked Capital Subsidy Scheme Guidance'
    ],
    supportedSchemes: ['SC_ST_HUB', 'STANDUP_INDIA', 'TREAD', 'PMEGP', 'CGTMSE', 'UDYAM'],
    contactInformation: {
      phone: '+91-612-2262719',
      email: 'dfo-patna@dcmsme.gov.in',
      officerInCharge: 'Dr. Pradeep Kumar (Joint Director & Head of Office)',
      operatingHours: 'Mon - Fri: 9:00 AM - 5:30 PM',
      helpline: '0612-2262720'
    },
    lastVerifiedDate: '2026-08-19',
    documentAssistanceLevel: 'DPR & Appraisal',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-msme-dfo-varanasi',
    name: 'MSME Development & Facilitation Office (MSME-DFO) - Varanasi',
    type: 'MSME_DFO',
    categoryLabel: 'MSME Support Centre',
    address: 'Babu Mohan Prasad Building, Cantt Industrial Zone, Varanasi',
    district: 'Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    pincode: '221002',
    latitude: 25.3176,
    longitude: 82.9739,
    servicesAvailable: [
      'Stand-Up India Handholding & Credit Evaluation',
      'National SC-ST Hub Facilitation & Tender Fee Waivers',
      'TREAD Women Scheme Advisory',
      'ZED Certification & Testing Subsidy',
      'Cluster Development Project Appraisal'
    ],
    supportedSchemes: ['STANDUP_INDIA', 'SC_ST_HUB', 'TREAD', 'PMEGP', 'CGTMSE'],
    contactInformation: {
      phone: '+91-542-2503412',
      email: 'dfo-vns@dcmsme.gov.in',
      officerInCharge: 'Dr. Anita Srivastava (Joint Director)',
      operatingHours: 'Mon - Fri: 9:00 AM - 5:30 PM',
      helpline: '0542-2503413'
    },
    lastVerifiedDate: '2026-08-20',
    documentAssistanceLevel: 'DPR & Appraisal',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-msme-dfo-delhi',
    name: 'MSME Development & Facilitation Office (MSME-DFO) - Okhla, New Delhi',
    type: 'MSME_DFO',
    categoryLabel: 'MSME Support Centre',
    address: 'Phase III, Okhla Industrial Area, New Delhi',
    district: 'Delhi',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110020',
    latitude: 28.5355,
    longitude: 77.2690,
    servicesAvailable: [
      'National SC-ST Hub High-Tech Project Vetting',
      'Stand-Up India ₹10L - ₹1Cr Loan Project Preparation',
      'ZED Green Certification & Subsidized Testing Labs',
      'GeM Public Procurement Vendor Registration Handholding'
    ],
    supportedSchemes: ['STANDUP_INDIA', 'SC_ST_HUB', 'CGTMSE', 'PMEGP', 'UDYAM'],
    contactInformation: {
      phone: '+91-11-26847225',
      email: 'dfo-delhi@dcmsme.gov.in',
      officerInCharge: 'Shri Sanjeev Chawla (Director)',
      operatingHours: 'Mon - Fri: 9:30 AM - 5:30 PM',
      helpline: '011-26847226'
    },
    lastVerifiedDate: '2026-08-23',
    documentAssistanceLevel: 'DPR & Appraisal',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },

  // --- BANKS & LEAD DISTRICT OFFICES (LDM) ---
  {
    id: 'sc-bank-sbi-patna',
    name: 'State Bank of India (SBI) - MSME Specialized Credit Hub & LDM Office',
    type: 'LEAD_BANK',
    categoryLabel: 'Bank / Lead District Manager',
    address: 'SBI Local Head Office Campus, West Gandhi Maidan, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    latitude: 25.6174,
    longitude: 85.1432,
    servicesAvailable: [
      'PMEGP Bank Sanction & Term Loan Appraisal',
      'MUDRA (Shishu, Kishore, Tarun) Instant Loan Processing',
      'Stand-Up India Collateral-Free Processing Desk',
      'CGTMSE Guarantee Coverage Enrollment',
      'Lead District Manager (LDM) Banking Grievance Cell',
      'Direct Subsidy Claim Account (TDR) Opening'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'STANDUP_INDIA', 'CGTMSE', 'JANSAMARTH'],
    contactInformation: {
      phone: '+91-612-2201945',
      email: 'ldm.patna@sbi.co.in',
      officerInCharge: 'Shri Alok Vardhan (Lead District Manager, Patna)',
      operatingHours: 'Mon - Sat: 10:00 AM - 4:30 PM (Closed 2nd/4th Sat)',
      helpline: '1800-1234'
    },
    lastVerifiedDate: '2026-08-24',
    documentAssistanceLevel: 'Credit Sanction',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-bank-bob-varanasi',
    name: 'Bank of Baroda - Lead Bank Office & SME Loan Factory',
    type: 'LEAD_BANK',
    categoryLabel: 'Bank / Lead District Manager',
    address: 'Varanasi Zonal Office, D-58/12, Sigra, Varanasi',
    district: 'Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    pincode: '221010',
    latitude: 25.3195,
    longitude: 82.9893,
    servicesAvailable: [
      'Resolution of Bank Loan Rejection Grievances',
      'MUDRA Scheme Bank Disbursal & Sanction Letters',
      'Stand-Up India Credit Sanctioning Desk',
      'CGTMSE Coverage Verification',
      'PMEGP Margin Money Lock-in Management'
    ],
    supportedSchemes: ['MUDRA', 'PMEGP', 'STANDUP_INDIA', 'CGTMSE', 'JANSAMARTH'],
    contactInformation: {
      phone: '+91-542-2223891',
      email: 'ldm.varanasi@bankofbaroda.co.in',
      officerInCharge: 'Shri Rajesh Mishra (Lead District Manager)',
      operatingHours: 'Mon - Sat: 10:00 AM - 4:30 PM (Closed 2nd/4th Sat)',
      helpline: '1800-5700'
    },
    lastVerifiedDate: '2026-08-22',
    documentAssistanceLevel: 'Credit Sanction',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-bank-sidbi-jaipur',
    name: 'SIDBI - Small Industries Development Bank of India Branch',
    type: 'BANK',
    categoryLabel: 'Development Bank',
    address: 'Ground Floor, Jeevan Nidhi-II, LIC Building, Bhawani Singh Road, Jaipur',
    district: 'Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302005',
    latitude: 26.9015,
    longitude: 75.8082,
    servicesAvailable: [
      'Stand-Up India Direct Nodal Support & Portal Verification',
      'CGTMSE Guarantee Compliance Tracking',
      'MUDRA Refinance Guidance for Lending Institutions',
      'Green Energy & Rooftop Solar MSME Soft Loans'
    ],
    supportedSchemes: ['STANDUP_INDIA', 'CGTMSE', 'MUDRA', 'PMFME'],
    contactInformation: {
      phone: '+91-141-2742961',
      email: 'jaipuro@sidbi.in',
      officerInCharge: 'Shri Vikramaditya Mathur (General Manager)',
      operatingHours: 'Mon - Fri: 9:30 AM - 5:30 PM',
      helpline: '1800-226-753'
    },
    lastVerifiedDate: '2026-08-17',
    documentAssistanceLevel: 'Credit Sanction',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-bank-pnb-delhi',
    name: 'Punjab National Bank (PNB) - Lead Bank & MSME Corporate Centre',
    type: 'LEAD_BANK',
    categoryLabel: 'Bank / Lead District Manager',
    address: 'PNB House, 7 Bhikaji Cama Place, New Delhi',
    district: 'Delhi',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110066',
    latitude: 28.5672,
    longitude: 77.1895,
    servicesAvailable: [
      'PMEGP Direct Loan Sanction & In-Principle Approval',
      'MUDRA Loan Disbursals for Manufacturing Units',
      'CGTMSE Collateral-Free Scheme Approvals',
      'Lead District Manager Grievance Resolution Desk'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'CGTMSE', 'STANDUP_INDIA', 'JANSAMARTH'],
    contactInformation: {
      phone: '+91-11-26102303',
      email: 'ldm.delhi@pnb.co.in',
      officerInCharge: 'Shri S. K. Aggarwal (Lead District Manager)',
      operatingHours: 'Mon - Sat: 10:00 AM - 4:30 PM (Closed 2nd/4th Sat)',
      helpline: '1800-180-2222'
    },
    lastVerifiedDate: '2026-08-25',
    documentAssistanceLevel: 'Credit Sanction',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },

  // --- ENTREPRENEURSHIP & INCUBATION CENTRES (RSETI / INCUBATORS) ---
  {
    id: 'sc-rseti-patna',
    name: 'RSETI - Rural Self Employment Training Institute (Patna)',
    type: 'RSETI',
    categoryLabel: 'Entrepreneurship / Incubation Centre',
    address: 'Near SBI Training Centre, Anisabad Industrial Road, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800002',
    latitude: 25.5782,
    longitude: 85.0934,
    servicesAvailable: [
      'Mandatory Free 10-Day PMEGP EDP Training Certification',
      'Free Agro-Processing, Tailoring & Electrical Vocational Courses',
      'Free Boarding & Accommodation for Rural Entrepreneurs',
      'Detailed Business Plan & DPR Preparation Handholding',
      'Post-Training Bank Loan Linkage Assistance'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'PMFME', 'PM_VISHWAKARMA', 'TREAD'],
    contactInformation: {
      phone: '+91-612-2258912',
      email: 'rsetipatna@sbi.co.in',
      officerInCharge: 'Shri Devendra Prasad (Director, RSETI Patna)',
      operatingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
      helpline: '0612-2258913'
    },
    lastVerifiedDate: '2026-08-23',
    documentAssistanceLevel: 'EDP Certification',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri'],
    isNodalAuthority: true
  },
  {
    id: 'sc-rseti-jaipur',
    name: 'RSETI - Rural Self Employment Training Institute (Jaipur)',
    type: 'RSETI',
    categoryLabel: 'Entrepreneurship / Incubation Centre',
    address: 'Sitapura Industrial Area, Near PNB Training Centre, Jaipur',
    district: 'Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302022',
    latitude: 26.7828,
    longitude: 75.8271,
    servicesAvailable: [
      'Free 10-Day PMEGP EDP Training & Government Certificate',
      'Food Processing & Solar Maintenance Incubation',
      'Financial Literacy & Bank Loan Documentation Bootcamps',
      'Mentorship by Successful MSME Founders'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'PMFME', 'PM_VISHWAKARMA'],
    contactInformation: {
      phone: '+91-141-2770541',
      email: 'rsetijaipur@pnb.co.in',
      officerInCharge: 'Smt. Kavita Sharma (Director)',
      operatingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
      helpline: '0141-2770542'
    },
    lastVerifiedDate: '2026-08-21',
    documentAssistanceLevel: 'EDP Certification',
    languagesSupported: ['Hindi', 'English', 'Rajasthani'],
    isNodalAuthority: true
  },
  {
    id: 'sc-rseti-delhi',
    name: 'RSETI - Rural & Urban Enterprise Incubation Hub (Delhi)',
    type: 'RSETI',
    categoryLabel: 'Entrepreneurship / Incubation Centre',
    address: 'NABARD Regional Office Campus, 24 Rajendra Place, New Delhi',
    district: 'Delhi',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110008',
    latitude: 28.6432,
    longitude: 77.1788,
    servicesAvailable: [
      'Mandatory PMEGP EDP Certification Course',
      'DPR Financial Projections & Cashflow Validation',
      'Free Startup Mentorship & Legal Compliance Clinic'
    ],
    supportedSchemes: ['PMEGP', 'MUDRA', 'STANDUP_INDIA', 'PMFME'],
    contactInformation: {
      phone: '+91-11-25761234',
      email: 'rseti.delhi@nabard.org',
      officerInCharge: 'Dr. Vivek Mehra (Director of Training)',
      operatingHours: 'Mon - Sat: 9:00 AM - 5:30 PM',
      helpline: '011-25761235'
    },
    lastVerifiedDate: '2026-08-24',
    documentAssistanceLevel: 'EDP Certification',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },

  // --- SCHEME-SPECIFIC AUTHORIZED OFFICES (KVIC / PMFME DRP) ---
  {
    id: 'sc-kvic-bihar',
    name: 'KVIC State Office - Bihar (Khadi & Village Industries Commission)',
    type: 'KVIC',
    categoryLabel: 'Scheme-Specific Authorized Office',
    address: 'Dr. Rajendra Prasad Path, Exhibition Road, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    latitude: 25.6092,
    longitude: 85.1482,
    servicesAvailable: [
      'PMEGP Central Nodal Agency State Desk',
      'Direct Subsidy Claim & Lock-in Settlement Cell',
      'Honey Mission & Village Industries Grant Processing',
      'PMEGP 2nd Loan (Upgrading Existing Unit up to ₹1 Crore) Desk',
      'Gramodyog Vikas Yojana Training & Equipment Distribution'
    ],
    supportedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'UDYAM'],
    contactInformation: {
      phone: '+91-612-2321458',
      email: 'sobihar.kvic@gov.in',
      officerInCharge: 'Shri R. N. Sinha (State Director, KVIC)',
      operatingHours: 'Mon - Fri: 9:30 AM - 5:30 PM',
      helpline: '1800-3000-0034'
    },
    lastVerifiedDate: '2026-08-25',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English'],
    isNodalAuthority: true
  },
  {
    id: 'sc-pmfme-patna',
    name: 'PMFME District Resource Person (DRP) Facilitation Cell',
    type: 'PMFME_DESK',
    categoryLabel: 'Scheme-Specific Authorized Office',
    address: 'Bihar State Agricultural Marketing Board Campus, Pant Bhawan, Bailey Road, Patna',
    district: 'Patna',
    city: 'Patna',
    state: 'Bihar',
    pincode: '800001',
    latitude: 25.6084,
    longitude: 85.1147,
    servicesAvailable: [
      'PMFME 35% Capital Subsidy (Up to ₹10 Lakhs) DPR Preparation',
      'FSSAI Food Safety License Application Assistance',
      'SHG Seed Capital (₹40,000 per member) Grant Processing',
      'Common Incubation Facility Access for Food Products',
      'Branding & Packaging Support under ODOP'
    ],
    supportedSchemes: ['PMFME', 'MUDRA', 'UDYAM'],
    contactInformation: {
      phone: '+91-612-2545102',
      email: 'pmfme-bihar@gov.in',
      officerInCharge: 'Shri Ajay Kumar (Lead District Resource Person)',
      operatingHours: 'Mon - Sat: 9:30 AM - 5:30 PM',
      helpline: '011-26497047'
    },
    lastVerifiedDate: '2026-08-22',
    documentAssistanceLevel: 'Comprehensive Hands-on',
    languagesSupported: ['Hindi', 'English', 'Bhojpuri'],
    isNodalAuthority: true
  }
];

// ============================================================================
// 3. GEOGRAPHIC LOCATIONS & PINCODE DATABASE (INDIA)
// ============================================================================

export interface DistrictLocationRecord {
  name: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

export const DISTRICT_COORDINATES: Record<string, { lat: number; lng: number; state: string; pincode?: string }> = {
  patna: { lat: 25.5941, lng: 85.1376, state: 'Bihar', pincode: '800001' },
  varanasi: { lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh', pincode: '221002' },
  jaipur: { lat: 26.9124, lng: 75.7873, state: 'Rajasthan', pincode: '302005' },
  pune: { lat: 18.5204, lng: 73.8567, state: 'Maharashtra', pincode: '411005' },
  mumbai: { lat: 19.0760, lng: 72.8777, state: 'Maharashtra', pincode: '400001' },
  delhi: { lat: 28.6139, lng: 77.2090, state: 'Delhi', pincode: '110001' },
  bangalore: { lat: 12.9716, lng: 77.5946, state: 'Karnataka', pincode: '560001' },
  bengaluru: { lat: 12.9716, lng: 77.5946, state: 'Karnataka', pincode: '560001' },
  chennai: { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu', pincode: '600001' },
  kolkata: { lat: 22.5726, lng: 88.3639, state: 'West Bengal', pincode: '700001' },
  ahmedabad: { lat: 23.0225, lng: 72.5714, state: 'Gujarat', pincode: '380001' },
  hyderabad: { lat: 17.3850, lng: 78.4867, state: 'Telangana', pincode: '500001' },
  lucknow: { lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh', pincode: '226001' },
  ranchi: { lat: 23.3441, lng: 85.3096, state: 'Jharkhand', pincode: '834001' },
  coimbatore: { lat: 11.0168, lng: 76.9558, state: 'Tamil Nadu', pincode: '641001' },
  indore: { lat: 22.7196, lng: 75.8577, state: 'Madhya Pradesh', pincode: '452001' },
  bhopal: { lat: 23.2599, lng: 77.4126, state: 'Madhya Pradesh', pincode: '462001' },
  surat: { lat: 21.1702, lng: 72.8311, state: 'Gujarat', pincode: '395001' },
  chandigarh: { lat: 30.7333, lng: 76.7794, state: 'Chandigarh', pincode: '160017' },
  guwahati: { lat: 26.1445, lng: 91.7362, state: 'Assam', pincode: '781001' },
  kochi: { lat: 9.9312, lng: 76.2673, state: 'Kerala', pincode: '682001' }
};

export const PRESET_DISTRICTS: DistrictLocationRecord[] = [
  { name: 'Patna', state: 'Bihar', pincode: '800001', lat: 25.5941, lng: 85.1376 },
  { name: 'Varanasi', state: 'Uttar Pradesh', pincode: '221002', lat: 25.3176, lng: 82.9739 },
  { name: 'Jaipur', state: 'Rajasthan', pincode: '302005', lat: 26.9124, lng: 75.7873 },
  { name: 'Pune', state: 'Maharashtra', pincode: '411005', lat: 18.5204, lng: 73.8567 },
  { name: 'Mumbai', state: 'Maharashtra', pincode: '400001', lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi', state: 'Delhi', pincode: '110001', lat: 28.6139, lng: 77.2090 },
  { name: 'Bangalore', state: 'Karnataka', pincode: '560001', lat: 12.9716, lng: 77.5946 },
  { name: 'Kolkata', state: 'West Bengal', pincode: '700001', lat: 22.5726, lng: 88.3639 },
  { name: 'Chennai', state: 'Tamil Nadu', pincode: '600001', lat: 13.0827, lng: 80.2707 },
  { name: 'Hyderabad', state: 'Telangana', pincode: '500001', lat: 17.3850, lng: 78.4867 },
  { name: 'Lucknow', state: 'Uttar Pradesh', pincode: '226001', lat: 26.8467, lng: 80.9462 },
  { name: 'Ranchi', state: 'Jharkhand', pincode: '834001', lat: 23.3441, lng: 85.3096 },
  { name: 'Ahmedabad', state: 'Gujarat', pincode: '380001', lat: 23.0225, lng: 72.5714 },
  { name: 'Indore', state: 'Madhya Pradesh', pincode: '452001', lat: 22.7196, lng: 75.8577 },
  { name: 'Chandigarh', state: 'Chandigarh', pincode: '160017', lat: 30.7333, lng: 76.7794 }
];

export function resolveLocationFromInput(query: string): DistrictLocationRecord | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  // Check pincode exact match
  const byPincode = PRESET_DISTRICTS.find(d => d.pincode === q);
  if (byPincode) return byPincode;

  // Check district name match
  const byName = PRESET_DISTRICTS.find(d => d.name.toLowerCase() === q || d.name.toLowerCase().includes(q));
  if (byName) return byName;

  // Check coordinates dictionary
  if (DISTRICT_COORDINATES[q]) {
    const rec = DISTRICT_COORDINATES[q];
    return {
      name: q.charAt(0).toUpperCase() + q.slice(1),
      state: rec.state,
      pincode: rec.pincode || '000000',
      lat: rec.lat,
      lng: rec.lng
    };
  }

  return null;
}

// ============================================================================
// 4. HAVERSINE DISTANCE CALCULATOR
// ============================================================================

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

// ============================================================================
// 5. REQUIREMENT PRESETS
// ============================================================================

export interface RequirementPreset {
  id: string;
  label: string;
  shortDesc: string;
  preferredTypes: string[];
  targetedSchemes: string[];
  requiredServices: string[];
}

export const REQUIREMENT_PRESETS: RequirementPreset[] = [
  {
    id: 'loan_assistance',
    label: 'Loan & Credit Sanction Assistance',
    shortDesc: 'Bank appraisal, MUDRA/Stand-Up India loan processing, CGTMSE guarantee, and LDM grievance redressal.',
    preferredTypes: ['BANK', 'LEAD_BANK', 'LEAD_BANK_LDM'],
    targetedSchemes: ['MUDRA', 'STANDUP_INDIA', 'CGTMSE', 'PMEGP', 'JANSAMARTH'],
    requiredServices: ['Loan Sanction', 'Bank Loan Appraisal', 'CGTMSE Guarantee', 'Grievance Resolution']
  },
  {
    id: 'scheme_application',
    label: 'Government Scheme Application & DPR Support',
    shortDesc: 'Portal form filling, Detailed Project Report (DPR) drafting, subsidy vetting, and task force submission.',
    preferredTypes: ['DIC', 'CSC', 'KVIC', 'PMFME_DESK'],
    targetedSchemes: ['PMEGP', 'PM_VISHWAKARMA', 'PMFME', 'UDYAM'],
    requiredServices: ['DPR Preparation', 'Application Upload', 'PMEGP Task Force', 'Biometric e-KYC']
  },
  {
    id: 'msme_registration',
    label: 'MSME & Udyam Registration / ZED Handholding',
    shortDesc: 'Instant Udyam Aadhaar certificate generation, National SC-ST Hub support, and ZED green certification.',
    preferredTypes: ['MSME_DFO', 'DIC', 'CSC'],
    targetedSchemes: ['UDYAM', 'SC_ST_HUB', 'TREAD', 'STANDUP_INDIA'],
    requiredServices: ['Udyam Registration', 'ZED Certification', 'SC-ST Hub', 'Tender Support']
  },
  {
    id: 'artisan_support',
    label: 'Artisan & Traditional Craftsman (PM Vishwakarma)',
    shortDesc: 'Biometric Aadhaar e-KYC verification, toolkit grant support, artisan ID card, and JanSamarth upload.',
    preferredTypes: ['CSC', 'DIC'],
    targetedSchemes: ['PM_VISHWAKARMA', 'PMEGP', 'UDYAM'],
    requiredServices: ['Biometric e-KYC', 'Artisan Registration', 'Pehchan Card', 'Application Upload']
  },
  {
    id: 'food_processing',
    label: 'Food Processing & Agro-Business (PMFME)',
    shortDesc: 'PMFME 35% capital subsidy DPR, FSSAI licensing handholding, and ODOP branding support.',
    preferredTypes: ['PMFME_DESK', 'DIC', 'RSETI'],
    targetedSchemes: ['PMFME', 'MUDRA', 'PMEGP'],
    requiredServices: ['DPR Preparation', 'FSSAI Food Safety', 'Agro-Processing', 'ODOP']
  },
  {
    id: 'edp_training',
    label: 'EDP Training & Incubation (Mandatory PMEGP Certificate)',
    shortDesc: '10-day accredited Entrepreneurship Development Programme certificate, business plan modeling, and lodging.',
    preferredTypes: ['RSETI', 'INCUBATION_CENTRE'],
    targetedSchemes: ['PMEGP', 'MUDRA', 'PMFME'],
    requiredServices: ['EDP Training', 'Business Plan Handholding', 'Vocational Courses']
  }
];

// ============================================================================
// 6. SUITABILITY SCORING ENGINE (CONFIGURABLE WEIGHTS: 40% / 30% / 20% / 10%)
// ============================================================================

export interface SuitabilityEvaluationInput {
  userLat?: number;
  userLng?: number;
  userDistrict?: string;
  userState?: string;
  targetedSchemes?: string[]; // e.g. ['PMEGP', 'PM_VISHWAKARMA']
  requiredServices?: string[]; // e.g. ['DPR Preparation', 'Loan Sanction']
  filterCenterType?: string; // 'All' or specific type
  activeRequirementId?: string; // e.g. 'loan_assistance'
  weightsConfig?: SuitabilityWeightsConfig;
}

export function evaluateChannelSuitability(
  center: SupportCenter,
  input: SuitabilityEvaluationInput
): EvaluatedSupportCenter {
  const config = input.weightsConfig || DEFAULT_SUITABILITY_WEIGHTS;

  // Determine reference user location
  let userLat = input.userLat;
  let userLng = input.userLng;

  if (userLat === undefined || userLng === undefined) {
    const distKey = (input.userDistrict || 'Patna').toLowerCase().trim();
    const fallbackCoord = DISTRICT_COORDINATES[distKey] || DISTRICT_COORDINATES['patna'];
    userLat = fallbackCoord.lat;
    userLng = fallbackCoord.lng;
  }

  // 1. Calculate Real Haversine Distance
  const distanceKm = calculateDistanceKm(userLat, userLng, center.latitude, center.longitude);
  const drivingTimeEstimateMinutes = Math.max(5, Math.round((distanceKm / 28) * 60)); // Avg 28 km/h city speed

  // 2. Factor 1: Required Service Match (Weight: 40%)
  const reqServices = input.requiredServices && input.requiredServices.length > 0
    ? input.requiredServices
    : ['DPR Preparation', 'Application Upload', 'Loan Sanction'];

  const matchedServices: string[] = [];
  center.servicesAvailable.forEach(service => {
    const isMatch = reqServices.some(rs =>
      service.toLowerCase().includes(rs.toLowerCase()) || rs.toLowerCase().includes(service.toLowerCase())
    );
    if (isMatch) {
      matchedServices.push(service);
    }
  });

  // Calculate Service Match Percentage (0 to 100)
  let serviceMatchPercent = 0;
  if (reqServices.length > 0) {
    const matchRatio = matchedServices.length / reqServices.length;
    serviceMatchPercent = Math.min(100, Math.round(matchRatio * 100));
  } else {
    serviceMatchPercent = 80;
  }

  // Requirement preset bonus if center matches preferred type
  if (input.activeRequirementId) {
    const preset = REQUIREMENT_PRESETS.find(p => p.id === input.activeRequirementId);
    if (preset && preset.preferredTypes.some(t => t === center.type || center.type.includes(t))) {
      serviceMatchPercent = Math.min(100, serviceMatchPercent + 15);
    }
  }

  // 3. Factor 2: Scheme / Program Support (Weight: 30%)
  const userSchemes = input.targetedSchemes && input.targetedSchemes.length > 0
    ? input.targetedSchemes
    : ['PMEGP', 'MUDRA', 'PM_VISHWAKARMA'];

  const matchedSchemes = center.supportedSchemes.filter(s =>
    userSchemes.some(us => us.toUpperCase() === s.toUpperCase())
  );

  let schemeSupportPercent = 0;
  if (userSchemes.length > 0) {
    const ratio = matchedSchemes.length / Math.min(2, userSchemes.length);
    schemeSupportPercent = Math.min(100, Math.round(ratio * 90));
    if (center.isNodalAuthority) {
      schemeSupportPercent = Math.min(100, schemeSupportPercent + 10);
    }
  } else {
    schemeSupportPercent = 70;
  }

  // 4. Factor 3: Distance Decay (Weight: 20%)
  let distancePercent = 0;
  if (distanceKm <= 2.0) {
    distancePercent = 100;
  } else if (distanceKm <= 5.0) {
    distancePercent = 90;
  } else if (distanceKm <= 10.0) {
    distancePercent = 75;
  } else if (distanceKm <= 20.0) {
    distancePercent = 60;
  } else if (distanceKm <= 40.0) {
    distancePercent = 45;
  } else if (distanceKm <= 80.0) {
    distancePercent = 30;
  } else {
    distancePercent = Math.max(10, Math.round(100 - (distanceKm / 2)));
  }

  // 5. Factor 4: Application / Document Assistance Level (Weight: 10%)
  let documentAssistancePercent = 60;
  if (center.documentAssistanceLevel === 'Comprehensive Hands-on') {
    documentAssistancePercent = 100;
  } else if (center.documentAssistanceLevel === 'DPR & Appraisal') {
    documentAssistancePercent = 90;
  } else if (center.documentAssistanceLevel === 'EDP Certification') {
    documentAssistancePercent = 85;
  } else if (center.documentAssistanceLevel === 'Credit Sanction') {
    documentAssistancePercent = 80;
  } else if (center.documentAssistanceLevel === 'Biometric e-KYC') {
    documentAssistancePercent = 75;
  }

  // 6. Overall Composite Suitability Score (0 - 100%)
  const totalWeight = config.serviceMatchWeight + config.schemeSupportWeight + config.distanceWeight + config.documentAssistanceWeight;
  const weightedSum =
    (serviceMatchPercent * config.serviceMatchWeight) +
    (schemeSupportPercent * config.schemeSupportWeight) +
    (distancePercent * config.distanceWeight) +
    (documentAssistancePercent * config.documentAssistanceWeight);

  const overallScore = Math.min(100, Math.max(15, Math.round(weightedSum / totalWeight)));

  // Scores scaled to their weight limits for UI breakdown display
  const requiredServiceScore = Math.round((serviceMatchPercent * config.serviceMatchWeight) / 100);
  const schemeSupportScore = Math.round((schemeSupportPercent * config.schemeSupportWeight) / 100);
  const distanceScore = Math.round((distancePercent * config.distanceWeight) / 100);
  const documentAssistanceScore = Math.round((documentAssistancePercent * config.documentAssistanceWeight) / 100);
  const availabilityScore = 10;

  // 7. Structured Why Recommended Badges & Explanations
  const whyRecommendedBadges: string[] = [];
  if (matchedServices.length > 0) {
    whyRecommendedBadges.push(`Supports ${matchedServices[0].replace('Preparation', '').trim()}`);
  }
  if (matchedSchemes.length > 0) {
    whyRecommendedBadges.push(`Relevant to ${matchedSchemes.slice(0, 2).join(' & ')}`);
  }
  if (center.documentAssistanceLevel) {
    whyRecommendedBadges.push(`${center.documentAssistanceLevel} Guidance`);
  }
  if (distanceKm <= 5.0) {
    whyRecommendedBadges.push(`${distanceKm} km away`);
  }

  const whyRecommendedSummary = generateWhyRecommendedExplanation(center, matchedSchemes, matchedServices, distanceKm, overallScore);

  const suitability: SupportChannelSuitabilityScore = {
    overallScore,
    schemeSupportScore,
    requiredServiceScore,
    documentAssistanceScore,
    distanceScore,
    availabilityScore,
    matchedSchemes,
    matchedServices,
    whyRecommendedBadges: whyRecommendedBadges.slice(0, 3),
    whyRecommendedSummary,
    distanceKm,
    drivingTimeEstimateMinutes
  };

  return {
    ...center,
    distanceKm,
    phone: center.contactInformation.phone,
    email: center.contactInformation.email,
    officerInCharge: center.contactInformation.officerInCharge,
    servicesOffered: center.servicesAvailable,
    suitability
  };
}

function generateWhyRecommendedExplanation(
  center: SupportCenter,
  matchedSchemes: string[],
  matchedServices: string[],
  distanceKm: number,
  score: number
): string {
  const schemeText = matchedSchemes.length > 0 ? matchedSchemes.join(', ') : 'Central & State Government Schemes';
  
  if (center.type === 'DIC') {
    return `Premier district nodal authority (${score}% match). Provides authorized project validation, free DPR assistance, and direct forwarding to the District Task Force for ${schemeText}, located ${distanceKm} km away.`;
  }
  if (center.type === 'CSC') {
    return `Equipped with certified biometric Aadhaar readers for seamless PM Vishwakarma and JanSamarth portal uploads without broker charges (${score}% match), located ${distanceKm} km away.`;
  }
  if (center.type === 'LEAD_BANK' || center.type === 'BANK') {
    return `Specialized MSME credit processing hub (${score}% match). Houses the Lead District Manager desk to resolve loan appraisal issues and expedite CGTMSE loan disbursements, located ${distanceKm} km away.`;
  }
  if (center.type === 'MSME_DFO') {
    return `Technical facilitation and grant desk (${score}% match). Specialized in SC/ST Hub concessions, Stand-Up India handholding, and ZED green certification, located ${distanceKm} km away.`;
  }
  if (center.type === 'RSETI') {
    return `Mandatory 10-day accredited EDP training certification (${score}% match) required for PMEGP subsidy release with zero lodging or training charges, located ${distanceKm} km away.`;
  }
  return `Official authorized support channel (${score}% match) offering in-person handholding for ${schemeText}, located ${distanceKm} km away.`;
}

// ============================================================================
// 7. FIND & RANK SUPPORT CHANNELS (BALANCED SMART SUITABILITY)
// ============================================================================

export function findAndRankSupportChannels(
  input: SuitabilityEvaluationInput,
  centers: SupportCenter[] = COMPREHENSIVE_SUPPORT_CENTERS
): EvaluatedSupportCenter[] {
  let filtered = [...centers];

  if (input.filterCenterType && input.filterCenterType !== 'All') {
    filtered = filtered.filter(c => {
      if (input.filterCenterType === 'DIC') return c.type === 'DIC';
      if (input.filterCenterType === 'CSC') return c.type === 'CSC';
      if (input.filterCenterType === 'BANK') return c.type === 'BANK' || c.type === 'LEAD_BANK' || c.type === 'LEAD_BANK_LDM';
      if (input.filterCenterType === 'MSME_CENTRE') return c.type === 'MSME_DFO' || c.type === 'MSME_CENTRE';
      if (input.filterCenterType === 'RSETI') return c.type === 'RSETI' || c.type === 'INCUBATION_CENTRE';
      if (input.filterCenterType === 'SCHEME_OFFICE') return c.type === 'KVIC' || c.type === 'PMFME_DESK' || c.type === 'SCHEME_OFFICE';
      return c.type === input.filterCenterType;
    });
  }

  // Evaluate suitability for every center
  const evaluated = filtered.map(c => evaluateChannelSuitability(c, input));

  // Rank by Overall Suitability Score (Descending), then by Distance (Ascending)
  evaluated.sort((a, b) => {
    if (b.suitability.overallScore !== a.suitability.overallScore) {
      return b.suitability.overallScore - a.suitability.overallScore;
    }
    return a.suitability.distanceKm - b.suitability.distanceKm;
  });

  return evaluated;
}

