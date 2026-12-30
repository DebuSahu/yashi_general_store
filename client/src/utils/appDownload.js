// Direct public download URL for the signed Android APK published by GitHub Actions Releases.
// Always resolves to the newest published version with no login required.
export const ANDROID_APK_URL =
  'https://github.com/DebuSahu/yashi_general_store/releases/latest/download/yashi-general-store.apk';

export const ANDROID_APK_FILENAME = 'yashi-general-store.apk';

export function isNativeAndroidApp() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function isIOSDevice() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator?.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua);
}
