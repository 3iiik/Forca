# Changelog

All notable changes to Forca will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [v2.3.1] - 2026-08-13

### Fixed

- macOS double-init crash: clicking the dock icon after closing the window called `createWindow()` again, re-registering all IPC handlers, auto-updater listeners, and a second calendar meeting monitor. A `servicesInitialized` flag now keeps one-time setup to a single run.
- Extension blocked sites forever after app quit: when the desktop app quit during an active zone, the browser extension kept `declarativeNetRequest` rules installed. On WebSocket disconnect, the extension now removes all blocking rules and resets zone state.
- Zone timer drift on sleep or throttling: the countdown decremented per tick, so it drifted when the OS suspended the app. Remaining time is now computed from the `endTime` wall clock, and `resumeZone()` shifts `endTime` forward by the paused duration.
- Break timer not cancelled on zone start: starting a new focus zone while a break was running left the old break interval ticking. `startZone()` now calls `endBreakTimer()` first.
- OAuth tokens leaked in sync payload: `googleAccessToken` and `googleRefreshToken` were included in the Firestore sync upload. These device-specific secrets are now stripped before upload.
- `inject-version.js` downgrades version: the build script overwrote `package.json` with the latest git tag even when a developer had manually bumped the version ahead of the tag. It now only injects when the tag is strictly newer.

### Removed

- Unused `open` and `react-router-dom` dependencies from `package.json`.
- Unused `vite-plugin-electron` dev dependency.

## [v2.3.0] - 2026-07-06

### Fixed

- Onboarding close behavior: the "Forca is still running" dialog now appears when closing the onboarding wizard, using the same close/minimize logic as the main window.
- Tray Exit no longer shows the "still running" dialog; it quits the app immediately.
- Meeting auto-detection for focus zones: calendar polling ran every 5 minutes against a 30-second detection window, so every meeting was missed. The poll interval is now 30 seconds with a 60-second window.
- `launchMinimized` was stored and toggleable in Settings but never applied at startup. The window now respects it.
- Settings persistence: the cleanup handler could pass `null` to `settings.set()` and overwrite settings. Added a null guard.
- Streak calculation: `getStreakData()` returned stale values because it read before writing. It now reads from the store after updates.
- Shutdown cleanup: removed duplicate `blocker.cleanup()` and `tray.destroy()` calls in `before-quit` that `zoneEngine.destroy()` already handles.
- Startup waste: removed a duplicate auto-update check that made an unnecessary HTTP request on every launch.

### Added

- Custom "Forca is still running" dialog replacing the native Windows message box. It matches the Forca design system with fade-in/scale animation, ESC/ENTER/TAB keyboard support, a persistent "Don't show again" checkbox, and focus management.
- Onboarding close integration: `StillRunningDialog` is always mounted at the application root, so it works during onboarding and normal app usage.

### Changed

- Calendar meeting monitor polling interval reduced from 5 minutes to 30 seconds.
- Preload IPC bridge now includes `closeToTray` and the `show:still-running-dialog` event channel.

## [v1.1.0] - 2026-06-06

### Fixed

- Deleted 417-byte placeholder `.mp3` files from `public/sounds/`. Only real `.wav` files remain.
- Removed unused `@react-oauth/google` dependency.
- Created missing `assets/entitlements.mac.plist` so `electron-builder --mac` no longer fails on macOS hardened runtime.
- Empty catch block in `updater.service.ts` now logs via `console.debug` in dev mode.
- `console.log` calls in `main.ts` updater events are now guarded to development only.
- Always-Allowed Apps in BlockRules had 5 hardcoded fake entries with no effect. Wired end to end through the store schema, IPC handlers, preload, and renderer UI with add/remove, and the blocker service now filters out always-allowed apps before killing processes.
- Notification `setTimeout` in `App.tsx` is tracked via a ref and cleared on unmount.
- `TodayView.tsx` no longer calls `window.electronAPI.zone.getActive()` (active zone already arrives via IPC listener).
- `.gitignore` pattern `.env.*` also ignored `.env.example`; added a `!.env.example` negation rule.

### Added

