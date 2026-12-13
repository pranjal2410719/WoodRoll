# CrewBook — React Native (Expo) mobile app

Native port of the CrewBook web app (repo root `src/`). All data stays on the
device (AsyncStorage) — there is no server and no sync with the web app's
localStorage.

## Run / validate

```bash
cd mobile
npm install
npm run typecheck        # tsc --noEmit
npm run doctor           # expo-doctor (20/20 expected)
npm run export:android   # proves the full Metro bundle + assets resolve
npx expo start           # dev server (Expo Go / dev build)
```

Local release APK (debug-signed template key — for testing only):

```bash
npx expo prebuild --platform android --clean   # if android/ is missing/stale
./gradlew -p android assembleRelease           # -> android/app/build/outputs/apk/release/app-release.apk
```

## OTA updates (EAS Update — not App Center, which was retired 2025-03-31)

Updates are checked automatically on launch (`updates.checkAutomatically:
"ON_LOAD"` in `app.json`), downloaded in the background, and applied on the
next cold start. No code in the app polls or force-reloads for updates.

One-time setup (requires your Expo account — cannot be automated):

```bash
npm install -g eas-cli   # or npx eas-cli@latest
eas login
eas init                 # fills extra.eas.projectId + updates.url in app.json
```

The Expo project ID is configured in `app.json`
(`extra.eas.projectId` + `updates.url`). Publishing updates and cloud builds
still require being logged in once:

```bash
eas login
```

After changing the project ID, regenerate native code
(`npx expo prebuild --platform android --clean`) so the real URL is baked
into `AndroidManifest.xml`, then rebuild the APK.

Build the APK (explicit `android.buildType: "apk"` in `eas.json`; EAS manages
the release keystore/credentials — never commit keystores):

```bash
eas build --platform android --profile preview      # test APK, preview channel
eas build --platform android --profile production   # release APK, production channel
```

Push a frontend change over the air (JavaScript + assets only):

```bash
eas update --branch preview --message "describe change"
eas update --branch production --message "describe change"
```

## Rules that matter

- **Web changes do not reach the APK by themselves.** A change in root `src/`
  must be ported to `mobile/src/` first, then published with `eas update`.
- **Native changes are never OTA.** New native modules, `app.json` android
  fields, icons, or SDK upgrades require a new APK build.
- **`runtimeVersion.policy` is `appVersion`:** bump `version` in `app.json`
  for every native change, otherwise published updates won't match installed
  builds and will silently not be delivered.
- Rollback: publish a revert commit as a new update on the same branch, or use
  the EAS dashboard/`eas update:rollback`.
- Test OTA only on release builds — the Updates API is inert in Expo Go/dev.
