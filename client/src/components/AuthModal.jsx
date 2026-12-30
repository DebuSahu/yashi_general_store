import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api';
import GoogleAuthModal, { GoogleGLogo } from './GoogleAuthModal';
import confetti from 'canvas-confetti';

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  onAdminLoginSuccess,
  initialTab = 'user'
}) {

  const [loginType, setLoginType] = useState(initialTab || 'user');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [signingInGoogle, setSigningInGoogle] = useState(false);

  // Admin state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);

  // Error feedback
  const [error, setError] = useState('');

  // Sync initial tab when opened
  useEffect(() => {
    if (isOpen) {
      setLoginType(initialTab || 'user');
      setError('');
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  // Detected previously authenticated account strictly from local session
  const defaultAccount = (() => {
    try {
      const stored = sessionStorage.getItem('gs_user') || localStorage.getItem('gs_user');
      const u = JSON.parse(stored || 'null');
      if (u && u.authProvider === 'google' && u.email) {
        return {
          name: u.name || 'Customer',
          email: u.email,
          initials: (u.name || u.email || 'U').charAt(0).toUpperCase()
        };
      }
    } catch (e) {}
    return null;
  })();

  const handleInstantGoogleSignIn = async (account) => {
    setError('');
    setSigningInGoogle(true);
    try {
      const res = await api.googleLogin({
        email: account.email,
        name: account.name,
        phone: null
      });

      if (res && res.requiresAdminPassword) {
        setGoogleModalOpen(true);
        return;
      }

      if (res && res.success) {
        try {
          confetti({
            particleCount: 35,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        onLoginSuccess(res.user, res.token, res);
        onClose();
      } else {
        setError(res?.error || 'Failed to sign in with Google');
      }
    } catch (err) {
      setError('Connection error: ' + (err?.message || 'unknown error'));
    } finally {
      setSigningInGoogle(false);
    }
  };

  // Admin Login Handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!adminUsername.trim() || !adminPassword) {
      setError('Please enter both admin username and password');
      return;
    }

    setAdminLoading(true);
    try {
      const res = await api.adminLogin(adminUsername.trim(), adminPassword);
      if (res.success && res.token) {
        if (onAdminLoginSuccess) {
          onAdminLoginSuccess(res.user || { username: adminUsername.trim(), role: 'admin' }, res.token);
        }
        onClose();
      } else {
        setError(res.error || 'Invalid admin username or password');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
        <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain border border-linen-200 dark:border-[#24302A] p-5 sm:p-6 animate-in fade-in zoom-in-95 duration-150 transition-colors">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                  loginType === 'admin'
                    ? 'bg-pine-100 dark:bg-pine-950 text-pine-700 dark:text-pine-200'
                    : 'bg-pine-100 dark:bg-pine-950 text-pine-700 dark:text-pine-300'
                }`}
              >
                {loginType === 'admin' ? (
                  <ShieldCheck className="w-5 h-5" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-ink-900 dark:text-white">
                  {loginType === 'admin' ? 'Store Admin Portal' : 'Customer Account'}
                </h3>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1]">
                  {loginType === 'admin'
                    ? 'Manage inventory, radius & deliveries'
                    : '100% Passwordless Gmail Sign In'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-ink-400 hover:text-ink-500 dark:hover:text-linen-50 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Unified Tab Switcher */}
          <div className="flex p-1 bg-linen-100 dark:bg-[#1D2823] rounded-2xl mb-4">
            <button
              type="button"
              onClick={() => {
                setLoginType('user');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
                loginType === 'user'
                  ? 'bg-white dark:bg-[#151E1A] text-pine-800 dark:text-pine-400 shadow-sm'
                  : 'text-ink-500 dark:text-[#9CA6A1] hover:text-ink-900 dark:hover:text-linen-50'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>👤 Customer (Gmail)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginType('admin');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
                loginType === 'admin'
                  ? 'bg-white dark:bg-[#151E1A] text-pine-800 dark:text-pine-300 shadow-sm'
                  : 'text-ink-500 dark:text-[#9CA6A1] hover:text-ink-900 dark:hover:text-linen-50'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>🛡️ Store Admin</span>
            </button>
          </div>

          {/* Error Notification */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 font-bold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: CUSTOMER LOGIN (STRICTLY GMAIL ONLY - NO MOBILE/OTP) */}
          {loginType === 'user' && (
            <div className="space-y-4">
              
              <div className="bg-pine-50 dark:bg-pine-950/40 p-3.5 rounded-2xl border border-pine-200 dark:border-pine-800/60 text-xs text-pine-950 dark:text-pine-200 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-pine-700 shrink-0" />
                  <span>Verified Google Sign-In</span>
                </p>
                <p className="text-[11px] text-pine-800 dark:text-pine-300/80 leading-relaxed">
                  Sign in with your Gmail account to place orders and track deliveries. Your mobile number is only asked when confirming your delivery address.
                </p>
              </div>

              {/* Official Continue with Google Button */}
              <button
                type="button"
                onClick={() => setGoogleModalOpen(true)}
                className="w-full py-3.5 px-4 bg-white dark:bg-[#1D2823] hover:bg-linen-50 dark:hover:bg-[#26342D] text-ink-900 dark:text-white font-bold text-sm rounded-2xl border-2 border-linen-200 dark:border-[#2B3A32] hover:border-pine-600 shadow-sm flex items-center justify-center gap-3 transition active:scale-98 group"
              >
                <GoogleGLogo className="w-5 h-5 shrink-0 group-hover:scale-110 transition-transform" />
                <span>Continue with Google</span>
                <ArrowRight className="w-4 h-4 text-pine-700 ml-auto shrink-0" />
              </button>

              <p className="text-[11px] text-ink-400 dark:text-[#9CA6A1] text-center pt-1">
                Authenticates directly with Google • Real phone or Chrome accounts only
              </p>
            </div>
          )}

          {/* TAB 2: STORE ADMIN LOGIN */}
          {loginType === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              
              {/* Quick 1-Click Demo Fill Banner */}
              <div className="flex items-center justify-between text-[11px] bg-pine-50 dark:bg-pine-950/40 p-2.5 rounded-2xl border border-pine-200 dark:border-pine-800/80">
                <div className="flex items-center gap-1.5 text-pine-900 dark:text-pine-200">
                  <Lock className="w-3.5 h-3.5 text-pine-700 dark:text-pine-300 shrink-0" />
                  <span>Admin: <strong>admin</strong> / <strong>admin123</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAdminUsername('admin');
                    setAdminPassword('admin123');
                  }}
                  className="px-2.5 py-1 bg-pine-700 hover:bg-pine-800 text-white font-bold text-[10px] rounded-xl transition active:scale-95 shadow-sm"
                >
                  Quick Fill
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Admin Username *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-ink-400 pointer-events-none">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Enter admin username (admin)"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-600 font-semibold text-ink-900 dark:text-white placeholder:text-ink-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Admin Password *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-ink-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter secure password (admin123)"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-600 font-semibold text-ink-900 dark:text-white placeholder:text-ink-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-400 hover:text-ink-500 dark:hover:text-linen-50"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={adminLoading || !adminUsername.trim() || !adminPassword}
                className="w-full py-2.5 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-pine-700/20 transition disabled:opacity-50 flex items-center justify-center gap-2 active:scale-98"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{adminLoading ? 'Authenticating Admin...' : 'Sign In as Store Admin'}</span>
              </button>
            </form>
          )}

        </div>
      </div>

      {/* Google Sign-in Account Selector Modal */}
      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        onLoginSuccess={(userData, token, fullRes) => {
          onLoginSuccess(userData, token, fullRes);
          onClose();
        }}
      />
    </>
  );
}
