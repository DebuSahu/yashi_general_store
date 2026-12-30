// Public GitHub Release fallback URL (always points to newest signed Android APK)
export const ANDROID_APK_RELEASE_URL =
  'https://github.com/DebuSahu/yashi_general_store/releases/latest/download/yashi-general-store.apk';

export const ANDROID_APK_FILENAME = 'yashi-general-store.apk';

// Use same-origin URL on GitHub Pages so clicking Download stays on the store page
// with zero redirect to github.com and no blank screen.
export const ANDROID_APK_URL =
  typeof window !== 'undefined' && window.location.hostname.includes('github.io')
    ? './yashi-general-store.apk'
    : ANDROID_APK_RELEASE_URL;

export function isNativeAndroidApp() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function isIOSDevice() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator?.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua);
}
