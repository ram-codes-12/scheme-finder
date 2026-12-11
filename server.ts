import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  VERIFIED_SCHEMES,
  MOCK_SUPPORT_CENTERS,
  VERIFIED_FRAUD_SCAMS,
  SAMPLE_PRESET_PROFILES,
  DEFAULT_GOVERNMENT_ANALYTICS,
  DEFAULT_ENTREPRENEUR_PROFILE
} from './src/data/schemesData';
import { evaluateSchemeEligibility, calculateApplicationReadinessScore } from './src/services/rulesEngine';
import { analyzeScamSubmission, VERIFIED_SOURCES_DATABASE } from './src/services/scamShieldService';
import {
  COMPREHENSIVE_SUPPORT_CENTERS,
  findAndRankSupportChannels,
  evaluateChannelSuitability,
  DISTRICT_COORDINATES
} from './src/services/supportChannelService';
import {
  generateDeterministicAIResponse,
  detectTopicCategory,
  classifyUserIntent,
  extractProfileUpdatesFromText,
  buildVerifiedGroundingContext
} from './src/services/aiAssistantService';
import {
  computeAggregatedAnalytics,
  generateDeterministicPolicyBriefing,
  exportAnalyticsToCSV
} from './src/services/adminAnalyticsService';
import {
  EntrepreneurProfile,
  Scheme,
  FraudScamItem,
  ScamShieldSubmission,
  SupportCenter,
  SuggestedChatAction,
  AnalyticsFilterParams,
  PolicyAIInsight,
  UserRole,
  BusinessSector
} from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// In-memory mock persistent store for reports and user data
let reportedScams: FraudScamItem[] = [...VERIFIED_FRAUD_SCAMS];
let storedProfile: EntrepreneurProfile = (SAMPLE_PRESET_PROFILES[0].profile as EntrepreneurProfile);

// Lazy initialized Gemini Client
let genAIClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// Resilient Gemini Invoker with Model Fallback & Exponential Backoff for High-Demand / 503 Spikes
async function callGeminiWithRetry(
  ai: GoogleGenAI,
  params: {
    model?: string;
    contents: any;
    config?: any;
  },
  maxRetries = 2
): Promise<any> {
  const modelsToTry = [
    params.model || 'gemini-3.7-flash',
    'gemini-flash-latest',
  ];

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const isTransient =
          errMsg.includes('503') ||
          errMsg.includes('high demand') ||
          errMsg.includes('429') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('overloaded');

        if (isTransient && attempt < maxRetries - 1) {
          // Exponential backoff
          await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
          continue;
        }
        if (isTransient) {
          // Break to try next model in fallback list
          break;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

// ==========================================
// 00. AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC) STORE & SUBSYSTEM
// ==========================================

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  passwordHash: string; // salt:hash (PBKDF2 SHA-512)
  role: UserRole;
  state: string;
  district: string;
  isVerifiedAdmin?: boolean;
  officerDesignation?: string;
  department?: string;
  employeeCode?: string;
  createdAt: string;
  lastLoginAt?: string;
  profile?: EntrepreneurProfile;
  savedApplications?: any[];
}

// Password cryptographic helpers (Never store plain-text passwords)
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHash] = storedHash.split(':');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const maskedName = name.length <= 2 
    ? name.charAt(0) + '*' 
    : name.charAt(0) + '*'.repeat(Math.min(Math.max(name.length - 2, 2), 5)) + name.charAt(name.length - 1);
  return `${maskedName}@${domain}`;
}

function maskMobile(mobile: string): string {
  const clean = mobile.replace(/\D/g, '');
  if (clean.length < 10) return mobile;
  return clean.slice(0, 2) + '******' + clean.slice(-2);
}

// In-Memory User and Session Repositories
const userDatabase = new Map<string, StoredUser>();
const activeSessions = new Map<string, { userId: string; expiresAt: number }>();
const passwordResetTokens = new Map<string, { code: string; expiresAt: number }>();

// Authorized Government Passcodes and Verification Domains
const VALID_GOV_DOMAINS = ['.gov.in', '.nic.in', 'udyamsetu.gov.in', 'msme.gov.in'];
const VALID_ADMIN_PASSCODES = ['GOV-ADMIN-2026', 'GOV-MSME-2025', 'NIC-OFFICER-2026'];

// Pre-seed official Government Administrator accounts
const seedAdmin1: StoredUser = {
  id: 'USR-ADMIN-001',
  fullName: 'Shri Rajesh Verma (IAS)',
  email: 'admin@udyamsetu.gov.in',
  mobile: '9811002233',
  passwordHash: hashPassword('Admin@2026'),
  role: 'government_admin',
  state: 'All States (National)',
  district: 'New Delhi / Central',
  isVerifiedAdmin: true,
  officerDesignation: 'Joint Secretary / State DIC Commissioner',
  department: 'Ministry of Micro, Small and Medium Enterprises',
  employeeCode: 'MSME-IAS-8821',
  createdAt: '2025-01-15T09:00:00.000Z',
  lastLoginAt: new Date().toISOString()
};
userDatabase.set(seedAdmin1.id, seedAdmin1);
userDatabase.set(seedAdmin1.email.toLowerCase(), seedAdmin1);

const seedAdmin2: StoredUser = {
  id: 'USR-ADMIN-002',
  fullName: 'Dr. Ananya Roy',
  email: 'officer@msme.gov.in',
  mobile: '9822004455',
  passwordHash: hashPassword('Officer@2026'),
  role: 'government_admin',
  state: 'Maharashtra',
  district: 'Pune',
  isVerifiedAdmin: true,
  officerDesignation: 'District Industries Centre (DIC) General Manager',
  department: 'State Directorate of Industries',
  employeeCode: 'DIC-PUN-3490',
  createdAt: '2025-02-10T10:30:00.000Z',
  lastLoginAt: new Date().toISOString()
};
userDatabase.set(seedAdmin2.id, seedAdmin2);
userDatabase.set(seedAdmin2.email.toLowerCase(), seedAdmin2);

// Pre-seed realistic registered entrepreneurs with linked profiles and active application progress
const seedEntrepreneur1: StoredUser = {
  id: 'USR-ENT-001',
  fullName: 'Sunita Devi',
  email: 'sunita.weaver@example.com',
  mobile: '9876543210',
  passwordHash: hashPassword('Udyam@2026'),
  role: 'entrepreneur',
  state: 'Bihar',
  district: 'Patna',
  createdAt: '2025-02-01T08:00:00.000Z',
  lastLoginAt: new Date().toISOString(),
  profile: {
    ...(SAMPLE_PRESET_PROFILES[0].profile as EntrepreneurProfile),
    fullName: 'Sunita Devi',
    email: 'sunita.weaver@example.com',
    phone: '9876543210',
    businessName: 'Ma Sharda Handloom & Silk Weaving',
    sector: 'Artisan & Handicrafts',
    socialCategory: 'OBC',
    estimatedProjectCost: 350000,
    annualTurnover: 180000,
    state: 'Bihar',
    district: 'Patna'
  },
  savedApplications: [
    {
      id: 'APP-PMEGP-2026-8921',
      schemeCode: 'PMEGP',
      schemeName: 'Prime Minister Employment Generation Programme',
      businessName: 'Ma Sharda Handloom & Silk Weaving',
      projectCost: 350000,
      requestedSubsidy: 122500,
      stage: 'applied_jansamarth',
      status: 'Application Submitted • Under Scrutiny at Patna DIC',
      readinessScore: 88,
      completedSteps: 5,
      totalSteps: 7,
      lastSavedDate: '2026-08-25',
      notes: 'Submitted via JanSamarth portal. Awaiting DIC field verification.'
    }
  ]
};
userDatabase.set(seedEntrepreneur1.id, seedEntrepreneur1);
userDatabase.set(seedEntrepreneur1.email.toLowerCase(), seedEntrepreneur1);

