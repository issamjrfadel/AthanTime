# 🌙 AthanTime (وقت الأذان)
### Modern Cross-Platform Islamic Prayer Times & Adhan Desktop Application for Windows, Linux, and macOS

![AthanTime App Icon](public/icon.png)

**AthanTime** is a desktop application engineered to deliver Islamic prayer times, authentic audio Adhan recitations, automatic updates via GitHub Releases, background system tray monitoring, Qibla compass alignment, monthly schedules, and daily spiritual tools across **Windows**, **Linux**, and **macOS**.

---

## 🌟 Key Highlights & Features

### 1. 🕌 Accurate Offline Astronomical Prayer Calculations
* Powered by the battle-tested astronomical algorithm [`adhan-js`](https://github.com/batoulapps/adhan-js).
* **100% Offline Capability**: Runs all solar & celestial calculations locally with zero server reliance.
* **11 Major Calculation Methods**:
  * Muslim World League (MWL)
  * Islamic Society of North America (ISNA)
  * Umm al-Qura University, Makkah
  * Egyptian General Authority of Survey
  * University of Islamic Sciences, Karachi
  * Dubai / UAE Authority
  * Kuwait Ministry of Awqaf
  * Qatar
  * Majlis Ugama Islam Singapura (MUIS)
  * Diyanet İşleri Başkanlığı (Turkey)
  * Moonsighting Committee Worldwide
* **Juristic Asr Calculations (Madhab)**:
  * Standard (Shafi'i, Maliki, Hanbali) — 1x shadow length
  * Hanafi — 2x shadow length
* **High Latitude Adjustments**:
  * Middle of the night
  * Seventh of the night
  * Angle-based twilight rule
* **Manual Minute Fine-Tuning**: Per-prayer manual adjustments (-60 to +60 minutes) to synchronize with local mosques.

---

### 2. 📢 Authentic Audio Adhan & Muadhin Selection
* **Included High-Definition Audio Reciters**:
  * 🕋 **Makkah Al-Mukarramah** (Historic Grand Mosque Call to Prayer)
  * 🌅 **Sheikh Mishary Rashid Alafasy** (Fajr Adhan with *"As-Salatu Khayrun Minan-Nawm"*)
  * 🎙️ **Sheikh Ahmed Al-Imadi**
  * 🎙️ **Sheikh Nasser Al-Qatami**
  * 📁 **Custom Audio File Support**: Browse and select any local `.mp3`, `.wav`, or `.ogg` file.
* **Granular Per-Prayer Alert Modes**:
  * **Full Adhan**: Plays complete vocal call to prayer.
  * **Takbir Only**: Gentle 4-note melodic chime.
  * **Beep**: Soft notification chime.
  * **Silent**: System notification without sound.
  * **Off**: Disable alerts for specific prayers.
* **Auto-Play Post-Adhan Dua**:
  * Seamlessly plays the authentic Sahih al-Bukhari supplication (*"Allāhumma Rabba hādhihid-da‘wati-t-tāmma..."*) upon Adhan completion.
* **Bismillah Startup Audio**:
  * Plays the serene recitation of *"Bismillah ir-Rahman ir-Rahim"* when your computer boots or the app launches (can be toggled on/off in Settings > Preferences, with instant audio preview).
* **Interactive Active-Adhan Equalizer Banner**:
  * Displays audio visualizer animation with instant **Stop** button and quick link to read or listen to the Dua.

---

### 3. 🖥️ Native Desktop Integration (Windows, Linux, macOS)
* **System Tray Resident**:
  * Dynamic Tray tooltip and menu constantly updating with the next prayer name and remaining time (e.g. `Next: Asr in 42m`).
  * Right-click tray menu provides direct access to today's prayer timetable, mute toggles, and instant app opening.
  * Minimizes quietly to tray on window close, ensuring prayers are never missed.
* **Native Desktop Notifications**:
  * Pre-Adhan reminder alert (5, 10, 15, or 20 minutes before prayer to prepare for wudu).
  * Exact prayer time notifications with prayer name in English and Arabic.
  * Iqamah congregational reminder (10 to 30 minutes after Adhan).
* **System Startup Auto-Launch**:
  * Built-in toggle to automatically launch minimized at OS boot.

---

### 4. 🧭 Interactive Qibla Finder & Compass (Google Qibla Finder Style)
* **Live Interactive Map with Qibla Line**:
  * Shows your exact location with a glowing **golden geodesic line** pointing across your street and neighborhood straight to the Holy Kaaba in Makkah (21.4225° N, 39.8262° E).
  * **Map Layers**: High-resolution **Satellite / Aerial imagery**, detailed **Street Map**, and **Dark Night mode**.
  * **Navigation Controls**: One-click **"My Street"** (zooms to neighborhood level to see exact room/building orientation), **"Full Route"** (shows the great-circle curve across the globe), and **"View Kaaba"**.
* **Traditional Compass Dial View**:
  * Animated 360° compass rose with cardinal directions, degree ticks, and rotating Kaaba pointer.
* **Bearing & Distance**:
  * Real-time bearing angle (e.g. `58.5° ENE`) and distance to Mecca in both **kilometers** and **miles**.
* **Quick Link**: One-click button to launch official [Google Qibla Finder](https://qiblafinder.withgoogle.com/) directly in your browser.

---

### 5. 📅 Monthly Timetable & Hijri Calendar
* Complete monthly prayer schedule with month & year browser.
* Real-time Umm al-Qura Hijri date display with user-configurable day adjustments (-2 to +2 days for local moonsighting).
* Highlights special Sunnah fasting days:
  * **Jumua (Friday)**
  * **White Days (Ayyam al-Beed: 13, 14, 15 of every Hijri month)**
  * **Mondays & Thursdays**
* **Export to CSV**: Download the entire monthly prayer table for spreadsheets or printing.
* **Print-Ready View**: Optimized layout for physical printouts and mosque distribution.

---

### 6. 📿 Digital Tasbeeh & Daily Adhkar
* Integrated digital Dhikr counter with large tactile tap ring.
* Built-in authentic phrases (SubhanAllah, Alhamdulillah, Allahu Akbar, Astaghfirullah, La ilaha illallah, Salawat, etc.) with Arabic text, transliteration, and English meanings.
* Target limits (33, 99, 100, or Free counter) with progress rings and completion chimes.
* Full Sahih al-Bukhari Post-Adhan Dua viewer with pronunciation guide and virtues.

---

## 🚀 Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or newer recommended, tested on Node v24)
* `npm` (v9 or newer)

### Installation
```bash
# Clone the repository
git clone https://github.com/issamjrfadel/AthanTime.git
cd AthanTime

# Install dependencies
npm install
```

### Running in Development
```bash
# Launch Vite live development server
npm run dev

# Or launch full Electron desktop app
npm run desktop
```

---

## 📦 Building & Packaging for All Platforms

Noor Athan uses `electron-builder` to produce standalone installers and executables for Windows, Linux, and macOS.

### 🪟 Windows Build
```bash
npm run pack:win
```
* **NSIS Installer**: `release/Noor Athan Setup 1.0.0.exe` (with desktop & start menu shortcuts, custom directory selection).
* **Portable Executable**: `release/Noor Athan 1.0.0.exe` (standalone single-file runnable from USB).
* **Unpacked Directory**: `release/win-unpacked/Noor Athan.exe`.

### 🐧 Linux Build
```bash
npm run pack:linux
```
* **AppImage**: Portable universal Linux binary (runs on Ubuntu, Fedora, Debian, Arch, etc.).
* **Debian Package (`.deb`)**: Native installer for Debian, Ubuntu, Linux Mint.
* **Tarball (`.tar.gz`)**: Compressed portable archive.

### 🍎 macOS Build
```bash
npm run pack:mac
```
* **Apple Disk Image (`.dmg`)**: Drag-and-drop installer with custom background and application folder symlink.
* **Zip Archive (`.zip`)**: Portable macOS application bundle (`Noor Athan.app`).

### 🌐 Build All Platforms Simultaneously
```bash
npm run pack:all
```

---

## 🚀 Deploying Updates to Users (Auto-Update)

AthanTime checks `https://github.com/issamjrfadel/AthanTime/releases` automatically on startup and every 4 hours, downloads updates in the background, displays the changelog, and prompts users with a **Restart to Update** button.

### One-Time GitHub Setup
1. Create a **public** GitHub repository named `AthanTime` under `issamjrfadel` (`https://github.com/issamjrfadel/AthanTime`).
2. Push this repository to `origin`:
   ```bash
   git push -u origin main
   ```

### Publishing a New Update (One Command)
Run the interactive release helper (or pass arguments directly):
```bash
# Interactive wizard (asks for version bump, release title, changelog items, and deploy mode)
npm run release

# Or one-liner: bumps version, updates CHANGELOG.md & src/data/changelog.json, commits, tags vX.Y.Z, and pushes to GitHub Actions
npm run release -- patch --ci "Fix prayer alert timing" "Improve Qibla map loading"
```
- **GitHub Actions (`--ci`)**: Pushing a `v*.*.*` tag triggers [`.github/workflows/release.yml`](.github/workflows/release.yml), which automatically builds the Windows installer + `latest.yml`, publishes the GitHub Release, and attaches the changelog notes.
- **Direct Local Publish (`--publish`)**: Set `$env:GH_TOKEN="ghp_..."` (classic token with `repo` scope) and run `npm run release -- patch --publish "Your release note"` to build and upload directly from your PC.

---

## 🏗️ Architecture & Technology Stack

```
AthanTime/
├── electron/
│   ├── main.cjs            # Electron main process (lifecycle, system tray, window, IPC)
│   └── preload.cjs         # Context isolation bridge exposing safe electronAPI
├── src/
│   ├── components/         # Modular React UI components
│   │   ├── Titlebar.jsx           # Frameless titlebar with window controls & city badge
│   │   ├── Navigation.jsx         # View switcher (Dashboard, Calendar, Qibla, Dhikr)
│   │   ├── CountdownHero.jsx      # Animated countdown timer, progress ring & next prayer
│   │   ├── PrayerList.jsx         # 6 prayer cards grid & Tahajjud/Midnight timings
│   │   ├── PrayerCard.jsx         # Individual prayer status, sound mode, audio preview
│   │   ├── ActiveAdhanBanner.jsx  # Equalizer wave banner with Stop button
│   │   ├── MonthlyCalendar.jsx    # Monthly timetable with CSV export & print support
│   │   ├── QiblaCompass.jsx       # Visual SVG compass & distance calculator
│   │   ├── DhikrCounter.jsx       # Digital Tasbih counter with audio haptics
│   │   ├── PostAdhanDua.jsx       # Sahih al-Bukhari Dua with audio recitation
│   │   └── SettingsModal.jsx      # Location search, calculation methods & audio setup
│   ├── services/
│   │   ├── prayerService.js       # Adhan.js calculation wrapper, Qibla & Hijri math
│   │   ├── audioService.js        # HTML5 Audio & Web Audio API synthesizer
│   │   ├── notificationService.js # Pre-adhan, exact adhan, iqamah & tray schedulers
│   │   ├── geolocationService.js  # IP auto-detection & OpenStreetMap city geocoding
│   │   ├── citiesDatabase.js      # 120+ offline world cities with coordinates & methods
│   │   └── storageService.js      # LocalStorage persistence & defaults
│   ├── App.jsx             # Main application orchestrator
│   ├── main.jsx            # React root mount
│   └── index.css           # Tailwind v4 styles, custom scrollbars & drag regions
├── public/
│   ├── audio/              # Authentic offline Adhan & Dua audio MP3s
│   ├── icon.png            # High-res application icon
│   ├── icon.ico            # Windows multi-size desktop icon
│   └── tray-icon.png       # Crisp 32x32 golden crescent system tray icon
├── vite.config.mjs         # Vite configuration with @tailwindcss/vite
└── package.json            # Electron & multiplatform build configurations
```

---

## 📜 License
This project is open-source under the [MIT License](LICENSE).
Audio recitations included are distributed for non-commercial educational and spiritual use.
