# Changelog

All notable changes to **AthanTime** are documented in this file.

## [1.2.1] - 2026-12-15
### macOS & Linux Releases + Official Website
- Added automated macOS (Apple Silicon & Intel .dmg/.zip) and Linux (.AppImage, .deb, .tar.gz) builds alongside Windows
- Launched the bilingual AthanTime landing website with live cross-platform downloads
- Improved atomic draft-to-release publishing so updates only appear once all platform installers are ready

## [1.2.0] - 2026-12-15
### Arabic Font Clarity, Translation Review & Font Size Setting
- Upgraded Arabic UI typography to bundled offline IBM Plex Sans Arabic (with Amiri preserved for large Hadith, Dua, and Dhikr calligraphy) and disabled letter-spacing in RTL for crisp legibility
- Added a Font Size setting (Small, Normal, Large, Extra Large) in Settings > Preferences with instant live preview that scales all text across the app
- Reviewed and refined Arabic translations across all screens, notifications, calendar, Hadith narrators, Qibla compass, Dhikr, and Settings with proper Arabic pluralization and RTL alignment

## [1.1.4] - 2026-12-13
### Silent In-Place Updates
- Updates now apply silently in place with differential downloads and no installer wizard
- Removed external GitHub links and branding from the in-app interface

## [1.1.3] - 2026-12-13
### Auto-Update Reliability & UI Polish
- Fixed Check for Updates feedback and added automatic fallback to GitHub Releases API when update metadata is unavailable
- Fixed GitHub release publishing so all installer assets and release notes publish cleanly to a single release

## [1.1.2] - 2026-12-13
### Settings Tab Layout Fix
- Fixed the Settings modal tab bar cutting off the Updates tab on the right edge
- Widened Settings modal and enabled responsive tab wrapping for smaller windows

## [1.1.1] - 2026-12-13
### Unified App & Tray Icons
- Unified the top-left in-app titlebar icon, system tray icon, and taskbar/desktop icon
- Removed outer border padding for crisp transparent rounded corners at all DPI scales

## [1.1.0] - 2026-12-13
### AthanTime Rebrand, Auto-Updates & Changelogs
- Rebranded application from Noor Athan to AthanTime with automatic settings migration
- Added automatic background updates via GitHub Releases with download progress and one-click Restart to Update
- Added version indicator in the titlebar, system tray, and Settings
- Added in-app Changelog & Release Notes viewer (offline history plus live notes for incoming updates)
- Added Auto-Update toggle and manual Check for Updates in Settings and the system tray

## [1.0.2] - 2026-11-05
### Memory Optimization & Audio Muter Reliability
- Significantly reduced idle background RAM usage and added automatic working-set trimming when minimized to tray
- Hardened Windows audio-muter helper to safely mute background apps (including Wallpaper Engine) without flooding Windows Audio PolicyConfig registry keys
- Muted other PC audio during manual Adhan and Dua preview playback as well as scheduled prayers
- Fixed custom titlebar window dragging on Windows

## [1.0.1] - 2026-10-06
### Precise Location, Qibla Map & Arabic Localization
- Added street address auto-fill geocoding, native Windows GPS geolocation, and DMS/decimal coordinate pasting
- Added interactive Qibla Map view with satellite tiles and direct geodesic line to the Holy Kaaba
- Added Hadith of the Day widget, full Arabic RTL localization, and Post-Adhan Dua audio preview

## [1.0.0] - 2026-10-03
### Initial Release
- Accurate daily and monthly prayer times with Hijri calendar and Tahajjud/Islamic Midnight timings
- Multiple high-definition offline Adhan reciters including dedicated Fajr Adhan and custom audio support
- Digital Tasbih counter, Post-Adhan Dua, pre-Adhan and Iqamah reminders, and system tray integration