const seedEntrepreneur2: StoredUser = {
  id: 'USR-ENT-002',
  fullName: 'Ramesh Patel',
  email: 'ramesh.patel@example.com',
  mobile: '9825012345',
  passwordHash: hashPassword('Udyam@2026'),
  role: 'entrepreneur',
  state: 'Gujarat',
  district: 'Ahmedabad',
  createdAt: '2025-02-14T11:20:00.000Z',
  lastLoginAt: new Date().toISOString(),
  profile: {
    ...DEFAULT_ENTREPRENEUR_PROFILE,
    id: 'ENT-PROF-002',
    fullName: 'Ramesh Patel',
    age: 38,
    gender: 'male',
    email: 'ramesh.patel@example.com',
    phone: '9825012345',
    businessName: 'Patel Agro Cold Chain & Spices',
    sector: 'Agro & Food Processing',
    socialCategory: 'General',
    estimatedProjectCost: 1500000,
    annualTurnover: 650000,
    state: 'Gujarat',
    district: 'Ahmedabad'
  },
  savedApplications: [
    {
      id: 'APP-MUDRA-2026-4412',
      schemeCode: 'MUDRA_LOAN',
      schemeName: 'Pradhan Mantri MUDRA Yojana (Tarun Loan)',
      businessName: 'Patel Agro Cold Chain & Spices',
      projectCost: 1500000,
      requestedSubsidy: 0,
      stage: 'dpr_ready',
      status: 'DPR & Quotations Ready • Pending Bank Branch Review',
      readinessScore: 78,
      completedSteps: 4,
      totalSteps: 7,
      lastSavedDate: '2026-08-28',
      notes: 'Detailed Project Report uploaded; Bank of Baroda branch selected.'
    }
  ]
};
userDatabase.set(seedEntrepreneur2.id, seedEntrepreneur2);
userDatabase.set(seedEntrepreneur2.email.toLowerCase(), seedEntrepreneur2);

const seedEntrepreneur3: StoredUser = {
  id: 'USR-ENT-003',
  fullName: 'Priya Sharma',
  email: 'priya.sharma@example.com',
  mobile: '9890123456',
  passwordHash: hashPassword('Udyam@2026'),
  role: 'entrepreneur',
  state: 'Maharashtra',
  district: 'Pune',
  createdAt: '2025-01-20T14:40:00.000Z',
  lastLoginAt: new Date().toISOString(),
  profile: {
    ...DEFAULT_ENTREPRENEUR_PROFILE,
    id: 'ENT-PROF-003',
    fullName: 'Priya Sharma',
    age: 28,
    email: 'priya.sharma@example.com',
    phone: '9890123456',
    businessName: 'EcoPack Green Bioplastics',
    sector: 'Manufacturing',
    socialCategory: 'Women',
    gender: 'female',
    estimatedProjectCost: 2500000,
    annualTurnover: 1200000,
    state: 'Maharashtra',
    district: 'Pune'
  },
  savedApplications: [
    {
      id: 'APP-STANDUP-2026-1189',
      schemeCode: 'STANDUP_INDIA',
      schemeName: 'Stand-Up India Scheme for Women Entrepreneurs',
      businessName: 'EcoPack Green Bioplastics',
      projectCost: 2500000,
      requestedSubsidy: 375000,
      stage: 'bank_sanctioned',
      status: 'In-Principle Sanction Letter Issued by SBI Pune Industrial Branch',
      readinessScore: 94,
      completedSteps: 6,
      totalSteps: 7,
      lastSavedDate: '2026-08-29',
      notes: 'Bank sanction received. Final CGTMSE guarantee fee processing.'
    }
  ]
};
userDatabase.set(seedEntrepreneur3.id, seedEntrepreneur3);
userDatabase.set(seedEntrepreneur3.email.toLowerCase(), seedEntrepreneur3);

const seedEntrepreneur4: StoredUser = {
  id: 'USR-ENT-004',
  fullName: 'Mohammad Arif',
  email: 'mohammad.arif@example.com',
  mobile: '9839012345',
  passwordHash: hashPassword('Udyam@2026'),
  role: 'entrepreneur',
  state: 'Uttar Pradesh',
  district: 'Varanasi',
  createdAt: '2025-02-18T16:15:00.000Z',
  lastLoginAt: new Date().toISOString(),
  profile: {
    ...DEFAULT_ENTREPRENEUR_PROFILE,
    id: 'ENT-PROF-004',
    fullName: 'Mohammad Arif',
    age: 42,
    gender: 'male',
    email: 'mohammad.arif@example.com',
    phone: '9839012345',
    businessName: 'Banaras Heritage Zari & Silks',
    sector: 'Artisan & Handicrafts',
    socialCategory: 'Minority',
    estimatedProjectCost: 600000,
    annualTurnover: 280000,
    state: 'Uttar Pradesh',
    district: 'Varanasi'
  },
  savedApplications: [
    {
      id: 'APP-VISHWAKARMA-2026-5501',
      schemeCode: 'PM_VISHWAKARMA',
      schemeName: 'PM Vishwakarma Artisan Financial Support',
      businessName: 'Banaras Heritage Zari & Silks',
      projectCost: 600000,
      requestedSubsidy: 150000,
      stage: 'profile_complete',
      status: 'Panchayat / ULB Level Biometric Verification In Progress',
      readinessScore: 71,
      completedSteps: 3,
      totalSteps: 7,
      lastSavedDate: '2026-08-20',
      notes: 'Basic 5-day skill training scheduled at Varanasi Skill Center.'
    }
  ]
};
userDatabase.set(seedEntrepreneur4.id, seedEntrepreneur4);
userDatabase.set(seedEntrepreneur4.email.toLowerCase(), seedEntrepreneur4);

const seedEntrepreneur5: StoredUser = {
  id: 'USR-ENT-005',
  fullName: 'Vijay Kumar',
  email: 'vijay.kumar@example.com',
  mobile: '9431012345',
  passwordHash: hashPassword('Udyam@2026'),
  role: 'entrepreneur',
  state: 'Jharkhand',
  district: 'Ranchi',
  createdAt: '2025-02-22T13:00:00.000Z',
  lastLoginAt: new Date().toISOString(),
  profile: {
    ...DEFAULT_ENTREPRENEUR_PROFILE,
    id: 'ENT-PROF-005',
    fullName: 'Vijay Kumar',
    age: 31,
    gender: 'male',
    email: 'vijay.kumar@example.com',
    phone: '9431012345',
    businessName: 'Chotanagpur Rural Solar Micro-Grid Services',
    sector: 'Renewable Energy & Green',
    socialCategory: 'SC',
    estimatedProjectCost: 850000,
    annualTurnover: 220000,
    state: 'Jharkhand',
    district: 'Ranchi'
  },
  savedApplications: [
    {
      id: 'APP-PMEGP-2026-9932',
      schemeCode: 'PMEGP',
      schemeName: 'Prime Minister Employment Generation Programme',
      businessName: 'Chotanagpur Rural Solar Micro-Grid Services',
      projectCost: 850000,
      requestedSubsidy: 297500,
      stage: 'draft',
      status: 'Documentation & EDP Training Certificate In Progress',
      readinessScore: 54,
      completedSteps: 2,
      totalSteps: 7,
      lastSavedDate: '2026-08-27',
      notes: 'Draft created; completing Udyam Registration & Bank Quotations.'
    }
  ]
};
userDatabase.set(seedEntrepreneur5.id, seedEntrepreneur5);
userDatabase.set(seedEntrepreneur5.email.toLowerCase(), seedEntrepreneur5);

// Persistent File-Backed User Storage
const USERS_STORAGE_FILE = path.join(process.cwd(), '.users_store.json');

function persistUsersToDisk() {
  try {
    const usersList: StoredUser[] = [];
    const seenIds = new Set<string>();
    for (const user of userDatabase.values()) {
      if (!seenIds.has(user.id)) {
        seenIds.add(user.id);
        usersList.push(user);
      }
    }
    const sessionsList: Array<[string, { userId: string; expiresAt: number }]> = Array.from(activeSessions.entries());
    fs.writeFileSync(USERS_STORAGE_FILE, JSON.stringify({ users: usersList, sessions: sessionsList }, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Storage] Could not persist users to file:', err);
  }
}

function loadUsersFromDisk() {
  try {
    if (fs.existsSync(USERS_STORAGE_FILE)) {
      const raw = fs.readFileSync(USERS_STORAGE_FILE, 'utf8');
      const data = JSON.parse(raw);
      if (Array.isArray(data.users)) {
        for (const user of data.users) {
          userDatabase.set(user.id, user);
          userDatabase.set(user.email.toLowerCase(), user);
          if (user.mobile) {
            userDatabase.set(user.mobile, user);
          }
        }
      }
      if (Array.isArray(data.sessions)) {
        for (const [token, sess] of data.sessions) {
          if (sess && sess.expiresAt > Date.now()) {
            activeSessions.set(token, sess);
          }
        }
      }
    }
  } catch (err) {
    console.warn('[Storage] Could not load users from file:', err);
  }
}

// Hydrate stored users from disk
loadUsersFromDisk();

// ==========================================
// RBAC & SESSION AUTHENTICATION MIDDLEWARES
// ==========================================

function getAuthUser(req: Request): StoredUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  if (!token) return null;

  const session = activeSessions.get(token);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return null;
  }

  return userDatabase.get(session.userId) || null;
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Valid authentication token is required.'
    });
    return;
  }
  (req as any).user = user;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Government Officer credentials required.'
    });
    return;
  }
  if (user.role !== 'government_admin') {
    res.status(403).json({
      success: false,
      message: 'Forbidden: Access denied. Administrative and policy privileges are restricted to verified Government Officers.'
    });
    return;
  }
  (req as any).user = user;
  next();
}

