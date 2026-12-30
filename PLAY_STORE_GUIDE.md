# Yashi General Store — Google Play Store Publishing Guide

This repository now includes a **complete Android Studio / Capacitor project** in [`client/android/`](client/android/) with app ID `com.yashigeneralstore.app`, custom **Yashi Store** launcher icons, adaptive icons, splash screens, GPS location permission for the 5 km delivery check, and a hosted Privacy Policy page.

> **Important:** Google Play requires you to upload and publish the app using **your own Google Play Console Developer account** (\$25 one-time fee). I cannot publish to Play Store directly on your behalf, but everything you need to build and publish is already set up here.

---

## Option 1 — Instant Install Today (No Play Store needed yet!)

Your web app is now a full **Progressive Web App (PWA)**:
1. Open **`https://debusahu.github.io/yashi_general_store/`** in **Chrome on Android** (or **Safari on iPhone**).
2. Tap **Install** on the in-app banner (or Chrome **⋮ → Install app** / Safari **Share → Add to Home Screen**).
3. It installs directly onto the phone's home screen with the **YGS** icon and opens full-screen like a native app!

---

## Option 2 — Download a Ready-to-Install Android `.apk` (No Android Studio needed!)

We added a GitHub Actions workflow at [`.github/workflows/build-android.yml`](.github/workflows/build-android.yml):
1. Push your latest code to the `main` branch on GitHub.
2. Open your repo → **Actions** tab → **Build Android App (APK & AAB)**.
3. Once green, download **`yashi-store-debug-apk`** (`app-debug.apk`) and install it on any Android phone for testing!

---

## Option 3 — Publish to Google Play Store (Official `.aab` Release)

### Step 1: Create your Release Keystore (keep this file safe forever!)
Run once on your computer (Java 17 is already installed on this machine):
```powershell
keytool -genkey -v -keystore yashi-store-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias yashi-store
```
Never commit `*.jks` or keystore passwords to Git!

### Step 2: Build the Signed Android App Bundle (`.aab`) in Android Studio
1. Install **Android Studio** (includes the Android SDK & Gradle toolchain).
2. Rebuild & sync the latest web changes:
   ```powershell
   npm.cmd --prefix client run build
   npx.cmd --prefix client cap sync android
   ```
3. Open the folder `client/android` in **Android Studio**.
4. Wait for Gradle Sync to finish, then go to:
   **Build → Generate Signed App Bundle / APK → Android App Bundle → Select `yashi-store-release.jks` → Release**.
5. Output file: `client/android/app/release/app-release.aab`.

### Step 3: Set up Google Play Console
1. Register at [play.google.com/console](https://play.google.com/console) (\$25 one-time fee).
2. Click **Create app**:
   - **App name:** `Yashi General Store` (or `Yashi Store`)
   - **Default language:** English (India)
   - **App type:** App · Free
3. Upload the generated assets already created for you:
   - **App icon (512×512 PNG):** `client/public/icons/icon-512.png`
   - **Feature graphic (1024×500 PNG):** `client/public/icons/playstore-feature-1024x500.png`
   - **Phone screenshots (2–8 required):** Take screenshots on your phone or Chrome DevTools mobile view (`390×844` / `1080×1920`).
   - **Privacy Policy URL:** `https://debusahu.github.io/yashi_general_store/privacy-policy.html` (already created at `client/public/privacy-policy.html` → synced to `docs/privacy-policy.html`).
4. Complete the **App Content** checklists:
   - **Data safety:** Declare Name, Email (Google Sign-In), Phone number, Address, and Approximate/Precise Location (used only for 5 km delivery check & order delivery; not sold to third parties).
   - **Ads:** No ads.
   - **Content rating:** Everyone (Shopping / Grocery).
   - **Target audience:** General (18+ for ordering).
5. Upload **`app-release.aab`** under **Production** (or **Closed Testing** first if required for new personal Play accounts) and submit for review!

---

## Suggested Play Store Listing Copy

- **Title:** `Yashi General Store`
- **Short description (≤ 80 chars):**
  `Fresh dairy, vegetables, groceries & essentials delivered within 5 km.`
- **Full description:**
  Order fresh daily Amul & Namaste India milk, paneer, butter, dahi, farm-fresh green vegetables, chakki atta, basmati rice, dal, spices, ice creams, stationery, and household essentials from Yashi General Store (Mirpur Cantt, Kanpur).

  Features:
  • Fast 15–30 min doorstep delivery strictly within 5 km
  • Free local delivery (minimum order ₹100)
  • Easy GPS delivery zone check
  • Promo codes, festival deals & instant savings
  • Live order tracking, wishlist & 1-tap reordering
  • Cash on Delivery & UPI on delivery
  • Secure Google Sign-In & downloadable PDF invoices

---

## Updating Your Android App Later

Whenever you change the UI or products:
```powershell
npm.cmd --prefix client run build
npx.cmd --prefix client cap sync android
```
Then bump `versionCode` and `versionName` inside `client/android/app/build.gradle`, rebuild the `.aab`, and upload it as a new release in Google Play Console.

## Optional: Hosting Live Backend API for Mobile App

Note: By default, the static GitHub Pages/Capacitor build falls back to `defaultData.json` + local device storage when no backend API is reachable. To connect live orders across all customer phones and your Admin Portal, deploy `server/` (see `render.yaml` / `README.md`) and set `VITE_API_BASE=https://your-server.onrender.com/api` before building the client and syncing Android!