- `.env.example` template documenting `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

### Performance

- `React.lazy` + `Suspense` for all 6 route views: initial JS bundle reduced from 580 kB to 155 kB (73%), and the 388 kB recharts chunk used by StatsPage is deferred until visited.
- `React.memo` applied to 12 components: Layout, Sidebar, ActiveZoneCard, Timeline, StreakCounter, BreakReminder, StatCard, EventRow, ScoreCard, SummaryItem, MilestoneCard, ToggleSetting.
- Session history capped to 90 days; old sessions are auto-pruned on each save by `pruneOldSessions()`.
- Tray updates throttled from every 1 s to every 30 s during active zones (97% fewer redraws).
- Calendar meeting monitor interval reduced from 10 s to 5 min (300 s).
- Settings writes debounced into a single IPC call after 500 ms.
- Electron optimizations:
  - `app.disableHardwareAcceleration()` saves GPU memory while idle.
  - `backgroundThrottling: true` on `BrowserWindow` webPreferences.
  - `setBackgroundThrottling(true/false)` on window hide/show lowers CPU when minimized to tray.
  - V8 flags `--max-old-space-size=256 --code-cache` cap the heap at 256 MB and enable bytecode cache.
  - `disable-renderer-backgrounding` command-line switch.
  - `os.setPriority()` sets `IDLE_PRIORITY_CLASS` on Windows or nice 10 on Unix so Forca does not compete with the user's main apps.

### Changed

- Sidebar redesigned: replaced the colored-dot header with a 32x32 px app icon (`/forca-icon.png`) next to "Forca" branding, and removed the bottom section showing "Forca v1.0", "Ready to focus", and the "FZ" avatar placeholder.
- Lo-fi removed from ambient sounds: deleted `lofi.wav` and removed it from `AmbientSoundType`, UI dropdowns, the sound file map, and the sound generation scripts.

## [v1.0.2] - 2026-06-06

### Fixed

- TypeScript typecheck failures (TS6305, TS6306) caused by broken project references in `tsconfig.json`.
- Potential null reference on `activeZone` in `ActiveZoneCard.tsx` (TS18047).
- Type mismatch on the select `value` prop in `ZoneProfiles.tsx` (TS2322).
- Removed unused imports and variables across 8 files to eliminate lint warnings.
- Vite CJS deprecation warning for `postcss.config.js`.

### Added

- Real ambient sound files replacing placeholder MP3s (`public/sounds/*.wav`): pink noise (rain), white noise, lo-fi chord pad, forest ambience with bird chirps.
- Google Calendar OAuth flow with a local HTTP server on a random port: opens a dedicated auth window, captures the redirect, and exchanges the code for tokens.
- Automatic token refresh for expired Google Calendar access tokens via `oauth2Client.on('tokens')`.
- macOS/Linux process blocking via `pgrep` and `kill` (previously Windows-only).
- Cross-platform `/etc/hosts` site blocking (previously Windows-only).
- `scripts/generate-sounds.js`, a standalone script to generate ambient sound WAV files.

### Changed

- `postcss.config.js` renamed to `postcss.config.mjs` for explicit ESM.
- `src/renderer/hooks/useAudio.ts` now references `.wav` instead of `.mp3`.
- `scripts/dev.js` calls `generate-sounds.js` instead of creating placeholder MP3s.
- `src/main/services/blocker.service.ts` refactored process monitoring with platform-agnostic `findProcessPids()` and `killProcess()` methods.
- `src/main/services/calendar.service.ts` rewrote `authenticateGoogle()` with proper OAuth code exchange and token persistence.

## [1.0.0] - 2025-01-15

### Added

- Calendar Integration: connect Google Calendar or any iCal feed. Forca detects when meetings end and auto-starts focus zones.
- Focus Zones Engine: named zones with configurable timers, after-meeting triggers, and manual triggers.
- App and Site Blocking: block distracting applications and websites during focus sessions, restoring the hosts file on cleanup.
- System Tray: colored tray icons (idle, focusing, paused) with a context menu for quick actions.
- Smart Suggestions: calendar pattern analysis detects back-to-back meetings and suggests focus windows.
- Zone Profiles: save and switch between presets with blocked apps/sites, timer duration, and ambient sound settings.
- Ambient Focus Modes: rain, white noise, lo-fi, and forest sounds via Web Audio API with volume control.
- Focus Score: daily, weekly, and monthly productivity scoring (0 to 100) with Recharts visualizations.
- Break Reminders: Pomodoro-style 50-minute focus / 10-minute break with configurable intervals.
- Do Not Disturb Sync: automatically enable DND on macOS and Windows during focus sessions.
- Multi-Device Sync: Firebase Auth and Firestore for cross-device settings and session sync.
- Focus Streaks: consecutive day tracking with milestone unlocks and a streak counter.
- Auto-Updater: automatic updates via electron-updater with GitHub Releases.
- Close-to-Tray: minimize to the system tray instead of quitting.

### Changed

- Initial release.