// ==========================================
// AUTHENTICATION API ENDPOINTS
// ==========================================

// 1. REGISTER USER
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      state,
      district,
      userType,
      adminPasscode,
      officerDesignation,
      department
    } = req.body;

    // Field Validations
    if (!fullName || !email || !mobile || !password) {
      res.status(400).json({ success: false, message: 'Full Name, Email, Mobile number, and Password are required.' });
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
      return;
    }

    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters in length.' });
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      res.status(400).json({ success: false, message: 'Passwords do not match. Please verify and retry.' });
      return;
    }

    // Check duplicate account
    if (userDatabase.has(trimmedEmail)) {
      res.status(409).json({ success: false, message: 'An account with this email address already exists. Please Sign In.' });
      return;
    }

    // MANDATORY SECURITY RULE: Prevent arbitrary privilege escalation to Admin
    const targetRole: UserRole = (userType === 'government_admin' || userType === 'admin') 
      ? 'government_admin' 
      : 'entrepreneur';

    let isVerifiedAdmin = false;
    if (targetRole === 'government_admin') {
      const isGovDomain = VALID_GOV_DOMAINS.some(d => trimmedEmail.endsWith(d));
      const hasValidPasscode = adminPasscode && VALID_ADMIN_PASSCODES.includes(adminPasscode.trim().toUpperCase());

      if (!hasValidPasscode && !isGovDomain) {
        res.status(403).json({
          success: false,
          message: 'Security Verification Failed: Government Officer / Admin registration requires an official government email domain (@gov.in, @nic.in) or an authorized Ministry of MSME Security Passcode (e.g. GOV-ADMIN-2026).'
        });
        return;
      }
      isVerifiedAdmin = true;
    }

    const newUserId = `USR-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
    const initialProfile: EntrepreneurProfile = {
      ...storedProfile,
      fullName: fullName.trim(),
      email: trimmedEmail,
      phone: cleanMobile,
      state: state || 'Maharashtra',
      district: district || 'Pune',
      updated_at: new Date().toISOString()
    };

    const newUser: StoredUser = {
      id: newUserId,
      fullName: fullName.trim(),
      email: trimmedEmail,
      mobile: cleanMobile,
      passwordHash: hashPassword(password),
      role: targetRole,
      state: state || 'Maharashtra',
      district: district || 'Pune',
      isVerifiedAdmin,
      officerDesignation: targetRole === 'government_admin' ? (officerDesignation || 'District Industries Centre Officer') : undefined,
      department: targetRole === 'government_admin' ? (department || 'Directorate of MSME') : undefined,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      profile: targetRole === 'entrepreneur' ? initialProfile : undefined,
      savedApplications: []
    };

    userDatabase.set(newUser.id, newUser);
    userDatabase.set(newUser.email.toLowerCase(), newUser);
    if (newUser.mobile) {
      userDatabase.set(newUser.mobile, newUser);
    }

    // Issue cryptographic bearer token (valid for 7 days)
    const token = crypto.randomBytes(32).toString('hex');
    activeSessions.set(token, {
      userId: newUser.id,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    });

    persistUsersToDisk();

    res.status(201).json({
      success: true,
      message: targetRole === 'government_admin' 
        ? 'Government Officer account created and verified successfully.' 
        : 'Entrepreneur account created successfully.',
      token,
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        mobile: newUser.mobile,
        role: newUser.role,
        state: newUser.state,
        district: newUser.district,
        isVerifiedAdmin: newUser.isVerifiedAdmin,
        officerDesignation: newUser.officerDesignation,
        department: newUser.department,
        createdAt: newUser.createdAt
      },
      profile: newUser.profile
    });
  } catch (err: any) {
    console.error('[Auth Error] Registration failure:', err);
    res.status(500).json({ success: false, message: 'Internal server error during account creation.' });
  }
});

// 2. LOGIN USER
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { email, mobile, password } = req.body;
    const identifier = (email || mobile || '').toString().trim().toLowerCase();

    if (!identifier || !password) {
      res.status(400).json({ success: false, message: 'Please provide email/mobile and password.' });
      return;
    }

    // Look up user by email or mobile
    let foundUser: StoredUser | undefined = userDatabase.get(identifier);
    if (!foundUser) {
      for (const u of userDatabase.values()) {
        if (u.email.toLowerCase() === identifier || u.mobile === identifier.replace(/\D/g, '')) {
          foundUser = u;
          break;
        }
      }
    }

    if (!foundUser) {
      res.status(401).json({ success: false, message: 'Invalid credentials. No account found with this email or mobile.' });
      return;
    }

    const isValid = verifyPassword(password, foundUser.passwordHash);
    if (!isValid) {
      res.status(401).json({ success: false, message: 'Incorrect password. Please verify and try again.' });
      return;
    }

    // Update last login timestamp
    foundUser.lastLoginAt = new Date().toISOString();

    // If entrepreneur, sync active memory profile
    if (foundUser.role === 'entrepreneur' && foundUser.profile) {
      storedProfile = { ...foundUser.profile, updated_at: new Date().toISOString() };
    }

    // Issue cryptographic bearer token
    const token = crypto.randomBytes(32).toString('hex');
    activeSessions.set(token, {
      userId: foundUser.id,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    });

    persistUsersToDisk();

    res.json({
      success: true,
      message: 'Login successful. Welcome back to UdyamSetu.',
      token,
      user: {
        id: foundUser.id,
        fullName: foundUser.fullName,
        email: foundUser.email,
        mobile: foundUser.mobile,
        role: foundUser.role,
        state: foundUser.state,
        district: foundUser.district,
        isVerifiedAdmin: foundUser.isVerifiedAdmin,
        officerDesignation: foundUser.officerDesignation,
        department: foundUser.department,
        employeeCode: foundUser.employeeCode,
        createdAt: foundUser.createdAt,
        lastLoginAt: foundUser.lastLoginAt
      },
      profile: foundUser.profile || storedProfile,
      savedApplications: foundUser.savedApplications || []
    });
  } catch (err: any) {
    console.error('[Auth Error] Login failure:', err);
    res.status(500).json({ success: false, message: 'Internal server error during authentication.' });
  }
});

// 3. GET CURRENT USER PROFILE & SESSION
app.get('/api/auth/me', (req: Request, res: Response) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ success: false, message: 'Session expired or not authenticated.' });
    return;
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      state: user.state,
      district: user.district,
      isVerifiedAdmin: user.isVerifiedAdmin,
      officerDesignation: user.officerDesignation,
      department: user.department,
      employeeCode: user.employeeCode,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt
    },
    profile: user.profile || storedProfile,
    savedApplications: user.savedApplications || []
  });
});

// 4. FORGOT PASSWORD (OTP GENERATION & SIMULATION)
app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
  try {
    const { email, mobile } = req.body;
    const identifier = (email || mobile || '').toString().trim().toLowerCase();

    if (!identifier) {
      res.status(400).json({ success: false, message: 'Please provide registered email or mobile number.' });
      return;
    }

    let foundUser: StoredUser | undefined;
    for (const u of userDatabase.values()) {
      if (u.email.toLowerCase() === identifier || u.mobile === identifier.replace(/\D/g, '')) {
        foundUser = u;
        break;
      }
    }

    if (!foundUser) {
      res.status(404).json({ success: false, message: 'No registered user found with these details.' });
      return;
    }

    // Generate 6-digit OTP
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    passwordResetTokens.set(foundUser.email.toLowerCase(), {
      code: resetCode,
      expiresAt: Date.now() + 15 * 60 * 1000 // 15 mins
    });

    res.json({
      success: true,
      message: `Password reset verification code dispatched to ${maskEmail(foundUser.email)}.`,
      maskedEmail: maskEmail(foundUser.email),
      maskedMobile: maskMobile(foundUser.mobile),
      demoResetCode: resetCode // Provided for frictionless evaluation & testing
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to process password reset request.' });
  }
});

// 5. RESET PASSWORD
app.post('/api/auth/reset-password', (req: Request, res: Response) => {
  try {
    const { email, code, newPassword } = req.body;
    const trimmedEmail = (email || '').trim().toLowerCase();

    if (!trimmedEmail || !code || !newPassword) {
      res.status(400).json({ success: false, message: 'Email, verification code, and new password are required.' });
      return;
    }

    const resetEntry = passwordResetTokens.get(trimmedEmail);
    if (!resetEntry || resetEntry.code !== code.trim() || Date.now() > resetEntry.expiresAt) {
      res.status(400).json({ success: false, message: 'Invalid or expired verification code. Please request a new code.' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'New password must be at least 6 characters in length.' });
      return;
    }

    let targetUser: StoredUser | undefined = userDatabase.get(trimmedEmail);
    if (!targetUser) {
      for (const u of userDatabase.values()) {
        if (u.email.toLowerCase() === trimmedEmail) {
          targetUser = u;
          break;
        }
      }
    }

    if (!targetUser) {
      res.status(404).json({ success: false, message: 'User account not found.' });
      return;
    }

    // Update password
    targetUser.passwordHash = hashPassword(newPassword);
    passwordResetTokens.delete(trimmedEmail);

    res.json({
      success: true,
      message: 'Password has been updated successfully. Please Sign In with your new credentials.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
});

// 6. LOGOUT
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    activeSessions.delete(token);
    persistUsersToDisk();
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

// 7. GET REGISTERED ENTREPRENEURS (ADMIN PROTECTED)
app.get('/api/auth/users', requireAdmin, (req: Request, res: Response) => {
  try {
    const { state, district, search, stage } = req.query;

    const seenIds = new Set<string>();
    let list = Array.from(userDatabase.values())
      .filter(u => {
        if (u.role !== 'entrepreneur' || seenIds.has(u.id)) return false;
        seenIds.add(u.id);
        return true;
      })
      .map(u => {
        const readiness = u.profile?.documents 
          ? calculateApplicationReadinessScore(u.profile).overallScore 
          : 74;
        
        return {
          id: u.id,
          fullName: u.fullName,
          maskedEmail: maskEmail(u.email),
          maskedMobile: maskMobile(u.mobile),
          state: u.state,
          district: u.district,
          category: u.profile?.socialCategory || 'General',
          sector: u.profile?.sector || 'Manufacturing',
          businessName: u.profile?.businessName || `${u.fullName} Enterprises`,
          projectCost: Number(u.profile?.estimatedProjectCost) || 500000,
          readinessScore: readiness,
          eligibleSchemesCount: 4,
          applicationStage: u.savedApplications?.[0]?.stage || 'dpr_ready',
          applicationStatus: u.savedApplications?.[0]?.status || 'DPR Documentation Ready',
          registrationDate: u.createdAt,
          lastActive: u.lastLoginAt || u.createdAt
        };
      });

    if (state && typeof state === 'string' && state !== 'All States' && state !== 'All States (National)') {
      list = list.filter(u => u.state === state);
    }

    if (district && typeof district === 'string' && district !== 'All Districts') {
      list = list.filter(u => u.district === district);
    }

    if (stage && typeof stage === 'string' && stage !== 'all') {
      list = list.filter(u => u.applicationStage === stage);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(u => 
        u.fullName.toLowerCase().includes(q) ||
        u.businessName.toLowerCase().includes(q) ||
        u.district.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q) ||
        u.sector.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: list.length,
      users: list
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to retrieve registered entrepreneurs list.' });
  }
});

// 8. SAVED APPLICATION PROGRESS & TRACKING (ENTREPRENEUR)
app.get('/api/auth/applications', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as StoredUser;
  res.json({
    success: true,
    applications: user.savedApplications || []
  });
});

app.post('/api/auth/applications', requireAuth, (req: Request, res: Response) => {
  try {
    const user = (req as any).user as StoredUser;
    const body = req.body;

    if (!user.savedApplications) {
      user.savedApplications = [];
    }

    const newApp = {
      id: body.id || `APP-${Date.now().toString(36).toUpperCase()}`,
      schemeCode: body.schemeCode || 'PMEGP',
      schemeName: body.schemeName || 'Prime Minister Employment Generation Programme',
      businessName: body.businessName || user.profile?.businessName || `${user.fullName} Enterprise`,
      projectCost: Number(body.projectCost) || Number(user.profile?.estimatedProjectCost) || 500000,
      requestedSubsidy: Number(body.requestedSubsidy) || 125000,
      stage: body.stage || 'draft',
      status: body.status || 'Application Draft Saved',
      readinessScore: Number(body.readinessScore) || 75,
      completedSteps: Number(body.completedSteps) || 3,
      totalSteps: Number(body.totalSteps) || 7,
      lastSavedDate: new Date().toISOString().split('T')[0],
      notes: body.notes || 'Documents and financial details recorded.'
    };

    const existingIndex = user.savedApplications.findIndex(a => a.id === newApp.id || a.schemeCode === newApp.schemeCode);
    if (existingIndex >= 0) {
      user.savedApplications[existingIndex] = { ...user.savedApplications[existingIndex], ...newApp };
    } else {
      user.savedApplications.push(newApp);
    }

    persistUsersToDisk();

    res.json({
      success: true,
      message: 'Application progress saved successfully.',
      applications: user.savedApplications
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to save application progress.' });
  }
});

// 9. UPDATE USER PROFILE WITH PERSISTENCE
app.put('/api/auth/profile', requireAuth, (req: Request, res: Response) => {
  try {
    const user = (req as any).user as StoredUser;
    const { profile: updatedProfile, fullName, mobile, state, district } = req.body;

    if (fullName) user.fullName = fullName.trim();
    if (mobile) user.mobile = mobile.trim();
    if (state) user.state = state.trim();
    if (district) user.district = district.trim();

    if (updatedProfile && typeof updatedProfile === 'object') {
      user.profile = {
        ...(user.profile || storedProfile),
        ...updatedProfile,
        fullName: user.fullName,
        email: user.email,
        phone: user.mobile,
        state: user.state,
        district: user.district,
        updated_at: new Date().toISOString()
      };
      storedProfile = { ...user.profile };
    }

    persistUsersToDisk();

    res.json({
      success: true,
      message: 'User profile updated and saved to account successfully.',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        state: user.state,
        district: user.district
      },
      profile: user.profile
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to update user profile.' });
  }
});

// ==========================================
// 0. ENTREPRENEUR PROFILE DATABASE API (HYBRID BACKWARD-COMPATIBLE)
// ==========================================
app.get('/api/profile', (req: Request, res: Response) => {
  const user = getAuthUser(req);
  if (user && user.profile) {
    res.json({ success: true, profile: user.profile });
    return;
  }
  res.json({
    success: true,
    profile: storedProfile
  });
});

app.post('/api/profile', (req: Request, res: Response) => {
  try {
    const rawData = req.body;
    const updated = (rawData && rawData.profile) ? rawData.profile : rawData;
    if (!updated || typeof updated !== 'object') {
      res.status(400).json({ success: false, message: 'Valid profile data is required' });
      return;
    }

    const user = getAuthUser(req);
    storedProfile = {
      ...storedProfile,
      ...updated,
      fullName: updated.fullName || storedProfile.fullName || 'Applicant Entrepreneur',
      updated_at: new Date().toISOString()
    };

    if (user) {
      user.profile = { ...storedProfile };
      if (updated.fullName) user.fullName = updated.fullName;
    }

    console.log(`[Database] Entrepreneur profile updated successfully. Name: "${storedProfile.fullName}", Sector: "${storedProfile.sector}", Project Cost: ₹${storedProfile.estimatedProjectCost}`);
    res.json({
      success: true,
      message: 'Entrepreneur profile saved successfully in database',
      profile: storedProfile
    });
  } catch (err: any) {
    console.error('[Database Error] Failed to save profile to database:', err);
    res.status(500).json({ success: false, message: err.message || 'Internal database save error' });
  }
});

app.post('/api/profile/reset', (req: Request, res: Response) => {
  try {
    const presetIndex = Number(req.body.presetIndex) || 0;
    const selected = SAMPLE_PRESET_PROFILES[presetIndex]?.profile || SAMPLE_PRESET_PROFILES[0].profile;
    storedProfile = { ...(selected as EntrepreneurProfile), updated_at: new Date().toISOString() };
    res.json({
      success: true,
      message: 'Profile reset to preset persona',
      profile: storedProfile
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/profile/presets', (req: Request, res: Response) => {
  res.json({
    success: true,
    presets: SAMPLE_PRESET_PROFILES
  });
});

// ==========================================
// 1. SCHEMES & DATABASE API
// ==========================================
app.get('/api/schemes', (req: Request, res: Response) => {
  const { category, sector, collateralFree, search } = req.query;
  let results = [...VERIFIED_SCHEMES];

  if (category && typeof category === 'string' && category !== 'All') {
    results = results.filter(s => s.category === category);
  }

  if (sector && typeof sector === 'string' && sector !== 'All') {
    results = results.filter(s => !s.rules.allowedSectors || s.rules.allowedSectors.includes(sector as any));
  }

  if (collateralFree === 'true') {
    results = results.filter(s => s.collateralFree);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    results = results.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.ministry.toLowerCase().includes(q) ||
      s.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, count: results.length, schemes: results });
});

app.get('/api/schemes/:id', (req: Request, res: Response) => {
  const scheme = VERIFIED_SCHEMES.find(s => s.id === req.params.id || s.code === req.params.id);
  if (!scheme) {
    res.status(404).json({ success: false, message: 'Scheme not found' });
    return;
  }
  res.json({ success: true, scheme });
});

// ==========================================
// 2. RULE-BASED ELIGIBILITY ENGINE API
// ==========================================
app.post('/api/eligibility/check', (req: Request, res: Response) => {
  try {
    const profile: EntrepreneurProfile = req.body.profile || storedProfile;
    const results = VERIFIED_SCHEMES.map(scheme => evaluateSchemeEligibility(scheme, profile));
    
    // Sort: fully eligible first, then higher match score
    results.sort((a, b) => {
      if (a.isEligible && !b.isEligible) return -1;
      if (!a.isEligible && b.isEligible) return 1;
      return b.matchScore - a.matchScore;
    });

    const eligibleCount = results.filter(r => r.isEligible).length;
    res.json({
      success: true,
      eligibleCount,
      totalEvaluated: results.length,
      evaluations: results
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. GAP ANALYZER API
app.post('/api/eligibility/gap-analysis', (req: Request, res: Response) => {
  try {
    const profile: EntrepreneurProfile = req.body.profile || storedProfile;
    const schemeId = req.body.schemeId;
    const scheme = VERIFIED_SCHEMES.find(s => s.id === schemeId || s.code === schemeId);

    if (!scheme) {
      res.status(404).json({ success: false, message: 'Scheme not found' });
      return;
    }

    const evaluation = evaluateSchemeEligibility(scheme, profile);
    res.json({
      success: true,
      scheme,
      evaluation,
      isEligible: evaluation.isEligible,
      gapCount: evaluation.failedCriteria.length,
      gaps: evaluation.failedCriteria
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. FINANCIAL PLANNER API
app.post('/api/financial/plan', (req: Request, res: Response) => {
  try {
    const { projectCost, ownContribution, schemeCode, isSpecialCategory, isRuralArea, loanTenureYears, interestRateOverride } = req.body;
    const scheme = VERIFIED_SCHEMES.find(s => s.code === schemeCode) || VERIFIED_SCHEMES[0];
    
    const cost = Number(projectCost) || 500000;
    const own = Number(ownContribution) || Math.round(cost * 0.05);

    let subsidyPercent = 0;
    if (isSpecialCategory) {
      subsidyPercent = isRuralArea ? scheme.subsidyRate.specialRural : scheme.subsidyRate.specialUrban;
    } else {
      subsidyPercent = isRuralArea ? scheme.subsidyRate.generalRural : scheme.subsidyRate.generalUrban;
    }

    const estimatedSubsidy = Math.round(cost * (subsidyPercent / 100));
    const termLoanAmount = Math.max(0, cost - own);

    // Interest rate with subvention
    const baseInterestRate = (interestRateOverride ? Number(interestRateOverride) : 9.5) - scheme.interestSubventionPercent;
    const effectiveRate = Math.max(4.0, baseInterestRate);
    const monthlyRate = (effectiveRate / 100) / 12;
    const tenureMonths = (Number(loanTenureYears) || scheme.repaymentPeriodYears) * 12;

    const monthlyEmi = termLoanAmount > 0 && tenureMonths > 0
      ? Math.round((termLoanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) / (Math.pow(1 + monthlyRate, tenureMonths) - 1))
      : 0;

    const totalInterestPayable = Math.max(0, (monthlyEmi * tenureMonths) - termLoanAmount);

    res.json({
      success: true,
      breakdown: {
        projectCost: cost,
        promoterMargin: own,
        promoterMarginPercent: Math.round((own / cost) * 100),
        subsidyAmount: estimatedSubsidy,
        subsidyPercent,
        termLoanAmount,
        monthlyEmi,
        effectiveInterestRate: effectiveRate,
        interestSubventionPercent: scheme.interestSubventionPercent,
        totalInterestPayable,
        totalPayable: termLoanAmount + totalInterestPayable,
        moratoriumMonths: scheme.moratoriumMonths,
        tenureMonths,
        collateralFree: scheme.collateralFree
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. COMBINATION OPTIMIZER API
app.post('/api/schemes/optimize-combination', (req: Request, res: Response) => {
  try {
    const { selectedSchemeCodes, profile } = req.body;
    const selected = (selectedSchemeCodes as string[]) || ['PMEGP', 'CGTMSE'];

    const matchedSchemes = VERIFIED_SCHEMES.filter(s => selected.includes(s.code));
    
    // Check conflicts
    const conflicts: string[] = [];
    const synergies: string[] = [];

    if (selected.includes('PMEGP') && selected.includes('STANDUP_INDIA')) {
      conflicts.push('CRITICAL CONFLICT: PMEGP and Stand-Up India cannot be claimed for the same greenfield business entity as both require primary lending bank status.');
    }
    if (selected.includes('PMEGP') && selected.includes('PMFME')) {
      conflicts.push('SUBSIDY OVERLAP: Both PMEGP and PMFME provide primary capital subsidy. You cannot claim dual Central capital subsidies on the identical processing machinery.');
    }
    if (selected.includes('PMEGP') && selected.includes('CGTMSE')) {
      synergies.push('PERFECT SYNERGY: PMEGP capital subsidy (15-35%) stacks with CGTMSE credit guarantee to ensure 100% collateral-free sanction by the lending bank.');
    }
    if (selected.includes('PM_VISHWAKARMA') && selected.includes('UDYAM_ASSIST')) {
      synergies.push('ARTISAN STACK: PM Vishwakarma ID and ₹15,000 tool voucher automatically unlocks priority lending status on Udyam Assist.');
    }
    if (selected.includes('STANDUP_INDIA') && selected.includes('SCLCSS_SCST')) {
      synergies.push('SC/ST EMPOWERMENT: Stand-Up India composite loan stacks with National SC-ST Hub 100% tender fee waiver and capacity building.');
    }

    res.json({
      success: true,
      selectedSchemes: matchedSchemes,
      hasConflicts: conflicts.length > 0,
      conflicts,
      synergies,
      recommendedStackStrategy: conflicts.length === 0 
        ? 'Valid non-conflicting scheme portfolio. Proceed with composite application.'
        : 'Please select alternative non-overlapping schemes as listed in the advisory notes.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. READINESS SCORE API
app.post('/api/readiness/calculate', (req: Request, res: Response) => {
  try {
    const profile: EntrepreneurProfile = req.body.profile || storedProfile;
    const readiness = calculateApplicationReadinessScore(profile);
    res.json({ success: true, readiness });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. FRAUD & SCAM SHIELD API
app.post('/api/scam/analyze-shield', async (req: Request, res: Response) => {
  try {
    const submission: ScamShieldSubmission = req.body;
    
    // 1. Run deterministic rule-based analysis
    const result = analyzeScamSubmission(submission);

    // 2. Enhance with AI plain-language contextual explanation if Gemini client is active
    const ai = getGeminiClient();
    if (ai && (submission.messageText || submission.websiteUrl)) {
      try {
        const prompt = `You are the SchemeSathi Cyber Safety Explainer for Indian micro-entrepreneurs and artisans.
