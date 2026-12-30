import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X, Share } from 'lucide-react';

// Shared install prompt controller hook
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true ||
      Boolean(window.Capacitor?.isNativePlatform?.());
    setIsInstalled(standalone);

    const ua = window.navigator?.userAgent || '';
    setIsIOS(/iPhone|iPad|iPod/i.test(ua) && !standalone);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { canInstallNative: Boolean(deferredPrompt), isInstalled, isIOS, triggerInstall };
}

export default function InstallAppBanner({ onShowGuide }) {
  const { canInstallNative, isInstalled, isIOS, triggerInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('ygs_install_dismissed') === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled || dismissed) return null;
  if (!canInstallNative && !isIOS) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('ygs_install_dismissed', '1');
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 md:hidden">
      <div className="bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] rounded-2xl p-3 flex items-center gap-3 shadow-sm">
        <img
          src="./icons/icon-192.png"
          alt="Yashi Store App"
          className="w-10 h-10 rounded-xl shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-ink-900 dark:text-linen-50 leading-tight truncate">
            Get the Yashi Store app
          </p>
          <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] truncate mt-0.5">
            {isIOS
              ? 'Tap Share, then “Add to Home Screen”'
              : 'Faster ordering · Works right from your home screen'}
          </p>
        </div>

        {canInstallNative ? (
          <button
            type="button"
            onClick={triggerInstall}
            className="h-8 px-3 rounded-full bg-pine-700 hover:bg-pine-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onShowGuide}
            className="h-8 px-3 rounded-full bg-pine-50 dark:bg-pine-900/40 text-pine-800 dark:text-pine-300 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            {isIOS ? <Share className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
            <span>How</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-white shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
