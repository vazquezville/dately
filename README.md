# Dately

> The dates that matter, always within reach.

---

Dately is a private, offline-first calendar app that lives on my phone and nowhere else. No account. No sync. No cloud. Just the dates I care about and a clean view to look at them.

## Screenshots

<p align="center">
  <img src="https://gabrielvazquez.com/git-screen/dately01.jpg" width="18%" />
  <img src="https://gabrielvazquez.com/git-screen/dately02.jpg" width="18%" />
  <img src="https://gabrielvazquez.com/git-screen/dately03.jpg" width="18%" />
  <img src="https://gabrielvazquez.com/git-screen/dately04.jpg" width="18%" />
  <img src="https://gabrielvazquez.com/git-screen/dately05.jpg" width="18%" />
</p>

## What it does

- Month, week, year, and schedule views — swipe between months, tap between modes
- Days with events are painted in their category color, so the month reads at a glance
- Add events with a title, category, optional note, and a yearly repeat toggle
- **Start year** field: set the year an event first occurred and the app computes the count automatically, "32nd birthday", "5th anniversary"
- Daily push notifications at a configurable time so you never miss an important date
- Split month view: calendar on top, day detail panel on the bottom, no extra taps to see what's on a day
- **Week view**: one row per day with the full event titles
- **Schedule view**: a full chronological list of all events grouped by month, with category color, title, day, and year count at a glance
- Light and dark themes, following the system or picked in Settings
- Export and import events as JSON or CSV
- Fully offline, everything is stored locally with SQLite, nothing leaves the device

## Stack

- [Expo](https://expo.dev) (SDK 55), managed workflow, built with `expo prebuild` + Gradle for Android
- [Expo Router](https://expo.github.io/router) file-based navigation
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) local database, synchronous API
- [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) scheduled local push notifications
- React Native 0.83 with the New Architecture enabled
- TypeScript throughout
- Source Serif 4, Source Sans 3 and a palette borrowed from tear-off wall calendars

## Run locally

```bash
pnpm install
pnpm start
```

Scan the QR code with the Expo Go app on Android.

## Build an APK

Requires Android Studio and the Android SDK installed locally.

```bash
pnpm build:android
# output → android/app/build/outputs/apk/release/app-release.apk
```

Sideload the APK directly onto your device, no Play Store involved.

## iOS

This app has not been tested on iOS and was not designed with it in mind. It probably works, but no guarantees.

## Data

All data is stored in a local SQLite database on the device. You can export everything as JSON or CSV from the Settings screen, and import it back at any time.