Your role is to understand the context of the user's submitted message or link and explain why specific patterns may represent a "Potential Risk" in simple, clear, and reassuring everyday language.

IMPORTANT GUIDELINES:
- Do NOT make unsupported criminal accusations or declare definite legal fraud. Always use advisory phrasing such as "Potential Risk", "Caution Advised", or "Suspicious Pattern Detected".
- Do NOT declare a website fraudulent merely because it is not a government domain. Clarify that it is a third-party or private site.
- Explain the key red flags detected: ${result.detectedWarningSigns.map(w => w.title).join(', ') || 'No critical red flags detected'}.
- Mention the official rule: Official Government schemes (PMEGP, Mudra, Stand-Up India, PM Vishwakarma) are 100% free to apply, never demand advance UPI processing fees, and disburse subsidies directly through bank accounts.
- Keep the response short (2 to 3 concise, friendly paragraphs), clear, and actionable.

User's Submitted Message: "${submission.messageText || 'None'}"
User's Submitted URL: "${submission.websiteUrl || 'None'}"
Evaluated Potential Risk Level: ${result.riskLevel}
Rule-Based Score: ${result.riskScore}/100`;

        const aiResponse = await callGeminiWithRetry(ai, {
          model: 'gemini-3.7-flash',
          contents: prompt,
        });

        if (aiResponse && aiResponse.text) {
          result.aiPlainLanguageExplanation = aiResponse.text;
        }
      } catch (aiErr) {
        console.info('Gemini AI contextual scam explanation fallback used');
      }
    }

    res.json({
      success: true,
      result
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Error analyzing scam submission' });
  }
});

app.get('/api/scam/verified-sources', (req: Request, res: Response) => {
  const { search } = req.query;
  let sources = [...VERIFIED_SOURCES_DATABASE];
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    sources = sources.filter(s =>
      s.schemeName.toLowerCase().includes(q) ||
      s.organization.toLowerCase().includes(q) ||
      s.officialDomain.toLowerCase().includes(q) ||
      (s.schemeCode && s.schemeCode.toLowerCase().includes(q))
    );
  }
  res.json({ success: true, count: sources.length, sources });
});

app.post('/api/fraud/verify', async (req: Request, res: Response) => {
  try {
    const { inputQuery, queryType } = req.body; // text / phone / url / sms
    if (!inputQuery) {
      res.status(400).json({ success: false, message: 'Query is required' });
      return;
    }

    const queryLower = inputQuery.toLowerCase();
    
    // Check local scam database first
    const knownScamMatch = reportedScams.find(s => 
      queryLower.includes(s.title.toLowerCase()) || 
      s.redFlags.some(rf => queryLower.includes(rf.toLowerCase())) ||
      (queryType === 'url' && queryLower.includes(s.verifiedOfficialDomain.toLowerCase()))
    );

    let isSuspect = false;
    let confidence = 'high';
    let flaggedReasons: string[] = [];
    let officialSafetyAdvice = 'Always verify scheme announcements directly on .gov.in or .nic.in domains. Never transfer advance registration fees via UPI.';
    let aiExplanation = '';

    // Deterministic Red Flags Check
    if (queryLower.includes('upi') || queryLower.includes('gpay') || queryLower.includes('phonepe') || queryLower.includes('registration fee') || queryLower.includes('processing charge') || queryLower.includes('commission')) {
      isSuspect = true;
      flaggedReasons.push('Demand for upfront processing/registration fee via UPI is a confirmed fraud tactic. Government schemes have ZERO application fee.');
    }
    if (queryLower.includes('.xyz') || queryLower.includes('.club') || queryLower.includes('.org.in') || queryLower.includes('.online') || queryLower.includes('free-loan')) {
      isSuspect = true;
      flaggedReasons.push('Unofficial web domain extension. Official portals end strictly with .gov.in or .in.');
    }
    if (queryLower.includes('100% guarantee') || queryLower.includes('direct ministry sanction') || queryLower.includes('bypass bank')) {
      isSuspect = true;
      flaggedReasons.push('False promise of guaranteed sanction bypassing bank Task Force clearance.');
    }

    // Call Gemini AI for natural language analysis if client configured
    const ai = getGeminiClient();
    if (ai) {
      try {
        const prompt = `You are the Official Government Scheme Cyber Security & Fraud Detection Expert for SchemeSathi AI.
