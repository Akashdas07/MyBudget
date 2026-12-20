# My Budget

An offline daily budget and expense tracker for Android and iOS. Data stays on the device in SQLite. Amounts are stored as integer paise and dates as local calendar dates.

## What is included

- Home dashboard with daily, weekly, and monthly spending, remaining budgets, and recent expenses. Its chart supports preset or custom date ranges, category filtering, spending by date or category, and bar or line views.
- Add, edit, delete, search, sort, and filter expenses. Categories can be created from the expense form.
- Weekly, monthly, category, and custom range reports. The date range includes both endpoints.
- Daily, weekly, monthly, and category budgets with utilization and overspending indicators.
- Category management with archive or expense reassignment before deletion.
- Calculator with history, clipboard copy, and amount transfer to the expense form.
- Profile name, avatar, currency code, date format, and theme settings.
- PDF expense reports for all expenses or a selected date range, CSV sharing, full JSON backup sharing, JSON paste restore, and reset confirmation.

## Requirements

- Node.js 20 or newer
- Android Studio and Android SDK for Android
- Xcode, CocoaPods, and an iOS simulator for iOS

## Install and run

```sh
npm ci
npm start
```

In another terminal:

```sh
npm run android
```

For iOS:

```sh
cd ios
LC_ALL=en_US.UTF-8 LC_CTYPE=en_US.UTF-8 LANG=en_US.UTF-8 pod install
cd ..
npm run ios
```

This is the existing React Native CLI project. CocoaPods autolinks the native SQLite module on iOS. Android uses a small local Gradle wrapper in `android/sqlite-storage` to link the same module with the project's current Android Gradle plugin.

For a smaller APK for a typical 64-bit Android phone, run `npm run android:apk:arm64`. Its output is under `android/app/build/outputs/apk/release/`. To build separate APKs for all supported CPU architectures, run `cd android && ./gradlew :app:assembleRelease`; install the APK matching the device's ABI. For Google Play, use `cd android && ./gradlew :app:bundleRelease` so Play can deliver a device-specific download. The current release build uses the template debug signing key for local testing; configure a private release key before distributing it.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm test -- --watch=false --runInBand --no-watchman
```

## Data and backups

SQLite is initialized on first launch with 17 default categories. No sample transactions are inserted. A versioned migration table controls schema setup. Export uses the operating system's share sheet. To restore, paste the JSON backup into Backup and Restore; the app validates it and asks before replacing current data. Keep a copy of your backup before resetting or restoring.

The JSON backup covers all expenses, categories, budgets, profile settings, and calculator history. PDF reports include totals, category spending, and expense details. CSV exports contain expense records; date range exports include both selected dates.
