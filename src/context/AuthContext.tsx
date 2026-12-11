import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { AuthUser, UserRole, EntrepreneurProfile, SavedApplication } from '../types';

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword?: string;
  state: string;
  district: string;
  userType: UserRole;
  adminPasscode?: string;
  officerDesignation?: string;
  department?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  role: UserRole;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isEntrepreneur: boolean;
  isLoading: boolean;
  savedApplications: SavedApplication[];
  
  // Auth actions
  login: (identifier: string, password: string) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  logout: () => Promise<void>;
  forgotPassword: (identifier: string) => Promise<{ success: boolean; message: string; demoCode?: string; maskedEmail?: string }>;
  resetPassword: (email: string, code: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  updateUserProfile: (data: { fullName?: string; mobile?: string; state?: string; district?: string; profile?: Partial<EntrepreneurProfile> }) => Promise<{ success: boolean; message: string }>;
  saveApplicationProgress: (app: Partial<SavedApplication>) => Promise<{ success: boolean; message: string; applications?: SavedApplication[] }>;
  
  // Modal controllers
  isAuthModalOpen: boolean;
  authModalMode: 'signin' | 'register' | 'forgot';
  authModalInitialRole: UserRole;
  openAuthModal: (mode?: 'signin' | 'register' | 'forgot', initialRole?: UserRole) => void;
  closeAuthModal: () => void;
  
  // Quick Switch for testing / authorized testing personas
  loginAsDemoAdmin: () => Promise<void>;
  loginAsDemoEntrepreneur: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'udyamsetu_auth_token';
const AUTH_USER_KEY = 'udyamsetu_auth_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const [savedApplications, setSavedApplications] = useState<SavedApplication[]>(() => {
    return user?.savedApplications || [];
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | 'forgot'>('signin');
  const [authModalInitialRole, setAuthModalInitialRole] = useState<UserRole>('entrepreneur');

  const openAuthModal = useCallback((mode: 'signin' | 'register' | 'forgot' = 'signin', initialRole: UserRole = 'entrepreneur') => {
    setAuthModalMode(mode);
    setAuthModalInitialRole(initialRole);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  // Sync token and user to localStorage
  const saveSession = useCallback((newToken: string, newUser: AuthUser) => {
    setToken(newToken);
    setUser(newUser);
    if (newUser.savedApplications) {
      setSavedApplications(newUser.savedApplications);
    }
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, newToken);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
    } catch (e) {
      console.warn('Storage save failed:', e);
    }
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    setSavedApplications([]);
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    } catch (e) {
      console.warn('Storage clear failed:', e);
    }
  }, []);

  // Validate session on mount
  useEffect(() => {
    let isMounted = true;
    const verifySession = async () => {
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success && data.user) {
          if (isMounted) {
            const fullUser: AuthUser = {
              ...data.user,
              profile: data.profile || data.user.profile,
              savedApplications: data.savedApplications || data.user.savedApplications || []
            };
            setUser(fullUser);
            if (data.savedApplications) {
              setSavedApplications(data.savedApplications);
            }
            try {
              localStorage.setItem(AUTH_USER_KEY, JSON.stringify(fullUser));
            } catch {
              // ignore
            }
          }
        } else {
          // Token invalid or expired
          if (isMounted) clearSession();
        }
      } catch (err) {
        console.warn('Session verification error:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, [token, clearSession]);

  // LOGIN
  const login = async (identifier: string, password: string): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifier, password })
      });
      const data = await res.json();
      if (data.success && data.token && data.user) {
        const fullUser: AuthUser = {
          ...data.user,
          profile: data.profile || data.user.profile,
          savedApplications: data.savedApplications || data.user.savedApplications || []
        };
        saveSession(data.token, fullUser);
        return { success: true, message: data.message || 'Login successful', user: fullUser };
      }
      return { success: false, message: data.message || 'Invalid credentials' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error during login' };
    }
  };

  // REGISTER
  const register = async (payload: RegisterPayload): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.token && data.user) {
        const fullUser: AuthUser = {
          ...data.user,
          profile: data.profile || data.user.profile,
          savedApplications: data.savedApplications || data.user.savedApplications || []
        };
        saveSession(data.token, fullUser);
        return { success: true, message: data.message || 'Account created successfully', user: fullUser };
      }
      return { success: false, message: data.message || 'Registration failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error during registration' };
    }
  };

  // LOGOUT
  const logout = async (): Promise<void> => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch {
        // ignore
      }
    }
    clearSession();
  };

  // FORGOT PASSWORD
  const forgotPassword = async (identifier: string): Promise<{ success: boolean; message: string; demoCode?: string; maskedEmail?: string }> => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifier })
      });
      const data = await res.json();
      return {
        success: Boolean(data.success),
        message: data.message || 'Reset request processed',
        demoCode: data.demoResetCode,
        maskedEmail: data.maskedEmail
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error processing forgot password' };
    }
  };

  // RESET PASSWORD
  const resetPassword = async (email: string, code: string, newPass: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword: newPass })
      });
      const data = await res.json();
      return {
        success: Boolean(data.success),
        message: data.message || 'Password reset processed'
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error resetting password' };
    }
  };

  // UPDATE USER PROFILE
  const updateUserProfile = async (data: { fullName?: string; mobile?: string; state?: string; district?: string; profile?: Partial<EntrepreneurProfile> }): Promise<{ success: boolean; message: string }> => {
    if (!token) {
      return { success: false, message: 'Authentication required' };
    }
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (resData.success && resData.user) {
        const mergedUser = { ...user, ...resData.user, profile: resData.profile };
        setUser(mergedUser);
        try {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(mergedUser));
        } catch {
          // ignore
        }
        return { success: true, message: resData.message || 'Profile updated successfully' };
      }
      return { success: false, message: resData.message || 'Profile update failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error updating profile' };
    }
  };

  // SAVE APPLICATION PROGRESS
  const saveApplicationProgress = async (app: Partial<SavedApplication>): Promise<{ success: boolean; message: string; applications?: SavedApplication[] }> => {
    if (!token) {
      return { success: false, message: 'Authentication required' };
    }
    try {
      const res = await fetch('/api/auth/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(app)
      });
      const data = await res.json();
      if (data.success && data.applications) {
        setSavedApplications(data.applications);
        if (user) {
          const updatedUser = { ...user, savedApplications: data.applications };
          setUser(updatedUser);
          try {
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
          } catch {
            // ignore
          }
        }
        return { success: true, message: data.message || 'Application progress saved', applications: data.applications };
      }
      return { success: false, message: data.message || 'Failed to save application' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error saving application' };
    }
  };

  // DEMO SHORTCUTS FOR SMOOTH EVALUATION
  const loginAsDemoAdmin = async () => {
    await login('admin@udyamsetu.gov.in', 'Admin@2026');
  };

  const loginAsDemoEntrepreneur = async () => {
    await login('sunita.weaver@example.com', 'Udyam@2026');
  };

  const currentRole: UserRole = user ? user.role : 'entrepreneur';
  const isAdmin = currentRole === 'government_admin';
  const isEntrepreneur = currentRole === 'entrepreneur';
  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: currentRole,
        isAuthenticated,
        isAdmin,
        isEntrepreneur,
        isLoading,
        savedApplications,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateUserProfile,
        saveApplicationProgress,
        isAuthModalOpen,
        authModalMode,
        authModalInitialRole,
        openAuthModal,
        closeAuthModal,
        loginAsDemoAdmin,
        loginAsDemoEntrepreneur
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