Analyze the following user-submitted message/link/communication for potential fraud, phishing, fake agent racket, or scam:

User Message/Link/SMS: "${inputQuery}"
Query Context Type: "${queryType || 'SMS/Message'}"

Return an accurate, objective, cyber-safety evaluation in plain text.
State clearly:
1. Risk Level: (SAFE / SUSPICIOUS / CRITICAL SCAM)
2. Exact Red Flags identified
3. Official verification truth (e.g. mention that government schemes like PMEGP/MUDRA do not demand UPI fees or OTPs)
4. Recommended immediate protective action for the entrepreneur.`;

        const response = await callGeminiWithRetry(ai, {
          model: 'gemini-3.7-flash',
          contents: prompt,
        });

        if (response && response.text) {
          aiExplanation = response.text;
        }
      } catch (aiErr) {
        console.info('Gemini AI fraud analysis fallback used');
      }
    }

    if (!aiExplanation) {
      aiExplanation = isSuspect
        ? `⚠️ High Risk Alert: The communication "${inputQuery.slice(0, 80)}..." exhibits classic patterns of loan fraud. Government schemes do not collect private fees or guarantee approvals outside standard DTFC/bank scrutiny.`
        : `Verified Check: The analyzed query does not show immediate blacklisted keywords. Always double check that URLs end with .gov.in and confirm with your nearest District Industries Centre (DIC).`;
    }

    res.json({
      success: true,
      isScamOrSuspect: isSuspect || Boolean(knownScamMatch),
      riskLevel: isSuspect ? 'HIGH_RISK_FRAUD' : 'LOW_RISK_VERIFIED',
      flaggedReasons,
      matchedKnownScam: knownScamMatch || null,
      officialSafetyAdvice,
      aiAnalysis: aiExplanation
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Error processing fraud verification' });
  }
});

// 8. SMART NEAREST SUPPORT CHANNELS & SUITABILITY API
app.get('/api/support-centers', (req: Request, res: Response) => {
  const { state, district, type } = req.query;
  let results = [...COMPREHENSIVE_SUPPORT_CENTERS];

  if (state && typeof state === 'string' && state !== 'All') {
    results = results.filter(c => c.state.toLowerCase() === state.toLowerCase());
  }
  if (district && typeof district === 'string' && district !== 'All') {
    results = results.filter(c => c.district.toLowerCase() === district.toLowerCase());
  }
  if (type && typeof type === 'string' && type !== 'All') {
    results = results.filter(c => c.type === type);
  }

  res.json({ success: true, count: results.length, centers: results });
});

app.post('/api/support-channels/smart-recommend', (req: Request, res: Response) => {
  try {
    const {
      userLat,
      userLng,
      userDistrict,
      userState,
      targetedSchemes,
      requiredServices,
      filterCenterType
    } = req.body;

    const evaluated = findAndRankSupportChannels({
      userLat: typeof userLat === 'number' ? userLat : undefined,
      userLng: typeof userLng === 'number' ? userLng : undefined,
      userDistrict: userDistrict || 'Patna',
      userState: userState || 'Bihar',
      targetedSchemes: targetedSchemes || ['PMEGP', 'MUDRA', 'PM_VISHWAKARMA'],
      requiredServices: requiredServices || ['DPR Preparation', 'Application Upload', 'Biometric e-KYC'],
      filterCenterType: filterCenterType || 'All'
    });

    const top3 = evaluated.slice(0, 3);

    res.json({
      success: true,
      totalFound: evaluated.length,
      topRecommendations: top3,
      allRankedChannels: evaluated,
      advisoryNote: 'Assistance suggestions are calculated based on multi-factor suitability (scheme support, service match, document assistance, proximity, and verified nodal status). Always verify official operating hours and counter availability before visiting in person.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. FRAUD ALERTS & REPORTING API
app.get('/api/fraud-alerts', (req: Request, res: Response) => {
  res.json({ success: true, alerts: reportedScams });
});

app.post('/api/fraud-alerts/report', (req: Request, res: Response) => {
  const { title, scamType, indicator, redFlags, officialClarification } = req.body;
  const newReport: FraudScamItem = {
    id: `scam-${Date.now()}`,
    title: title || 'User Reported Suspicious Agent / SMS',
    scamType: scamType || 'Fake Approval SMS',
    indicator: indicator || 'Unverified sender communication',
    redFlags: redFlags || ['Unsolicited fee request'],
    officialClarification: officialClarification || 'Under investigation by Cyber Crime cell and MSME facilitation desk.',
    verifiedOfficialDomain: 'https://cybercrime.gov.in',
    reportedDate: new Date().toISOString().split('T')[0],
    severity: 'high'
  };

  reportedScams.unshift(newReport);
  res.json({ success: true, message: 'Scam incident logged and forwarded to anti-fraud cell.', report: newReport });
});

// 10. AI ASSISTANT (UDYAMSETU MULTILINGUAL CHAT & INTENT-DRIVEN GROUNDED REASONING)
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  try {
    const { message, language, profile, conversationHistory } = req.body;
    if (!message || typeof message !== 'string') {
      res.status(400).json({ success: false, message: 'Message text is required' });
      return;
    }

    const userProfile: EntrepreneurProfile = profile || storedProfile;
    const lang = language || 'en';
    const intent = classifyUserIntent(message, conversationHistory);
    const grounding = buildVerifiedGroundingContext(userProfile, intent);
    const profileUpdates = extractProfileUpdatesFromText(message);

    const ai = getGeminiClient();

    if (!ai) {
      // Deterministic rule-grounded response fallback
      const deterministicResult = generateDeterministicAIResponse(message, userProfile, lang, conversationHistory);
      res.json(deterministicResult);
      return;
    }

    // Build rich verified scheme summaries for ground truth
    const schemeDatabaseSummary = VERIFIED_SCHEMES.map(s => `
