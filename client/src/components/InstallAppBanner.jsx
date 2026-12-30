import React, { useEffect, useState } from 'react';
import { Download, X, Share } from 'lucide-react';
import { ANDROID_APK_URL, ANDROID_APK_FILENAME, isNativeAndroidApp, isIOSDevice } from '../utils/appDownload';

// Shared install prompt controller hook
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true ||
      isNativeAndroidApp();
    setIsInstalled(standalone);
    setIsIOS(isIOSDevice() && !standalone);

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

export default function InstallAppBanner({ onShowGuide, onApkDownload }) {
  const { isInstalled, isIOS } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('ygs_install_dismissed') === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('ygs_install_dismissed', '1');
    } catch {}
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 md:hidden">
      <div className="w-full max-w-full overflow-hidden bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] rounded-2xl p-2.5 flex items-center gap-2 shadow-sm">
        <img
          src="./icons/icon-192.png"
          alt="Yashi Store App"
          className="w-9 h-9 rounded-xl shrink-0"
        />

        <div
          role="button"
          tabIndex={0}
          onClick={onShowGuide}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onShowGuide?.();
            }
          }}
          className="min-w-0 flex-1 overflow-hidden text-left cursor-pointer"
        >
          <p className="text-xs font-semibold text-ink-900 dark:text-linen-50 leading-tight truncate">
            Yashi Store App
          </p>
          <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] leading-tight truncate mt-0.5">
            {isIOS ? 'Add to Home Screen' : 'Direct Android APK'}
          </p>
        </div>

        {isIOS ? (
          <button
            type="button"
            onClick={onShowGuide}
            className="h-8 px-2.5 rounded-full bg-pine-50 dark:bg-pine-900/40 text-pine-800 dark:text-pine-300 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <Share className="w-3 h-3 shrink-0" />
            <span>How</span>
          </button>
        ) : (
          <a
            href={ANDROID_APK_URL}
            download={ANDROID_APK_FILENAME}
            onClick={() => onApkDownload?.()}
            className="h-8 px-2.5 rounded-full bg-pine-700 hover:bg-pine-800 active:scale-95 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap transition-transform"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Download</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="w-7 h-7 rounded-full flex items-center justify-center text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] shrink-0 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
