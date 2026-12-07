/**
 * The Android app offered in the "Download the App" section (README → Android app download).
 *
 * The APK is served by Firebase Hosting from `public/downloads/` (same origin, so the CSP needs no
 * change). It is not committed: copy the release build to `public/<file>` before `npm run build`.
 * An empty `version` keeps the section up with a "coming soon" toast on the button. With a version set, the build fails if the file is missing,
 * so a deploy from a fresh checkout can't ship a dead download link.
 */
export const androidApp = {
  /** Path under public/, also the download URL. Keep it stable so shared links keep working. */
  file: "downloads/carvolf-garage.apk",
  /** The app's versionName, e.g. "1.0.0". Empty: the button shows "coming soon" instead of downloading. */
  version: "",
  /** Lowest Android version the APK installs on (its minSdk), shown to visitors. */
  minAndroid: "8.0",
} as const;