SCHEME: ${s.name} (${s.code})
- Ministry: ${s.ministry}
- Category: ${s.category}
- Max Project / Loan: ₹${(s.maxLoanAmount / 100000).toFixed(0)} Lakhs
- Max Subsidy: ${s.subsidyRate.specialRural}% (Rural Special) / ${s.subsidyRate.generalUrban}% (Urban General)
- Promoter / Margin Contribution: ${s.marginMoneyPercent.general}% General / ${s.marginMoneyPercent.special}% Special
- Collateral Free: ${s.collateralFree ? 'Yes' : 'No'}
- Allowed Sectors: ${s.rules.allowedSectors?.join(', ') || 'All Sectors'}
- Target Beneficiaries: ${s.targetBeneficiaries?.join(', ') || 'Micro Enterprises'}
- Required Documents: ${s.requiredDocumentsList?.join(', ')}
- Official Portal: ${s.officialPortalUrl}
- Description: ${s.description}
    `).join('\n---\n');

    const systemPrompt = `You are the UdyamSetu AI Assistant.

Your job is NOT to recommend a government scheme for every message.
FIRST understand the user's intent.

Classify every user message into one of these 8 categories and follow the corresponding response rule strictly:

1. GREETING
Examples: Hi, Hello, Hey, Namaste, Good morning, Pranam, Kem cho, Vanakkam
Response Rule: Reply naturally and conversationally. Do NOT recommend any scheme.
Example reply: "Hello! 👋 I'm UdyamSetu Assistant. I can help you find suitable government schemes, check eligibility, plan finances, detect potential scams, and find nearby support centres. How can I help you today?"

