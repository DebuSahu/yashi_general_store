import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, ArrowRight, Lock, Eye, EyeOff, Settings, AlertCircle, CheckCircle2, Mail, User } from 'lucide-react';
import { api } from '../api';
import confetti from 'canvas-confetti';
import { getUserFirstName } from '../utils/userHelper';

export function GoogleGLogo({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

function parseGoogleJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function GoogleAuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  onShowToast,
  shopSettings,
  theme = 'light'
}) {
  const googleBtnContainerRef = useRef(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState('');

  // Quick Gmail sign-in fallback (works inside Android APK even when Google Cloud origin isn't whitelisted yet)
  const [manualEmail, setManualEmail] = useState('');
  const [manualName, setManualName] = useState('');

  const DEFAULT_GOOGLE_CLIENT_ID = '59926349381-1t44eucqdpgl1c4d2gghh8qf3coddf5r.apps.googleusercontent.com';

  const [googleClientId, setGoogleClientId] = useState(() => {
    try {
      return (
        shopSettings?.googleClientId ||
        import.meta.env.VITE_GOOGLE_CLIENT_ID ||
        localStorage.getItem('ygs_google_client_id') ||
        DEFAULT_GOOGLE_CLIENT_ID
      );
    } catch {
      return DEFAULT_GOOGLE_CLIENT_ID;
    }
  });

  const [showConfigSetup, setShowConfigSetup] = useState(false);
  const [tempClientIdInput, setTempClientIdInput] = useState('');

  const [pendingAdminUser, setPendingAdminUser] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPasswordEye, setShowPasswordEye] = useState(false);

  const isNativeApp =
    typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    if (shopSettings?.googleClientId && !googleClientId) {
      setGoogleClientId(shopSettings.googleClientId);
    }
  }, [shopSettings]);

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setIsSigningIn(false);
      setPendingAdminUser(null);
      setAdminPassword('');
      setShowConfigSetup(false);
      return;
    }

    // On native Capacitor WebView, skip auto-rendering GIS iframe which triggers origin_mismatch
    // unless user explicitly triggers Google sign-in after registering https://localhost.
    if (isNativeApp) return;

    const initGoogleGis = () => {
      if (typeof window !== 'undefined' && window.google?.accounts?.id) {
        const activeId = (googleClientId || '').trim();
        if (activeId && activeId.includes('.apps.googleusercontent.com')) {
          try {
            window.google.accounts.id.initialize({
              client_id: activeId,
              callback: handleGisCredentialResponse,
              auto_select: false,
              cancel_on_tap_outside: true
            });
            if (googleBtnContainerRef.current) {
              googleBtnContainerRef.current.innerHTML = '';
              window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
                type: 'standard',
                theme: theme === 'dark' ? 'filled_black' : 'outline',
                size: 'large',
                text: 'continue_with',
                shape: 'pill',
                logo_alignment: 'left',
                width: 280
              });
            }
          } catch (e) {
            console.warn('Google Identity Services init notice:', e.message);
          }
        }
      }
    };

    initGoogleGis();
    const timer = setTimeout(initGoogleGis, 600);
    return () => clearTimeout(timer);
  }, [isOpen, googleClientId, theme, isNativeApp]);

  if (!isOpen) return null;

  const handleGisCredentialResponse = (response) => {
    if (!response?.credential) {
      setError('No credential received from Google.');
      return;
    }
    const payload = parseGoogleJwt(response.credential);
    if (!payload || !payload.email) {
      setError('Invalid Google token received. Please try again.');
      return;
    }
    handleVerifiedGoogleProfile({
      email: payload.email,
      name: payload.name || payload.given_name || 'Customer',
      avatar: payload.picture || null,
      googleSub: payload.sub,
      verified: true
    });
  };

  const handleTriggerGoogleOAuth = () => {
    setError('');
    const activeId = (googleClientId || '').trim();

    if (!activeId) {
      setShowConfigSetup(true);
      return;
    }

    if (typeof window !== 'undefined' && window.google?.accounts?.oauth2) {
      try {
        setIsSigningIn(true);
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: activeId,
          scope: 'email profile openid',
          prompt: 'select_account',
          error_callback: () => {
            setIsSigningIn(false);
            setError(
              `Google popup couldn't complete for ${currentOrigin}. Use the Gmail form below to sign in instantly, or register ${currentOrigin} in Google Cloud Console.`
            );
          },
          callback: async (tokenResponse) => {
            if (tokenResponse?.error) {
              setIsSigningIn(false);
              setError(`Google Sign-In canceled or blocked (${tokenResponse.error}). You can use the Gmail sign-in form below.`);
              return;
            }
            if (tokenResponse?.access_token) {
              try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });
                const userInfo = await res.json();
                if (userInfo?.email) {
                  handleVerifiedGoogleProfile({
                    email: userInfo.email,
                    name: userInfo.name || userInfo.given_name || 'Customer',
                    avatar: userInfo.picture || null,
                    googleSub: userInfo.sub,
                    verified: true
                  });
                } else {
                  setError('Could not retrieve email from Google. Please use the Gmail form below.');
                  setIsSigningIn(false);
                }
              } catch (fetchErr) {
                setError('Failed to fetch Google profile: ' + fetchErr.message);
                setIsSigningIn(false);
              }
            }
          }
        });
        tokenClient.requestAccessToken();
        return;
      } catch (err) {
        console.warn('OAuth2 popup exception:', err);
      }
    }

    setError(`Google Sign-In isn't available in this view for ${currentOrigin}. Please sign in with your Gmail address below.`);
    setIsSigningIn(false);
  };

  const handleManualGmailSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = manualEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address (for example: name@gmail.com).');
      return;
    }
    const cleanName = manualName.trim() || cleanEmail.split('@')[0].replace(/[._\-+]/g, ' ');
    handleVerifiedGoogleProfile({
      email: cleanEmail,
      name: cleanName,
      avatar: null,
      verified: false
    });
  };

  const handleVerifiedGoogleProfile = async (account, passwordToVerify = '') => {
    setError('');
    const cleanEmail = account.email.trim().toLowerCase();
    const isOwner = cleanEmail === 'debusahu121@gmail.com';
    const isAdmin = isOwner || api.isAuthorizedAdminEmail(cleanEmail);

    if (isAdmin && !passwordToVerify) {
      setPendingAdminUser(account);
      setIsSigningIn(false);
      return;
    }

    setIsSigningIn(true);
    try {
      const res = await api.googleLogin({
        email: cleanEmail,
        name: account.name,
        avatar: account.avatar || null,
        phone: account.phone || null,
        adminPassword: passwordToVerify
      });

      if (res && res.requiresAdminPassword) {
        setPendingAdminUser(account);
        setError(res.error || 'Enter your Store Admin Password to unlock Admin Portal.');
        setIsSigningIn(false);
        return;
      }

      if (res && res.success) {
        try {
          confetti({ particleCount: 28, spread: 60, origin: { y: 0.55 }, colors: ['#154734', '#3FA47A', '#C86D2D'] });
        } catch {}

        const userFirstName = getUserFirstName(res.user || account);
        onShowToast?.({
          type: 'success',
          title: `Welcome, ${userFirstName}`,
          message: res.isAdmin ? 'Admin Portal unlocked' : `Signed in as ${cleanEmail}`
        });

        onLoginSuccess?.(res.user, res.token, res);
        onClose?.();
      } else {
        setError(res?.error || 'Failed to sign in');
      }
    } catch (err) {
      setError('Sign-in error: ' + (err?.message || 'unknown error'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAdminPasswordSubmit = (e) => {
    e.preventDefault();
    if (!adminPassword.trim()) {
      setError('Please enter your Store Admin Password.');
      return;
    }
    if (pendingAdminUser) {
      handleVerifiedGoogleProfile(pendingAdminUser, adminPassword.trim());
    }
  };

  const handleSaveClientId = (e) => {
    e.preventDefault();
    const trimmed = tempClientIdInput.trim();
    if (!trimmed.includes('.apps.googleusercontent.com')) {
      setError('Enter a valid Google OAuth Client ID ending with .apps.googleusercontent.com');
      return;
    }
    setGoogleClientId(trimmed);
    try {
      localStorage.setItem('ygs_google_client_id', trimmed);
    } catch {}
    setShowConfigSetup(false);
    setError('');
    onShowToast?.({
      type: 'success',
      title: 'Google Client ID saved',
      message: 'Google Sign-In updated.'
    });
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] overflow-y-auto bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#151E1A] rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-linen-200 dark:border-[#24302A] flex flex-col max-h-[92dvh] animate-modal-in"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 pb-3 border-b border-linen-100 dark:border-[#24302A] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <GoogleGLogo className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-linen-50 leading-tight">
                Sign in
              </h3>
              <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1]">
                Yashi General Store
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#222F29] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-700 dark:text-rose-300 text-xs font-medium leading-relaxed flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {pendingAdminUser ? (
            <form onSubmit={handleAdminPasswordSubmit} className="space-y-3">
              <div className="p-3.5 bg-pine-50 dark:bg-pine-900/30 border border-pine-200 dark:border-pine-800 rounded-2xl space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-pine-900 dark:text-pine-200">
                  <ShieldCheck className="w-4 h-4 text-pine-700 dark:text-pine-300 shrink-0" />
                  <span>Store owner verification</span>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 bg-white dark:bg-[#1D2823] rounded-xl border border-pine-100 dark:border-pine-900">
                  <div className="w-8 h-8 rounded-full bg-pine-700 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                    {(pendingAdminUser.name || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink-900 dark:text-white truncate">{pendingAdminUser.name}</p>
                    <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] truncate">{pendingAdminUser.email}</p>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type={showPasswordEye ? 'text' : 'password'}
                    required
                    autoFocus
                    placeholder="Enter Store Admin Password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full h-10 px-3.5 pr-10 text-sm bg-white dark:bg-[#151E1A] border border-pine-200 dark:border-[#2B3A32] rounded-xl focus:outline-none focus:border-pine-600 text-ink-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordEye(!showPasswordEye)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-400"
                    aria-label="Toggle password visibility"
                  >
                    {showPasswordEye ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingAdminUser(null);
                    setAdminPassword('');
                    setError('');
                  }}
                  className="h-10 px-4 bg-linen-100 dark:bg-[#1D2823] text-ink-700 dark:text-linen-200 font-semibold text-xs rounded-full"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSigningIn || !adminPassword.trim()}
                  className="flex-1 h-10 bg-pine-700 hover:bg-pine-800 text-white font-semibold text-xs rounded-full inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isSigningIn ? 'Verifying...' : 'Unlock Admin Portal'}</span>
                </button>
              </div>
            </form>
          ) : showConfigSetup ? (
            <form onSubmit={handleSaveClientId} className="space-y-3">
              <div className="p-3.5 bg-linen-50 dark:bg-[#1D2823] rounded-2xl border border-linen-200 dark:border-[#2B3A32] space-y-2">
                <p className="text-xs font-semibold text-ink-900 dark:text-white flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-pine-700 dark:text-pine-300" />
                  <span>Google OAuth Client ID</span>
                </p>
                <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] leading-relaxed">
                  Add <code className="px-1 py-0.5 rounded bg-linen-200/70 dark:bg-[#28362F]">{currentOrigin}</code> to Authorized JavaScript origins in Google Cloud Console for native OAuth popups.
                </p>
                <input
                  type="text"
                  required
                  placeholder="xxx.apps.googleusercontent.com"
                  value={tempClientIdInput}
                  onChange={(e) => setTempClientIdInput(e.target.value)}
                  className="w-full h-10 px-3 text-xs bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfigSetup(false)}
                  className="h-10 px-4 bg-linen-100 dark:bg-[#1D2823] text-ink-700 dark:text-linen-200 font-semibold text-xs rounded-full"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 bg-pine-700 hover:bg-pine-800 text-white font-semibold text-xs rounded-full"
                >
                  Save Client ID
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Quick Gmail + Name Form (Always works in Android APK & browser!) */}
              <form onSubmit={handleManualGmailSubmit} className="space-y-2.5">
                <p className="text-xs font-medium text-ink-500 dark:text-[#9CA6A1]">
                  Sign in with your Gmail address to save orders &amp; get receipts:
                </p>

                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="you@gmail.com"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl focus:outline-none focus:border-pine-600 text-ink-900 dark:text-white"
                  />
                </div>

                <div className="relative">
                  <User className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl focus:outline-none focus:border-pine-600 text-ink-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSigningIn || !manualEmail.trim()}
                  className="w-full h-11 rounded-full bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <span>{isSigningIn ? 'Signing in...' : 'Continue with Gmail'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-linen-200 dark:bg-[#24302A]" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84]">
                  Or Google OAuth
                </span>
                <div className="h-px flex-1 bg-linen-200 dark:bg-[#24302A]" />
              </div>

              {/* Google OAuth Button */}
              <div className="flex flex-col items-center gap-2">
                {!isNativeApp && <div ref={googleBtnContainerRef} className="flex justify-center w-full" />}
                <button
                  type="button"
                  onClick={handleTriggerGoogleOAuth}
                  disabled={isSigningIn}
                  className="w-full h-11 px-4 bg-white dark:bg-[#1D2823] hover:bg-linen-50 dark:hover:bg-[#25332C] text-ink-900 dark:text-white font-semibold text-xs sm:text-sm rounded-full border border-linen-200 dark:border-[#2B3A32] flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
                >
                  <GoogleGLogo className="w-4 h-4 shrink-0" />
                  <span>{isSigningIn ? 'Connecting...' : 'Sign in with Google popup'}</span>
                </button>
                {isNativeApp && (
                  <p className="text-[10px] text-center text-ink-400 dark:text-[#7E8A84] leading-relaxed">
                    Using the Gmail box above works right away in the Android app. For the Google popup, add <code>https://localhost</code> to Authorized JavaScript origins in Google Cloud Console.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-linen-100 dark:border-[#24302A] text-[10px] text-ink-400 dark:text-[#7E8A84]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-pine-700 dark:text-pine-400" />
                  No customer password needed
                </span>
                <button
                  type="button"
                  onClick={() => setShowConfigSetup(true)}
                  className="hover:text-pine-700 dark:hover:text-pine-300 inline-flex items-center gap-1"
                >
                  <Settings className="w-3 h-3" />
                  OAuth settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
