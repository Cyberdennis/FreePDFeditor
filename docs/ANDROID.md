# Android App Setup

FreePDFEditor uses Capacitor for Android. The Android project lives in `android/` inside the same
repository as the web app.

## Why Same Project?

Keeping Android in this repository lets the website and Android app share one codebase. The Android
folder is a native shell around the deployed FreePDFEditor web app.

## First-Time Setup

Install Android Studio, then install:

- Android SDK
- Android SDK Platform Tools
- Android Emulator, if you want to test locally

## Generate or Sync Android

Use your deployed website URL:

```bash
CAPACITOR_SERVER_URL=https://your-live-site.com npm run android:sync
```

If `android/` does not exist yet:

```bash
npm run android:add
CAPACITOR_SERVER_URL=https://your-live-site.com npm run android:sync
```

Open Android Studio:

```bash
npm run android:open
```

## Local Development

Run the web app:

```bash
npm run dev
```

Then sync Android to the local development URL:

```bash
CAPACITOR_SERVER_URL=http://10.0.2.2:3000 npm run android:sync
```

`10.0.2.2` points from the Android emulator to your Mac.

## Production Notes

- Use HTTPS for `CAPACITOR_SERVER_URL`.
- Keep the deployed website fast and mobile responsive.
- For Android ads, use AdMob rather than website ad scripts.
- Office conversions require a backend with LibreOffice. Browser PDF editing and image/TXT
  conversion work through the web app.