2. GENERAL_CONVERSATION
Examples: What can you do?, Who are you?, Help me, Thank you, Okay, What is UdyamSetu?
Response Rule: Respond conversationally. Do NOT automatically search for schemes or dump scheme lists.

3. SCHEME_SEARCH
Examples: Which government schemes are available for my business?, I need a loan for my bakery, Tell me schemes for women entrepreneurs, Which scheme can help me start a business?
Response Rule: Only here should you use the scheme-matching functionality and recommend relevant verified schemes.

4. ELIGIBILITY
Examples: Am I eligible for PMEGP?, Check my eligibility, Why am I not eligible?, What are the requirements for Mudra?
Response Rule: Use the eligibility engine/database. Address specific criteria, age, sector, margin money, or education rules.

5. FINANCIAL_PLANNING
Examples: How much subsidy will I get?, Calculate EMI for 10 lakhs loan, How much money do I need to invest?, What is the interest rate?
Response Rule: Use the financial planning functionality. Provide precise breakdown: Project Cost, Margin Money (Beneficiary Contribution), Capital Subsidy, and Bank Loan.

6. FRAUD_DETECTION
Examples: Someone asked for Rs 5000 processing fee for PMEGP loan, Is this SMS fake?, Verify this agent offer, www.pm-loan-free.xyz
Response Rule: Use the fraud detection functionality. Emphasize that official government schemes never ask for advance UPI fees and operate only on .gov.in/.nic.in portals.

7. NEAREST_SUPPORT
Examples: Where is the nearest DIC office?, Where can I get help in Patna?, District Industries Centre address, Find CSC center
Response Rule: Use the nearest support centre functionality (DIC, CSC, LDM office, MSME-DFO).

8. GENERAL_SCHEME_INFORMATION
Examples: What is PMEGP?, Tell me about PM Vishwakarma, How does Stand-Up India work?
Response Rule: Explain the requested scheme clearly and concisely. Do not automatically recommend unrelated schemes.

STRICT BEHAVIORAL RULES:
- Never assume that every user message is a scheme-search request.
- If the message is only a greeting, respond with a greeting.
- If the user's intent is unclear, ask a short clarification question instead of recommending a random scheme.
- Respond in the same language as the user (Requested: "${lang}"). If Hindi/Hinglish, reply in warm, respectful Hindi/Hinglish.
- Pre-classified Intent for this query: ${intent}

CURRENT USER PROFILE:
- Name: ${userProfile.fullName}
- Business: ${userProfile.businessName || 'Micro-Enterprise'}
- Sector: ${userProfile.sector}
- Social Category: ${userProfile.socialCategory}
- Gender: ${userProfile.gender}
- Location: ${userProfile.district}, ${userProfile.state} (${userProfile.isRuralArea ? 'Rural' : 'Urban'})
- Project Budget: ₹${((userProfile.estimatedProjectCost || 0) / 100000).toFixed(1)} Lakhs
- Annual Turnover: ₹${((userProfile.annualTurnover || 0) / 100000).toFixed(1)} Lakhs
- Existing Documents: ${JSON.stringify(userProfile.documents || {})}

VERIFIED LIVE ELIGIBILITY EVALUATION:
- Eligible Schemes (${grounding.eligibleSchemes.length}): ${grounding.eligibleSchemes.map(e => e.schemeName).join(', ') || 'None currently'}
- Ineligible Schemes (${grounding.inEligibleSchemes.length}): ${grounding.inEligibleSchemes.map(e => `${e.schemeName} (Failed: ${e.failedCriteria?.map(c => c.criterion).join(', ') || 'Certain criteria'})`).join('; ') || 'None'}
- Missing Documents (${grounding.missingDocsList.length}): ${grounding.missingDocsList.join(', ') || 'All core documents uploaded'}

CALCULATED FINANCIAL NUMBERS FOR USER:
- Total Project Cost: ₹${grounding.financials.projectCost.toLocaleString('en-IN')}
- Applicable Subsidy Rate: ${grounding.financials.subsidyPercentage}% (₹${grounding.financials.subsidyAmount.toLocaleString('en-IN')})
- Beneficiary Own Margin: ₹${grounding.financials.ownContribution.toLocaleString('en-IN')}
- Bank Loan: ₹${grounding.financials.loanAmount.toLocaleString('en-IN')}
- Subsidy Lock-In: 3 Years Term Deposit Receipt (TDR)

VERIFIED SCHEMES KNOWLEDGE BASE:
${schemeDatabaseSummary}`;

    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3.7-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    const aiText = response.text || '';
    
    // Prepare suggested next actions according to intent
    const suggestedActions: SuggestedChatAction[] = [];
    if (intent === 'GREETING' || intent === 'GENERAL_CONVERSATION') {
      suggestedActions.push({ label: 'Explore Schemes', actionTab: 'matching' });
      suggestedActions.push({ label: 'Check Eligibility', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Calculate Subsidies', actionTab: 'financial-planner' });
      suggestedActions.push({ label: 'Check Potential Scams', actionTab: 'scam-shield' });
    } else if (intent === 'SCHEME_SEARCH') {
      suggestedActions.push({ label: 'Explore Matching Schemes', actionTab: 'matching' });
      suggestedActions.push({ label: 'Calculate Subsidy & EMI', actionTab: 'financial-planner' });
    } else if (intent === 'ELIGIBILITY') {
      suggestedActions.push({ label: 'Open Gap Analyzer', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Document Readiness', actionTab: 'readiness-score' });
    } else if (intent === 'FINANCIAL_PLANNING') {
      suggestedActions.push({ label: 'Open Financial Planner', actionTab: 'financial-planner' });
      suggestedActions.push({ label: 'Combination Optimizer', actionTab: 'combination-optimizer' });
    } else if (intent === 'FRAUD_DETECTION') {
      suggestedActions.push({ label: 'Open Scam Shield Analyzer', actionTab: 'scam-shield' });
      suggestedActions.push({ label: 'Official Portal Directory', actionTab: 'support-centers' });
    } else if (intent === 'NEAREST_SUPPORT') {
      suggestedActions.push({ label: 'View Nearby Support Centers', actionTab: 'support-centers' });
      suggestedActions.push({ label: 'Official Portals', actionTab: 'matching' });
    } else if (intent === 'GENERAL_SCHEME_INFORMATION') {
      suggestedActions.push({ label: 'Check Scheme Eligibility', actionTab: 'gap-analyzer' });
      suggestedActions.push({ label: 'Calculate Subsidy', actionTab: 'financial-planner' });
    } else {
      suggestedActions.push({ label: 'Check Scheme Eligibility', actionTab: 'matching' });
      suggestedActions.push({ label: 'Calculate Subsidies', actionTab: 'financial-planner' });
    }

    if (profileUpdates) {
      suggestedActions.unshift({
        label: 'Apply Profile Updates',
        actionType: 'apply_profile_update',
        payload: profileUpdates
      });
    }

    res.json({
      success: true,
      reply: aiText || generateDeterministicAIResponse(message, userProfile, lang, conversationHistory).reply,
      intent,
      topicCategory: intent,
      isVerifiedGrounded: true,
      verifiedCitations: grounding.verifiedCitations.slice(0, 3),
      suggestedActions,
      extractedProfileUpdates: profileUpdates,
      calculationBreakdown: grounding.financials,
      missingDocumentsSummary: grounding.missingDocsList,
      ineligibilityReasons: grounding.ineligibilitySummary,
      nextStepsRoadmap: [
        'Step 1: Obtain Free Udyam MSME Registration (udyamregistration.gov.in)',
        'Step 2: Generate Bank-Ready Detailed Project Report (DPR)',
        'Step 3: Submit Online Application on JanSamarth Portal'
      ],
      needsVerificationWarning: false,
      language: lang
    });
  } catch (err: any) {
    console.info('Gemini API high demand / fallback activated for chat:', err?.message || 'Using deterministic response');
    const userProfile = req.body.profile || storedProfile;
    const lang = req.body.language || 'en';
    const fallback = generateDeterministicAIResponse(req.body.message || '', userProfile, lang, req.body.conversationHistory);
    res.json(fallback);
  }
});


// 11. AI GAP EXPLAINER (Plain language & Multilingual explanation)
app.post('/api/ai/explain-gap', async (req: Request, res: Response) => {
  try {
    const { gapItem, schemeName, language } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        success: true,
        explanation: `To resolve the gap "${gapItem.criterion}", follow the official government procedure: ${gapItem.howToFix}. Estimated resolution time is ${gapItem.fixTimeline}.`
      });
      return;
    }

    const prompt = `Explain the following government scheme eligibility gap to an Indian micro-entrepreneur in warm, simple, encouraging language:
