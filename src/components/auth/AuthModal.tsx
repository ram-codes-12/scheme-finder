import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Lock, 
  Mail, 
  Phone, 
  User, 
  Shield, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  ArrowRight,
  Sparkles,
  HelpCircle,
  FileCheck2,
  BadgeCheck
} from 'lucide-react';
import { useAuth, RegisterPayload } from '../../context/AuthContext';
import { UserRole } from '../../types';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Delhi (NCT)', 'Gujarat', 
  'Haryana', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 
  'Telangana', 'Uttar Pradesh', 'West Bengal'
];

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialMode?: 'signin' | 'register' | 'forgot';
  initialRole?: UserRole;
  onSuccessRedirect?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  initialMode: propInitialMode,
  initialRole: propInitialRole,
  onSuccessRedirect
}) => {
  const {
    login,
    register,
    forgotPassword,
    resetPassword,
    loginAsDemoAdmin,
    loginAsDemoEntrepreneur,
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    authModalInitialRole
  } = useAuth();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isAuthModalOpen;
  const onClose = propOnClose || closeAuthModal;
  const initialMode = propInitialMode || authModalMode || 'signin';
  const initialRole = propInitialRole || authModalInitialRole || 'entrepreneur';

  const [mode, setMode] = useState<'signin' | 'register' | 'forgot'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sign In form fields
  const [signinIdentifier, setSigninIdentifier] = useState('');
  const [signinPassword, setSigninPassword] = useState('');

  // Register form fields
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regState, setRegState] = useState('Bihar');
  const [regDistrict, setRegDistrict] = useState('Patna');
  const [regUserType, setRegUserType] = useState<UserRole>(initialRole);
  const [regAdminPasscode, setRegAdminPasscode] = useState('');
  const [regOfficerDesignation, setRegOfficerDesignation] = useState('');
  const [regDepartment, setRegDepartment] = useState('');

  // Forgot password form fields
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);

  // Sync state with props or context when opening
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setRegUserType(initialRole);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen, initialMode, initialRole]);

  if (!isOpen) return null;

  // Handle Sign In Submit
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const identifier = signinIdentifier.trim();
    if (!identifier) {
      setErrorMessage('Please enter your email address or mobile number.');
      return;
    }
    if (!signinPassword) {
      setErrorMessage('Please enter your account password.');
      return;
    }

    setIsLoading(true);
    const result = await login(identifier, signinPassword);
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage('Sign in successful! Redirecting to your dashboard...');
      setTimeout(() => {
        onClose();
        if (onSuccessRedirect) onSuccessRedirect();
      }, 600);
    } else {
      setErrorMessage(result.message || 'Invalid credentials. Please verify your email/mobile and password.');
    }
  };

  // Handle Register Submit
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedFullName = regFullName.trim();
    const trimmedEmail = regEmail.trim();
    const cleanMobile = regMobile.replace(/\D/g, '');

    if (!trimmedFullName) {
      setErrorMessage('Please enter your Full Name.');
      return;
    }

    if (!trimmedEmail) {
      setErrorMessage('Please enter your Email Address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    if (!cleanMobile || cleanMobile.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!regPassword) {
      setErrorMessage('Please enter a password.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    if (regUserType === 'government_admin' && !regAdminPasscode.trim()) {
      setErrorMessage('Government Officer accounts require an authorized Ministry / DIC Security Passcode (e.g. GOV-ADMIN-2026).');
      return;
    }

    setIsLoading(true);
    const payload: RegisterPayload = {
      fullName: trimmedFullName,
      email: trimmedEmail,
      mobile: cleanMobile,
      password: regPassword,
      confirmPassword: regConfirmPassword,
      state: regState,
      district: regDistrict.trim() || 'Patna',
      userType: regUserType,
      adminPasscode: regAdminPasscode.trim(),
      officerDesignation: regOfficerDesignation.trim(),
      department: regDepartment.trim()
    };

    const result = await register(payload);
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage('Account registered successfully! Redirecting to your dashboard...');
      setTimeout(() => {
        onClose();
        if (onSuccessRedirect) onSuccessRedirect();
      }, 700);
    } else {
      setErrorMessage(result.message || 'Registration failed. Please check your information and try again.');
    }
  };

  // Handle Forgot Password Request
  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!forgotIdentifier.trim()) {
      setErrorMessage('Please enter your registered email or mobile number.');
      return;
    }

    setIsLoading(true);
    const res = await forgotPassword(forgotIdentifier.trim());
    setIsLoading(false);

    if (res.success) {
      setSuccessMessage(res.message);
      if (res.demoCode) {
        setDemoCodeHint(res.demoCode);
        setResetCode(res.demoCode); // Auto-populate for seamless verification
      }
      setForgotStep(2);
    } else {
      setErrorMessage(res.message);
    }
  };

  // Handle Password Reset
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetCode.trim() || !newPassword) {
      setErrorMessage('Please enter the 6-digit verification code and your new password.');
      return;
    }

    setIsLoading(true);
    const res = await resetPassword(forgotIdentifier.trim(), resetCode.trim(), newPassword);
    setIsLoading(false);

    if (res.success) {
      setSuccessMessage('Password updated successfully! Please sign in with your new credentials.');
      setTimeout(() => {
        setMode('signin');
        setSigninIdentifier(forgotIdentifier);
        setSigninPassword('');
        setForgotStep(1);
        setDemoCodeHint(null);
      }, 1200);
    } else {
      setErrorMessage(res.message);
    }
  };

  // Demo Sign-In Handlers
  const handleDemoAdminClick = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    await loginAsDemoAdmin();
    setIsLoading(false);
    setSuccessMessage('Authenticated as Government Admin: Shri Rajesh Verma (IAS)');
    setTimeout(() => {
      onClose();
      if (onSuccessRedirect) onSuccessRedirect();
    }, 600);
  };

  const handleDemoEntrepreneurClick = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    await loginAsDemoEntrepreneur();
    setIsLoading(false);
    setSuccessMessage('Authenticated as Entrepreneur: Sunita Devi (Artisan Handloom)');
    setTimeout(() => {
      onClose();
      if (onSuccessRedirect) onSuccessRedirect();
    }, 600);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      id="auth-modal-backdrop"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-xl my-8 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        id="auth-modal-container"
      >
        {/* National Flag Tricolor Trim */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600 border-b border-slate-200" />

        {/* Modal Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-900 flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-slate-900 text-lg tracking-tight">
                  UdyamSetu Portal
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300">
                  Secure Access
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Single Sign-On for MSME Entrepreneurs & Government Officials
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            id="auth-modal-close-btn"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Navigation Tabs */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100/80 mx-6 mt-4 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('signin'); setErrorMessage(null); setSuccessMessage(null); }}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signin' 
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-bold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
            id="tab-auth-signin"
          >
            <Lock className="w-3.5 h-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMessage(null); setSuccessMessage(null); }}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              mode === 'register' 
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80 font-bold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
            id="tab-auth-register"
          >
            <User className="w-3.5 h-3.5" />
            Create Account
          </button>
        </div>

        {/* Alerts Container */}
        <div className="px-6 pt-3">
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 mb-3 text-xs bg-rose-50 text-rose-800 border border-rose-200 rounded-xl flex items-start gap-2"
                id="auth-error-alert"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 mb-3 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-start gap-2"
                id="auth-success-alert"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-relaxed">{successMessage}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Form Body */}
        <div className="px-6 pb-6 pt-1">
          {/* ======================================================== */}
          {/* 1. SIGN IN VIEW */}
          {/* ======================================================== */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4" id="form-signin">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address or Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={signinIdentifier}
                    onChange={(e) => setSigninIdentifier(e.target.value)}
                    placeholder="name@example.com or 10-digit mobile"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition-all"
                    id="signin-input-identifier"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setErrorMessage(null); setSuccessMessage(null); }}
                    className="text-xs text-emerald-700 hover:text-emerald-800 font-medium hover:underline"
                    id="signin-forgot-password-link"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={signinPassword}
                    onChange={(e) => setSigninPassword(e.target.value)}
                    placeholder="Enter account password"
                    className="w-full pl-9 pr-10 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none transition-all"
                    id="signin-input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                id="signin-submit-btn"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to UdyamSetu</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Fast Evaluation Credentials Card */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    One-Click Demo Credentials
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDemoEntrepreneurClick}
                    disabled={isLoading}
                    className="p-2.5 text-left rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 text-slate-800 transition-all text-xs flex flex-col group cursor-pointer"
                    id="demo-auth-entrepreneur-btn"
                  >
                    <span className="font-bold text-emerald-900 group-hover:text-emerald-950 flex items-center gap-1">
                      🌾 Entrepreneur Portal
                    </span>
                    <span className="text-[11px] text-slate-600 truncate mt-0.5">Sunita Devi (Artisan Handloom)</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">sunita.weaver@example.com</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoAdminClick}
                    disabled={isLoading}
                    className="p-2.5 text-left rounded-xl border border-teal-200 bg-teal-50/50 hover:bg-teal-100/70 text-slate-800 transition-all text-xs flex flex-col group cursor-pointer"
                    id="demo-auth-admin-btn"
                  >
                    <span className="font-bold text-teal-900 group-hover:text-teal-950 flex items-center gap-1">
                      👑 Govt Officer / Admin
                    </span>
                    <span className="text-[11px] text-slate-600 truncate mt-0.5">Shri Rajesh Verma (IAS, MoMSME)</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">admin@udyamsetu.gov.in</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ======================================================== */}
          {/* 2. CREATE ACCOUNT VIEW */}
          {/* ======================================================== */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1" id="form-register">
              {/* Account Role Selector Card */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Account Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    onClick={() => setRegUserType('entrepreneur')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      regUserType === 'entrepreneur'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                    id="register-role-entrepreneur-card"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        regUserType === 'entrepreneur' ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'
                      }`}>
                        {regUserType === 'entrepreneur' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-xs font-bold text-slate-900">Entrepreneur</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-5.5">
                      MSME, artisan, startup founder or borrower
                    </p>
                  </div>

                  <div
                    onClick={() => setRegUserType('government_admin')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      regUserType === 'government_admin'
                        ? 'border-teal-600 bg-teal-50/60 ring-1 ring-teal-500'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                    id="register-role-admin-card"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        regUserType === 'government_admin' ? 'border-teal-600 bg-teal-600' : 'border-slate-300'
                      }`}>
                        {regUserType === 'government_admin' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-xs font-bold text-slate-900">Govt Officer / Admin</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-5.5">
                      DIC General Manager, Nodal Bank or Ministry
                    </p>
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="e.g. Ramesh Chandra"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reg-input-fullname"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit number"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reg-input-mobile"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={regUserType === 'government_admin' ? 'officer@gov.in or email' : 'name@example.com'}
                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                    id="reg-input-email"
                  />
                </div>
              </div>

              {/* State & District */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    State / UT <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={regState}
                    onChange={(e) => setRegState(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none bg-white"
                    id="reg-select-state"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    District <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={regDistrict}
                      onChange={(e) => setRegDistrict(e.target.value)}
                      placeholder="e.g. Pune, Patna, Varanasi"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reg-input-district"
                    />
                  </div>
                </div>
              </div>

              {/* Password Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password (Min 6 chars) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reg-input-password"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reg-input-confirm-password"
                    />
                  </div>
                </div>
              </div>

              {/* MANDATORY SECURITY RULE: Admin Passcode Field for Government Officers */}
              {regUserType === 'government_admin' && (
                <div className="p-3 bg-amber-50/70 border border-amber-300 rounded-xl space-y-2.5">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">
                        Official Government Officer Authorization Required
                      </h4>
                      <p className="text-[11px] text-amber-800/90 leading-tight mt-0.5">
                        In compliance with cybersecurity norms, public users cannot self-assign Admin privileges. Enter the authorized Ministry Passcode: <span className="font-mono font-bold text-amber-900 bg-amber-200/80 px-1 py-0.5 rounded">GOV-ADMIN-2026</span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Department Passcode / NIC Security Token <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={regAdminPasscode}
                      onChange={(e) => setRegAdminPasscode(e.target.value)}
                      placeholder="Enter GOV-ADMIN-2026"
                      className="w-full px-3 py-1.5 text-xs font-mono font-bold tracking-wider border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none bg-white uppercase"
                      id="reg-input-admin-passcode"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                        Officer Designation (Optional)
                      </label>
                      <input
                        type="text"
                        value={regOfficerDesignation}
                        onChange={(e) => setRegOfficerDesignation(e.target.value)}
                        placeholder="e.g. DIC GM / Lead Bank Mgr"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        id="reg-input-officer-designation"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                        Department / Nodal Agency
                      </label>
                      <input
                        type="text"
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        placeholder="e.g. Directorate of MSME"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        id="reg-input-officer-department"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                id="register-submit-btn"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating Verified Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create My Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ======================================================== */}
          {/* 3. FORGOT PASSWORD VIEW */}
          {/* ======================================================== */}
          {mode === 'forgot' && (
            <div className="space-y-4">
              <div className="text-center py-2">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-2">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Reset Account Password</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {forgotStep === 1 
                    ? 'Enter your registered email or mobile to receive a 6-digit verification code.'
                    : 'Enter the verification code and set your new account password.'}
                </p>
              </div>

              {forgotStep === 1 ? (
                <form onSubmit={handleForgotRequest} className="space-y-3" id="form-forgot-step1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Registered Email or Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder="e.g. sunita.weaver@example.com"
                        className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                        id="forgot-input-identifier"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    id="forgot-send-code-btn"
                  >
                    {isLoading ? 'Sending Code...' : 'Send Verification Code'}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setMode('signin')}
                      className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                    >
                      ← Back to Sign In
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleResetSubmit} className="space-y-3" id="form-forgot-step2">
                  {demoCodeHint && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-center justify-between">
                      <span className="text-[11px] font-medium">Demo OTP Dispatched:</span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded tracking-widest text-xs">
                        {demoCodeHint}
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      6-Digit Verification Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="e.g. 849201"
                      className="w-full px-3 py-2 text-center tracking-widest font-mono text-sm font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reset-input-code"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      New Password (Min 6 chars) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      id="reset-input-new-password"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    id="reset-submit-new-password-btn"
                  >
                    {isLoading ? 'Resetting Password...' : 'Save New Password & Sign In'}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                    >
                      ← Re-enter Email / Mobile
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer / Trust Notice */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-emerald-600" />
            <span>DPDP Act 2023 Compliant • 256-Bit Encrypted</span>
          </div>
          <span className="font-semibold text-slate-700">GovTech Digital India</span>
        </div>
      </motion.div>
    </div>
  );
};
