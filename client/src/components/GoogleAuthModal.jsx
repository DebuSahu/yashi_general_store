import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../api';
import { registerBackHandler } from '../utils/backHandler';
import { useScrollLock } from '../utils/scrollLock';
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

  const DEFAULT_GOOGLE_CLIENT_ID = '59926349381-1t44eucqdpgl1c4d2gghh8qf3coddf5r.apps.googleusercontent.com';

  const googleClientId =
    shopSettings?.googleClientId ||
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    (() => {
      try {
        return localStorage.getItem('ygs_google_client_id') || '';
      } catch {
        return '';
      }
    })() ||
    DEFAULT_GOOGLE_CLIENT_ID;

  const [pendingAdminUser, setPendingAdminUser] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPasswordEye, setShowPasswordEye] = useState(false);

  const isNativeApp =
    typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
  const hasNativeGooglePlugin =
    isNativeApp && Boolean(window.Capacitor?.Plugins?.NativeGoogleAuth?.signIn);

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setIsSigningIn(false);
      setPendingAdminUser(null);
      setAdminPassword('');
      return;
    }

    const unregisterBack = registerBackHandler(() => {
      if (pendingAdminUser) {
        setPendingAdminUser(null);
        setAdminPassword('');
        setError('');
        return true;
      }
      onClose?.();
      return true;
    });

    // Native Android app uses the native Google Account Picker — never render web GIS iframe
    if (isNativeApp) return unregisterBack;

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
    return () => {
      clearTimeout(timer);
      unregisterBack();
    };
  }, [isOpen, googleClientId, theme, isNativeApp, pendingAdminUser]);

  if (!isOpen) return null;

  const handleGisCredentialResponse = (response) => {
    if (!response?.credential) {
      setError('No credential received from Google. Please try again.');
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

  // Native Android Google Sign-In (stays 100% INSIDE the app — never opens Chrome!)
  const handleNativeGoogleSignIn = async () => {
    setError('');
    setIsSigningIn(true);
    try {
      const account = await window.Capacitor.Plugins.NativeGoogleAuth.signIn({
        serverClientId: (googleClientId || '').trim()
      });

      if (!account?.email) {
        setError('Could not retrieve your Gmail address from Google.');
        setIsSigningIn(false);
        return;
      }

      await handleVerifiedGoogleProfile({
        email: account.email,
        name: account.name || 'Customer',
        avatar: account.avatar || null,
        googleSub: account.googleSub || null,
        idToken: account.idToken || null,
        verified: true
      });
    } catch (err) {
      const code = String(err?.code || '');
      const msg = err?.message || 'Google Sign-In failed.';
      // Silent cancel if user simply dismissed the Android account chooser
      if (code === '12501') {
        setError('');
      } else {
        setError(msg);
      }
      setIsSigningIn(false);
    }
  };

  // Trigger Google Sign-In (Native picker on Android, GIS/OAuth popup on Web)
  const handleTriggerGoogleSignIn = () => {
    if (hasNativeGooglePlugin) {
      handleNativeGoogleSignIn();
      return;
    }

    if (isNativeApp) {
      setError('Please install the latest v1.2.0 Android APK so native Google Sign-In is available.');
      return;
    }

    setError('');
    const activeId = (googleClientId || '').trim();
    if (!activeId) {
      setError('Google OAuth Client ID is not configured.');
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
            setError('Google Sign-In popup was closed or blocked. Please allow popups and try again.');
          },
          callback: async (tokenResponse) => {
            if (tokenResponse?.error) {
              setIsSigningIn(false);
              setError(`Google Sign-In could not complete (${tokenResponse.error}).`);
              return;
            }
            if (tokenResponse?.access_token) {
              try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });
                const userInfo = await res.json();
                if (userInfo?.email) {
                  await handleVerifiedGoogleProfile({
                    email: userInfo.email,
                    name: userInfo.name || userInfo.given_name || 'Customer',
                    avatar: userInfo.picture || null,
                    googleSub: userInfo.sub,
                    verified: true
                  });
                } else {
                  setError('Could not retrieve your Gmail address from Google.');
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

    setError('Google Sign-In is still loading. Please try again in a moment.');
    setIsSigningIn(false);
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
        setError(res?.error || 'Failed to sign in with Google');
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

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] overflow-hidden overscroll-contain bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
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
                Sign in with Google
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

        {/* Body */}
        <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 overflow-y-auto overscroll-contain">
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
                  {pendingAdminUser.avatar ? (
                    <img src={pendingAdminUser.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-pine-700 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                      {(pendingAdminUser.name || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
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
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-1.5 pt-1">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] flex items-center justify-center">
                  <GoogleGLogo className="w-8 h-8" />
                </div>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] max-w-xs mx-auto leading-relaxed pt-1">
                  {isNativeApp
                    ? 'Choose your Google account right inside the app to order and track deliveries.'
                    : 'Sign in with your verified Google account to place orders and track deliveries.'}
                </p>
              </div>

              <div className="flex flex-col items-center gap-2.5">
                {!isNativeApp && <div ref={googleBtnContainerRef} className="flex justify-center w-full" />}
                <button
                  type="button"
                  onClick={handleTriggerGoogleSignIn}
                  disabled={isSigningIn}
                  className="w-full h-12 px-5 bg-white dark:bg-[#1D2823] hover:bg-linen-50 dark:hover:bg-[#25332C] text-ink-900 dark:text-white font-semibold text-sm rounded-full border-2 border-linen-200 dark:border-[#2B3A32] hover:border-pine-600 flex items-center justify-center gap-3 transition-colors disabled:opacity-50 shadow-sm"
                >
                  <GoogleGLogo className="w-5 h-5 shrink-0" />
                  <span>{isSigningIn ? 'Opening Google...' : 'Continue with Google'}</span>
                  <ArrowRight className="w-4 h-4 text-pine-700 dark:text-pine-400 ml-auto shrink-0" />
                </button>
              </div>

              <div className="p-3.5 bg-linen-50 dark:bg-[#1D2823] rounded-2xl border border-linen-200 dark:border-[#2B3A32] space-y-1.5 text-[11px] text-ink-500 dark:text-[#9CA6A1]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 shrink-0" />
                  <span>Verified Gmail sign-in only</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 shrink-0" />
                  <span>{isNativeApp ? 'Stays inside the app (no Chrome redirect)' : 'Instant account selection with Google'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 shrink-0" />
                  <span>Saves your order history &amp; PDF receipts</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