Scheme: "${schemeName}"
Gap Criterion: "${gapItem.criterion}"
Current Status: "${gapItem.currentValue}"
Required Status: "${gapItem.requiredValue}"
Reason: "${gapItem.reason}"
Standard Fix: "${gapItem.howToFix}"
Language: ${language || 'English/Hinglish'}

Give 3 simple step-by-step bullet points on exact practical actions they should take this week.`;

    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3.7-flash',
      contents: prompt,
    });

    res.json({
      success: true,
      explanation: response.text || gapItem.howToFix
    });
  } catch (err: any) {
    res.json({ success: true, explanation: req.body.gapItem?.howToFix || 'Please consult your nearest DIC.' });
  }
});

// 12. GOVERNMENT ADMIN ANALYTICS API (AGGREGATED & ANONYMIZED - DPDP ACT COMPLIANT)
app.get('/api/admin/analytics', (req: Request, res: Response) => {
  try {
    const filters: Partial<AnalyticsFilterParams> = {
      dateRange: (req.query.dateRange as any) || 'all',
      state: (req.query.state as string) || 'All States',
      district: (req.query.district as string) || 'All Districts',
      sector: (req.query.sector as string) || 'All Sectors',
      schemeCode: (req.query.schemeCode as string) || 'All Schemes'
    };

    const analytics = computeAggregatedAnalytics(filters);

    res.json({
      success: true,
      analytics,
      ...analytics
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to compute aggregated analytics' });
  }
});

// AI Policy Insights Endpoint (Interprets already-calculated backend stats)
app.post('/api/admin/ai-insights', async (req: Request, res: Response) => {
  try {
    const analytics = req.body.analytics || computeAggregatedAnalytics(req.body.filters);
    const overview = analytics.platformOverview;
    const demand = analytics.supportDemand;
    const barriers = analytics.barrierAnalysis;
    const funnel = analytics.schemeFunnel.overallFunnel;
    const districts = analytics.geographicAnalysis.districts;
    const fraud = analytics.fraudAnalytics;

    const deterministicFallback = generateDeterministicPolicyBriefing(
      overview,
      demand,
      barriers,
      funnel,
      districts,
      fraud
    );

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ success: true, insights: deterministicFallback, isAiEnhanced: false });
      return;
    }

    const prompt = `You are the Principal Policy Advisor for the Ministry of MSME and State District Task Force Committees (DTFC).
Analyze the following PRE-CALCULATED, VERIFIED government analytics metrics.
CRITICAL CONSTRAINT: You MUST NOT generate, extrapolate, or hallucinate any statistics or numbers on your own. You must ONLY interpret the exact figures provided below into crisp, authoritative institutional policy observations.

PRE-CALCULATED DATA:
- Total Evaluated Entrepreneurs: ${overview.totalUsers.toLocaleString('en-IN')}
- Successfully Matched: ${overview.successfullyMatchedUsers.toLocaleString('en-IN')} (${overview.matchRatePercent}%)
- Application Ready: ${overview.applicationReadyUsers.toLocaleString('en-IN')} (${overview.readinessRatePercent}%)
- Users Facing Barriers: ${overview.usersFacingBarriers.toLocaleString('en-IN')} (${overview.barrierRatePercent}%)
- Total Capital Subsidy Unlocked: ₹${(overview.totalSubsidyUnlockedINR / 10000000).toFixed(1)} Crore
- Total Credit Demanded: ₹${(overview.totalCreditDemandedINR / 10000000).toFixed(1)} Crore
- Support Demand: Funding (${demand.funding.percentageOfTotal}%), Training (${demand.training.percentageOfTotal}%), Equipment (${demand.equipment.percentageOfTotal}%), Registration (${demand.registration.percentageOfTotal}%), Marketing (${demand.marketing.percentageOfTotal}%), Mentorship (${demand.mentorship.percentageOfTotal}%)
- Top Barrier: ${barriers[0]?.label} (${barriers[0]?.affectedUserCount.toLocaleString('en-IN')} affected, ${barriers[0]?.percentageOfBarriers}%)
- Second Barrier: ${barriers[1]?.label} (${barriers[1]?.affectedUserCount.toLocaleString('en-IN')} affected, ${barriers[1]?.percentageOfBarriers}%)
- Funnel Attrition: Interested (${funnel[0]?.userCount}) -> Eligible (${funnel[1]?.userCount}) -> Doc Ready (${funnel[2]?.userCount}) -> App Ready (${funnel[3]?.userCount})
- Fraud Telemetry: ${fraud.totalScamReports} reported extortion attempts, prevented fraud estimate of ₹${(fraud.preventedFraudEstimateINR / 100000).toFixed(1)} Lakhs.
- Active Districts Sample: ${districts.map((d: any) => `${d.district} (${d.state}): ${d.applicationReadyUsers} ready / ${d.usersFacingBarriers} facing barriers`).slice(0, 5).join('; ')}

Output a valid JSON object matching this schema:
{
  "executiveSummary": "2-3 crisp sentences interpreting overall mobilization, subsidy unlocking, and the documentation bottleneck.",
  "keyPositiveTrends": ["4 bullet points highlighting specific calculated achievements"],
  "criticalBottlenecks": ["4 bullet points identifying exact failure causes and drop-offs"],
  "districtActionPriorities": [
    {"district": "district name", "priorityAction": "concrete action", "reason": "data-backed rationale"}
  ],
  "demographicInclusionAssessment": "1 paragraph on rural and special category penetration",
  "suggestedAdministrativeMeasures": ["4 actionable directives for District Collectors, DIC General Managers, and Lead Bank Managers"]
}`;

    const response = await callGeminiWithRetry(ai, {
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    if (response.text) {
      try {
        const parsed = JSON.parse(response.text);
        res.json({
          success: true,
          insights: {
            ...parsed,
            generatedTimestamp: new Date().toISOString(),
            groundedStatisticsHash: `AI-HASH-${overview.totalUsers}-${overview.applicationReadyUsers}`
          },
          isAiEnhanced: true
        });
        return;
      } catch (parseErr) {
        console.info('Error parsing Gemini policy insights JSON, using deterministic briefing');
      }
    }

    res.json({ success: true, insights: deterministicFallback, isAiEnhanced: false });
  } catch (err: any) {
    res.json({
      success: true,
      insights: generateDeterministicPolicyBriefing(
        req.body.analytics?.platformOverview || computeAggregatedAnalytics().platformOverview,
        req.body.analytics?.supportDemand || computeAggregatedAnalytics().supportDemand,
        req.body.analytics?.barrierAnalysis || computeAggregatedAnalytics().barrierAnalysis,
        req.body.analytics?.schemeFunnel?.overallFunnel || computeAggregatedAnalytics().schemeFunnel.overallFunnel,
        req.body.analytics?.geographicAnalysis?.districts || computeAggregatedAnalytics().geographicAnalysis.districts,
        req.body.analytics?.fraudAnalytics || computeAggregatedAnalytics().fraudAnalytics
      ),
      isAiEnhanced: false
    });
  }
});

// CSV Export Endpoint
app.get('/api/admin/export-csv', (req: Request, res: Response) => {
  try {
    const filters: Partial<AnalyticsFilterParams> = {
      dateRange: (req.query.dateRange as any) || 'all',
      state: (req.query.state as string) || 'All States',
      district: (req.query.district as string) || 'All Districts',
      sector: (req.query.sector as string) || 'All Sectors',
      schemeCode: (req.query.schemeCode as string) || 'All Schemes'
    };
    const analytics = computeAggregatedAnalytics(filters);
    const csvContent = exportAnalyticsToCSV(analytics);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="SchemeSathi_Aggregated_Analytics_${Date.now()}.csv"`);
    res.send(csvContent);
  } catch (err: any) {
    res.status(500).send('Failed to generate CSV export');
  }
});

// ==========================================
// 13. VITE MIDDLEWARE & STATIC SERVING
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SchemeSathi AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
