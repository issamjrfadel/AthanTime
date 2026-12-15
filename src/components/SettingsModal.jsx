import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Compass,
  Volume2,
  VolumeX,
  Bell,
  Clock,
  Sliders,
  Check,
  RefreshCw,
  FolderOpen,
  Play,
  Square,
  Crosshair,
  Home,
  AlertTriangle,
  Building2,
  Globe,
  BookOpen,
  Download,
  Sparkles,
  CheckCircle2,
  History,
  Type
} from 'lucide-react';
import { CALCULATION_METHODS, MADHABS, HIGH_LATITUDE_RULES } from '../services/citiesDatabase';
import { RECITERS } from '../services/storageService';
import CHANGELOG_ENTRIES from '../data/changelog.json';
import {
  detectLocationByIP,
  detectPreciseLocation,
  locationFromCoordinates,
  parseCoordinates,
  formatDMS,
  searchCities,
  searchAddress,
  isDefaultOrIpLocation,
  getMethodForCountryCode
} from '../services/geolocationService';
import { audioService } from '../services/audioService';
import { toArabicDigits } from '../services/prayerService';
import { t, formatArabicMinutes, formatArabicDayOffset } from '../services/i18n';

export default function SettingsModal({
  settings,
  onSaveSettings,
  onClose,
  initialTab = 'location',
  highlightAddress = false,
  appVersion = '1.1.0',
  updateState = null,
  onCheckForUpdates,
  onDownloadUpdate,
  onInstallUpdate
}) {
  const [localSettings, setLocalSettings] = useState(JSON.parse(JSON.stringify(settings)));
  const [activeTab, setActiveTab] = useState(initialTab || 'location');
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);
  const [addressQuery, setAddressQuery] = useState(localSettings.location.address || '');
  const [addressResults, setAddressResults] = useState([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [citySearchResults, setCitySearchResults] = useState([]);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [locationStatus, setLocationStatus] = useState(null); // { type: 'ok' | 'error' | 'info', text }
  const [coordPaste, setCoordPaste] = useState('');
  const [isTestingAudio, setIsTestingAudio] = useState(false);

  const addressInputRef = React.useRef(null);
  const searchTimeoutRef = React.useRef(null);

  // Focus address input when directed from Qibla guard rail
  useEffect(() => {
    if (highlightAddress && addressInputRef.current) {
      setTimeout(() => {
        addressInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        addressInputRef.current?.focus();
      }, 150);
    }
  }, [highlightAddress]);

  // Reflect the actual OS login-item state rather than a possibly stale saved value
  useEffect(() => {
    window.electronAPI?.getAutostart?.().then((enabled) => {
      setLocalSettings((prev) => ({ ...prev, app: { ...prev.app, startOnBoot: Boolean(enabled) } }));
    });
  }, []);

  // Live-preview font size while modal is open; revert cleanly on unmount if not saved
  const savedFontSizeRef = React.useRef(settings.app?.fontSize || 'normal');
  useEffect(() => {
    savedFontSizeRef.current = settings.app?.fontSize || 'normal';
  }, [settings.app?.fontSize]);

  useEffect(() => {
    document.documentElement.dataset.fontSize = localSettings.app?.fontSize || 'normal';
    return () => {
      document.documentElement.dataset.fontSize = savedFontSizeRef.current;
    };
  }, [localSettings.app?.fontSize]);

  // Language
  const isArabic = (localSettings.app?.language || settings.app?.language) === 'ar';

  // Tabs
  const tabs = [
    { id: 'location', label: isArabic ? 'الموقع' : 'Location', icon: MapPin },
    { id: 'method', label: isArabic ? 'الحساب' : 'Calculation', icon: Compass },
    { id: 'audio', label: isArabic ? 'الأذان والصوت' : 'Adhan & Audio', icon: Volume2 },
    { id: 'reminders', label: isArabic ? 'التنبيهات' : 'Reminders', icon: Bell },
    { id: 'adjustments', label: isArabic ? 'التوقيت' : 'Adjustments', icon: Sliders },
    { id: 'app', label: isArabic ? 'التفضيلات' : 'Preferences', icon: Clock },
    { id: 'updates', label: isArabic ? 'التحديثات' : 'Updates', icon: History }
  ];

  // Approximate IP-based location (often resolves to the ISP's hub city)
  const handleDetectLocation = async () => {
    setIsDetectingLocation(true);
    setLocationStatus(null);
    try {
      const loc = await detectLocationByIP({ tryPrecise: false });
      setLocalSettings((prev) => ({
        ...prev,
        location: loc,
        method: loc.method || prev.method
      }));
      setLocationStatus({
        type: 'info',
        text: isArabic
          ? 'الموقع عبر الإنترنت تقريبي (غالباً يتبع لمركز مزود الخدمة). استخدم "تحديد دقيق (GPS)" أو الصق الإحداثيات المباشرة للحصول على دقة كاملة.'
          : 'IP location is approximate (usually your internet provider\'s hub city). Use "Precise GPS" or paste exact coordinates for accuracy.'
      });
    } finally {
      setIsDetectingLocation(false);
    }
  };

  // Precise device location (Wi-Fi / GPS) — same source used by gps-coordinates.net
  const handleDetectGps = async () => {
    setIsDetectingGps(true);
    setLocationStatus({
      type: 'info',
      text: isArabic
        ? 'جاري طلب الموقع الدقيق... يرجى الموافقة على إذن الوصول للموقع في حال ظهوره.'
        : 'Requesting precise location... approve the permission prompt if one appears.'
    });
    try {
      const { location, accuracy, error } = await detectPreciseLocation();
      if (error) {
        setLocationStatus({
          type: 'error',
          text: isArabic
            ? `${error} يمكنك لصق الإحداثيات المباشرة أدناه بدلاً من ذلك.`
            : `${error} You can paste your exact coordinates below instead.`
        });
        return;
      }
      setLocalSettings((prev) => ({ ...prev, location, method: location.method || prev.method }));
      setLocationStatus({
        type: 'ok',
        text: isArabic
          ? `تم تحديد الموقع بدقة${accuracy ? ` (±${toArabicDigits(Math.round(accuracy))} م)` : ''}. اضغط "حفظ التغييرات" للتطبيق.`
          : `Precise location found${accuracy ? ` (±${Math.round(accuracy)} m)` : ''}. Click Save to apply.`
      });
    } finally {
      setIsDetectingGps(false);
    }
  };

  // Apply pasted coordinates (decimal or DMS)
  const handleApplyPastedCoords = async () => {
    const parsed = parseCoordinates(coordPaste);
    if (!parsed) {
      setLocationStatus({
        type: 'error',
        text: isArabic
          ? 'تعذر قراءة هذه الإحداثيات. جرّب: "43.672943, -79.746344" أو "N 43° 40\' 22.595\'\' W 79° 44\' 46.837\'\'".'
          : 'Could not read those coordinates. Try "43.672943, -79.746344" or "N 43° 40\' 22.595\'\' W 79° 44\' 46.837\'\'".'
      });
      return;
    }
    setLocationStatus({ type: 'info', text: isArabic ? 'جاري البحث عن اسم المكان...' : 'Looking up place name...' });
    const location = await locationFromCoordinates(parsed.lat, parsed.lng);
    setLocalSettings((prev) => ({ ...prev, location }));
    setCoordPaste('');
    setLocationStatus({
      type: 'ok',
      text: isArabic
        ? `تم تعيين الموقع إلى ${location.name}. اضغط "حفظ التغييرات" للتطبيق.`
        : `Location set to ${location.name}. Click Save to apply.`
    });
  };

  // Refresh the place name after manually editing lat/lng fields
  const handleRefreshPlaceName = async () => {
    const { lat, lng } = localSettings.location;
    setLocationStatus({ type: 'info', text: isArabic ? 'جاري البحث عن اسم المكان...' : 'Looking up place name...' });
    const location = await locationFromCoordinates(lat, lng);
    setLocalSettings((prev) => ({ ...prev, location }));
    setLocationStatus({
      type: 'ok',
      text: isArabic
        ? `تم تعيين الموقع إلى ${location.name}. اضغط "حفظ التغييرات" للتطبيق.`
        : `Location set to ${location.name}. Click Save to apply.`
    });
  };

  // Address Auto-Fill Search
  const handleAddressInputChange = (val) => {
    setAddressQuery(val);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!val || val.trim().length < 2) {
      setAddressResults([]);
      setIsSearchingAddress(false);
      return;
    }
    setIsSearchingAddress(true);
    searchTimeoutRef.current = setTimeout(async () => {
      const results = await searchAddress(val);
      setAddressResults(results);
      setIsSearchingAddress(false);
    }, 350);
  };

  const applyAddressQuery = async (queryToApply) => {
    const q = (queryToApply !== undefined ? queryToApply : addressQuery || '').trim();
    if (!q || q.length < 2) return null;
    setIsSearchingAddress(true);
    setLocationStatus({ type: 'info', text: isArabic ? 'جاري جلب إحداثيات العنوان...' : 'Looking up address coordinates...' });
    try {
      const results = await searchAddress(q);
      if (results && results.length > 0) {
        const item = results[0];
        const recMethod = getMethodForCountryCode(item.countryCode);
        const newLocation = {
          name: item.cityName || item.primaryText,
          country: item.country,
          lat: item.lat,
          lng: item.lng,
          address: item.displayName,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          isAuto: false,
          source: 'address'
        };
        setLocalSettings((prev) => ({
          ...prev,
          location: newLocation,
          method: recMethod || prev.method
        }));
        setAddressQuery(item.displayName);
        setAddressResults([]);
        setLocationStatus({
          type: 'ok',
          text: isArabic
            ? `✓ تم تحديد العنوان: "${item.primaryText}، ${item.cityName}". تم ضبط الإحداثيات (${toArabicDigits(item.lat.toFixed(6))}°، ${toArabicDigits(item.lng.toFixed(6))}°). انقر "حفظ التغييرات" أدناه.`
            : `✓ Address located: "${item.primaryText}, ${item.cityName}". Coordinates set to (${item.lat.toFixed(6)}°, ${item.lng.toFixed(6)}°). Click "Save Changes" below.`
        });
        return newLocation;
      } else {
        setLocationStatus({
          type: 'error',
          text: isArabic
            ? 'لم يتم العثور على موقع مطابق لهذا العنوان. جرّب إدخال اسم الشارع، أو المدينة، أو الرمز البريدي.'
            : 'No location match found for that address. Try entering street number and name, city, or postal code.'
        });
        return null;
      }
    } catch (err) {
      setLocationStatus({
        type: 'error',
        text: (isArabic ? 'خطأ في البحث عن العنوان: ' : 'Address search error: ') + (err.message || (isArabic ? 'خطأ في الاتصال' : 'Network error'))
      });
      return null;
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleSelectAddress = (item) => {
    const recMethod = getMethodForCountryCode(item.countryCode);
    setLocalSettings((prev) => ({
      ...prev,
      location: {
        name: item.cityName || item.primaryText,
        country: item.country,
        lat: item.lat,
        lng: item.lng,
        address: item.displayName,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        isAuto: false,
        source: 'address'
      },
      method: recMethod || prev.method
    }));
    setAddressQuery(item.displayName);
    setAddressResults([]);
    setLocationStatus({
      type: 'ok',
      text: isArabic
        ? `✓ تم اختيار العنوان: "${item.primaryText}، ${item.cityName}". تم ضبط الإحداثيات (${toArabicDigits(item.lat.toFixed(6))}°، ${toArabicDigits(item.lng.toFixed(6))}°). انقر "حفظ التغييرات" أدناه.`
        : `✓ Address auto-filled: "${item.primaryText}, ${item.cityName}". Coordinates set to (${item.lat.toFixed(6)}°, ${item.lng.toFixed(6)}°). Be sure to click "Save Changes" below.`
    });
  };

  // Clear Saved Address & Revert to Auto-Detected Location
  const handleClearSavedAddress = async () => {
    setAddressQuery('');
    setAddressResults([]);
    setIsDetectingLocation(true);
    setLocationStatus({ type: 'info', text: isArabic ? 'جاري حذف العنوان المخصص وتحديد الموقع تلقائياً...' : 'Clearing custom address and auto-detecting location...' });
    try {
      const loc = await detectLocationByIP({ tryPrecise: true });
      setLocalSettings((prev) => ({
        ...prev,
        location: {
          ...loc,
          address: ''
        },
        method: loc.method || prev.method
      }));
      setLocationStatus({
        type: 'ok',
        text: isArabic
          ? 'تم حذف العنوان المخصص والرجوع للتحديد التلقائي. اضغط "حفظ التغييرات" أدناه.'
          : 'Custom address removed. Location reverted to auto-detect. Click "Save Changes" below.'
      });
    } catch {
      setLocalSettings((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          address: '',
          source: 'default'
        }
      }));
      setLocationStatus({
        type: 'ok',
        text: isArabic
          ? 'تم حذف العنوان المخصص. اضغط "حفظ التغييرات" أدناه.'
          : 'Custom address removed. Click "Save Changes" below.'
      });
    } finally {
      setIsDetectingLocation(false);
    }
  };

  // City Search
  const handleSearchCity = async (q) => {
    setCitySearchQuery(q);
    if (q.trim().length >= 2) {
      const results = await searchCities(q);
      setCitySearchResults(results);
    } else {
      setCitySearchResults([]);
    }
  };

  const handleSelectCity = (city) => {
    setLocalSettings((prev) => ({
      ...prev,
      location: {
        name: city.name,
        country: city.country,
        lat: city.lat,
        lng: city.lng,
        address: '',
        timezone: city.timezone,
        isAuto: false,
        source: 'city'
      },
      method: city.method || prev.method
    }));
    setCitySearchQuery('');
    setCitySearchResults([]);
    setLocationStatus({
      type: 'ok',
      text: isArabic
        ? `✓ تم تحديد المدينة: ${city.name}، ${city.country}. اضغط "حفظ التغييرات" أدناه.`
        : `✓ City set to ${city.name}, ${city.country}. Click Save Settings below.`
    });
  };

  // Select custom audio file
  const handlePickCustomFile = async () => {
    if (window.electronAPI?.pickCustomSound) {
      const filePath = await window.electronAPI.pickCustomSound();
      if (filePath) {
        setLocalSettings((prev) => ({
          ...prev,
          audio: {
            ...prev.audio,
            reciter: 'custom',
            customSoundPath: filePath
          }
        }));
      }
    } else {
      alert(isArabic ? 'ميزة اختيار ملف صوتي خاص متوفرة في تطبيق سطح المكتب.' : 'Custom sound picker is available in the Desktop application.');
    }
  };

  // Audio test
  const handleToggleTestAudio = () => {
    if (isTestingAudio) {
      audioService.stopAdhan();
      setIsTestingAudio(false);
    } else {
      setIsTestingAudio(true);
      audioService.playPreview(
        localSettings.audio.reciter,
        localSettings.audio.volume,
        localSettings.audio.customSoundPath
      );
      const unsub = audioService.subscribe((state) => {
        if (!state.isPlaying) {
          setIsTestingAudio(false);
          unsub();
        }
      });
    }
  };

  const [isTestingStartupAudio, setIsTestingStartupAudio] = useState(false);

  const handleToggleTestStartupAudio = () => {
    if (isTestingStartupAudio) {
      audioService.stopAdhan();
      setIsTestingStartupAudio(false);
    } else {
      setIsTestingStartupAudio(true);
      audioService.playStartupAudio(localSettings.audio.volume);
      const unsub = audioService.subscribe((state) => {
        if (!state.isPlaying) {
          setIsTestingStartupAudio(false);
          unsub();
        }
      });
    }
  };

  const [isTestingDua, setIsTestingDua] = useState(false);

  const handleToggleTestDua = () => {
    if (isTestingDua) {
      audioService.stopAdhan();
      setIsTestingDua(false);
    } else {
      setIsTestingDua(true);
      audioService.playDuaAfterAdhan(localSettings.audio.volume);
      const unsub = audioService.subscribe((state) => {
        if (!state.isPlaying || state.prayerId !== 'dua') {
          setIsTestingDua(false);
          unsub();
        }
      });
    }
  };

  const handleSave = async () => {
    let settingsToSave = { ...localSettings };

    // If user typed an address query that hasn't been selected/applied yet
    const trimmedAddress = (addressQuery || '').trim();
    if (
      trimmedAddress &&
      trimmedAddress.length >= 3 &&
      trimmedAddress !== localSettings.location.address &&
      (!localSettings.location.address || !localSettings.location.address.includes(trimmedAddress))
    ) {
      const resolvedLoc = await applyAddressQuery(trimmedAddress);
      if (resolvedLoc) {
        settingsToSave.location = resolvedLoc;
      }
    } else if (!trimmedAddress && localSettings.location.address) {
      // If the address field was cleared, clear the saved address too
      settingsToSave.location = {
        ...settingsToSave.location,
        address: ''
      };
    }

    savedFontSizeRef.current = settingsToSave.app?.fontSize || 'normal';
    onSaveSettings(settingsToSave);
    // Apply startup setting to electron main process if available
    if (window.electronAPI?.setAutostart) {
      window.electronAPI.setAutostart(settingsToSave.app.startOnBoot);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-gradient-to-b from-emerald-950 to-teal-950 border border-emerald-700/60 rounded-3xl shadow-2xl shadow-emerald-950/90 flex flex-col overflow-hidden text-emerald-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-800/40 bg-emerald-950/60">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isArabic ? 'الإعدادات' : 'Settings & Customization'}
            </h2>
            {!isArabic && (
              <span className="text-xs text-amber-300 font-arabic">
                الإعدادات
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-emerald-800/60 text-emerald-300 hover:text-white transition"
            title={isArabic ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center px-4 py-2 border-b border-emerald-800/30 bg-emerald-900/30 gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-md'
                    : 'text-emerald-300 hover:bg-emerald-800/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'updates' &&
                  (updateState?.status === 'downloaded' || updateState?.status === 'available') && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  )}
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: LOCATION */}
          {activeTab === 'location' && (
            <div className="space-y-6">
              {/* Guard rail warning if still using approximate IP location */}
              {isDefaultOrIpLocation(localSettings.location) && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-amber-900/60 to-amber-950/80 border-2 border-amber-500/60 shadow-lg shadow-amber-950/40 flex items-start gap-3 text-xs text-amber-200 animate-fade-in">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-amber-300 block text-xs uppercase tracking-wide">
                      {isArabic ? `موقع تقريبي عبر الإنترنت (${localSettings.location.name})` : `Approximate IP Location Active (${localSettings.location.name})`}
                    </strong>
                    <p className="text-amber-100/90 text-xs mt-0.5 leading-relaxed">
                      {isArabic ? (
                        <>تحديد الموقع بالإنترنت تقريبي ويمر عبر مزودات الخدمة الإقليمية (يبعد ٢٠-٥٠ كم). للحصول على مواقيت فلكية دقيقة واتجاه قبلة مضبوط، يرجى استخدام <strong>أداة إدخال العنوان</strong> أدناه.</>
                      ) : (
                        <>Internet IP geolocation is estimated and often routes through regional ISP hubs (20–50 km away). For pinpoint astronomical prayer times and exact Qibla alignment, use the <strong>Auto-Fill Street Address</strong> tool below.</>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Current Active Location */}
              <div className="p-4 rounded-2xl bg-emerald-900/40 border border-emerald-700/40 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block">
                      {isArabic ? 'الموقع الحالي' : 'Current Location'}
                    </span>
                    {isDefaultOrIpLocation(localSettings.location) ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {isArabic ? '⚠️ موقع تقريبي (IP)' : '⚠️ Unverified IP'}
                      </span>
                    ) : localSettings.location.source === 'address' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {isArabic ? '✓ عنوان مؤكد' : '✓ Verified Street Address'}
                      </span>
                    ) : localSettings.location.source === 'gps' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        {isArabic ? '✓ موقع دقيق (GPS)' : '✓ Device GPS'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {isArabic ? '✓ موقع مخصص' : '✓ Custom Location'}
                      </span>
                    )}
                  </div>

                  <div className="text-base font-bold text-white mt-1">
                    {localSettings.location.name}
                    {localSettings.location.country ? `, ${localSettings.location.country}` : ''}
                  </div>

                  {localSettings.location.address && (
                    <div className="flex items-center justify-between gap-2 mt-1.5 p-2 rounded-xl bg-emerald-950/60 border border-emerald-800/40">
                      <div className="text-xs text-amber-200/90 font-medium flex items-start gap-1 min-w-0">
                        <span className="text-amber-400 shrink-0">📍</span>
                        <span className="break-words line-clamp-1">{localSettings.location.address}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearSavedAddress}
                        className="text-[10px] text-red-300 hover:text-white bg-red-950/50 hover:bg-red-900/70 border border-red-700/50 px-2 py-0.5 rounded-lg transition shrink-0 cursor-pointer font-medium"
                        title={isArabic ? 'حذف العنوان المحفوظ والعودة للتحديد التلقائي' : 'Remove saved address and revert to auto-detected location'}
                      >
                        {isArabic ? 'حذف العنوان' : 'Clear Address'}
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-emerald-400 mt-1">
                    {isArabic ? (
                      <>
                        خط العرض: <span dir="ltr" className="inline-block font-mono">{localSettings.location.lat.toFixed(6)}°</span> • خط الطول:{' '}
                        <span dir="ltr" className="inline-block font-mono">{localSettings.location.lng.toFixed(6)}°</span>
                      </>
                    ) : (
                      <span className="font-mono">
                        Lat: {localSettings.location.lat.toFixed(6)}° • Lng: {localSettings.location.lng.toFixed(6)}°
                      </span>
                    )}
                  </div>
                  <div dir="ltr" className={`text-[11px] text-emerald-500 font-mono mt-0.5 ${isArabic ? 'text-right' : ''}`}>
                    {formatDMS(localSettings.location.lat, true)} • {formatDMS(localSettings.location.lng, false)}
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={handleDetectGps}
                    disabled={isDetectingGps}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-xs font-bold text-emerald-950 transition shadow cursor-pointer"
                  >
                    <Crosshair className={`w-3.5 h-3.5 ${isDetectingGps ? 'animate-spin' : ''}`} />
                    <span>{isDetectingGps ? (isArabic ? 'جارٍ التحديد...' : 'Locating...') : (isArabic ? 'تحديد دقيق (GPS)' : 'Precise GPS')}</span>
                  </button>
                  <button
                    onClick={handleDetectLocation}
                    disabled={isDetectingLocation}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-xs font-semibold text-white border border-emerald-600/50 transition shadow cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                    <span>{isDetectingLocation ? (isArabic ? 'جارٍ البحث...' : 'Detecting...') : (isArabic ? 'تحديد تلقائي (تقريبي)' : 'Approx. by IP')}</span>
                  </button>
                </div>
              </div>

              {locationStatus && (
                <div
                  className={`px-4 py-2.5 rounded-xl text-xs border ${
                    locationStatus.type === 'error'
                      ? 'bg-red-900/30 border-red-700/50 text-red-200'
                      : locationStatus.type === 'ok'
                      ? 'bg-emerald-800/40 border-emerald-500/50 text-emerald-100'
                      : 'bg-amber-900/20 border-amber-700/40 text-amber-100'
                  }`}
                >
                  {locationStatus.text}
                </div>
              )}

              {/* 1. AUTO-FILL FROM STREET ADDRESS (PRIMARY & RECOMMENDED) */}
              <div
                className={`p-4 rounded-2xl bg-gradient-to-br from-emerald-900/60 to-emerald-950/80 border transition-all ${
                  highlightAddress
                    ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-xl shadow-amber-500/20'
                    : 'border-emerald-700/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                        {isArabic ? 'تحديد الموقع بالعنوان أو الرمز البريدي' : 'Auto-Fill From Street Address'}
                      </label>
                      <span className="text-[11px] text-emerald-300/80">
                        {isArabic
                          ? 'أدخل اسم الشارع، أو الرمز البريدي، أو المعلم لجلب إحداثيات GPS الدقيقة'
                          : 'Type your street address, postal code, or building to fetch exact GPS coordinates'}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {isArabic ? 'موصى به' : 'Recommended'}
                  </span>
                </div>

                <div className="relative mt-2">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 flex items-center">
                      <input
                        ref={addressInputRef}
                        type="text"
                        value={addressQuery}
                        onChange={(e) => handleAddressInputChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            applyAddressQuery(addressQuery);
                          }
                        }}
                        placeholder={isArabic ? 'مثال: اسم الشارع، المدينة، الرمز البريدي، أو أقرب معلم...' : 'e.g. 100 Main St, City, Postal / Zip Code or Landmark...'}
                        className="w-full ps-10 pe-16 py-2.5 rounded-xl bg-emerald-950/80 border border-emerald-700/70 text-white placeholder-emerald-400/50 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400/60 shadow-inner"
                      />
                      <Home className="w-4 h-4 text-emerald-400/70 absolute start-3.5 pointer-events-none" />
                      <div className="absolute end-3 flex items-center gap-1.5">
                        {isSearchingAddress && (
                          <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                        )}
                        {addressQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setAddressQuery('');
                              setAddressResults([]);
                            }}
                            className="p-1 rounded-md text-emerald-400 hover:text-white hover:bg-emerald-800/50 transition cursor-pointer"
                            title={isArabic ? 'مسح النص' : 'Clear address text'}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => applyAddressQuery(addressQuery)}
                      disabled={isSearchingAddress || !addressQuery.trim()}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-xs font-bold text-emerald-950 transition shadow shrink-0 flex items-center gap-1.5 cursor-pointer"
                    >
                      {isSearchingAddress ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>{isArabic ? 'تطبيق' : 'Apply'}</span>
                    </button>
                  </div>

                  {/* Address Autocomplete Results Dropdown */}
                  {addressResults.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 max-h-60 overflow-y-auto rounded-xl bg-emerald-950 border border-amber-500/50 shadow-2xl z-30 divide-y divide-emerald-800/60">
                      {addressResults.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSelectAddress(item)}
                          className="px-4 py-3 hover:bg-emerald-800/70 cursor-pointer transition flex items-start justify-between gap-3 text-xs group"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-white group-hover:text-amber-300 transition flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">{item.primaryText}</span>
                            </div>
                            <div className="text-[11px] text-emerald-300/80 mt-0.5 line-clamp-1">
                              {item.secondaryText}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className={`font-mono text-[10px] text-amber-300/90 bg-emerald-900/90 px-2 py-0.5 rounded border border-emerald-700/60 ${isArabic ? 'font-arabic' : ''}`}>
                              {isArabic ? `${toArabicDigits(item.lat.toFixed(4))}°، ${toArabicDigits(item.lng.toFixed(4))}°` : `${item.lat.toFixed(4)}°, ${item.lng.toFixed(4)}°`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-emerald-400/70 mt-2">
                  {isArabic
                    ? 'اختيار العنوان يحدد موقع منزلك أو شارعك بدقة متناهية عبر إحداثيات GPS لمحاذاة خط القبلة وحساب مواقيت الصلاة بدقة.'
                    : 'Selecting an address resolves your home or street directly into high-precision GPS coordinates for exact Qibla alignment and accurate prayer times.'}
                </p>
              </div>

              {/* Paste Exact Coordinates */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  {isArabic ? 'لصق إحداثيات مباشرة' : 'Paste Exact Coordinates'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coordPaste}
                    onChange={(e) => setCoordPaste(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyPastedCoords()}
                    placeholder={`43.672943, -79.746344  or  N 43° 40' 22.595'' W 79° 44' 46.837''`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white placeholder-emerald-400/50 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                  />
                  <button
                    onClick={handleApplyPastedCoords}
                    disabled={!coordPaste.trim()}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    {isArabic ? 'تطبيق' : 'Apply'}
                  </button>
                </div>
                <p className="text-[11px] text-emerald-400/70">
                  {isArabic
                    ? 'يقبل الإحداثيات العشرية أو بالدرجات والدقائق والثواني، مثل المنسوخة من خرائط Google أو gps-coordinates.net.'
                    : 'Accepts decimal or degrees/minutes/seconds, e.g. copied from gps-coordinates.net or Google Maps.'}
                </p>
              </div>

              {/* City Search */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  {isArabic ? 'البحث عن مدينة حول العالم' : 'Search City Worldwide'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={citySearchQuery}
                    onChange={(e) => handleSearchCity(e.target.value)}
                    placeholder={isArabic ? 'أدخل اسم المدينة (مثال: القاهرة، مكة، لندن، إسطنبول)...' : 'Type city name (e.g. London, Cairo, New York, Istanbul)...'}
                    className="w-full px-4 py-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white placeholder-emerald-400/50 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                  />
                  {citySearchResults.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto rounded-xl bg-emerald-950 border border-emerald-700/60 shadow-2xl z-20 divide-y divide-emerald-800/40">
                      {citySearchResults.map((city, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSelectCity(city)}
                          className="px-4 py-2.5 hover:bg-emerald-800/60 cursor-pointer flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-white">{city.name}</span>
                          <span className="text-[11px] text-emerald-400">{city.country}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Manual Coordinate Inputs */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-medium text-emerald-300 block mb-1">
                    {isArabic ? 'خط العرض' : 'Latitude'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    dir="ltr"
                    value={localSettings.location.lat}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        location: { ...prev.location, lat: parseFloat(e.target.value) || 0, isAuto: false }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-emerald-300 block mb-1">
                    {isArabic ? 'خط الطول' : 'Longitude'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    dir="ltr"
                    value={localSettings.location.lng}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        location: { ...prev.location, lng: parseFloat(e.target.value) || 0, isAuto: false }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white text-xs font-mono"
                  />
                </div>
              </div>
              <button
                onClick={handleRefreshPlaceName}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-800 text-[11px] font-semibold text-emerald-200 border border-emerald-700/50 transition cursor-pointer"
              >
                <MapPin className="w-3 h-3" />
                <span>{isArabic ? 'تحديث اسم المكان من الإحداثيات' : 'Update place name from coordinates'}</span>
              </button>
            </div>
          )}

          {/* TAB 2: CALCULATION METHOD */}
          {activeTab === 'method' && (
            <div className="space-y-6">
              {/* Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
                  {isArabic ? 'طريقة حساب مواقيت الصلاة' : 'Calculation Method'}
                </label>
                <select
                  value={localSettings.method}
                  onChange={(e) => setLocalSettings((prev) => ({ ...prev, method: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white text-xs focus:outline-none"
                >
                  {CALCULATION_METHODS.map((m) => (
                    <option key={m.id} value={m.id} className="bg-emerald-950 text-white">
                      {isArabic && m.nameAr ? m.nameAr : m.name} ({isArabic && m.regionAr ? m.regionAr : m.region})
                    </option>
                  ))}
                </select>
              </div>

              {/* Asr Juristic Method (Madhab) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
                  {isArabic ? 'المذهب الفقهي (صلاة العصر)' : 'Asr Juristic Method (Madhab)'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {MADHABS.map((madhab) => {
                    const isSelected = localSettings.madhab === madhab.id;
                    return (
                      <button
                        key={madhab.id}
                        type="button"
                        onClick={() => setLocalSettings((prev) => ({ ...prev, madhab: madhab.id }))}
                        className={`p-3 rounded-2xl border ${isArabic ? 'text-right' : 'text-left'} transition cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-800 border-amber-400 text-white shadow-md'
                            : 'bg-emerald-900/40 border-emerald-800/40 text-emerald-200'
                        }`}
                      >
                        <div className={`font-bold text-xs ${isArabic ? 'font-arabic' : ''}`}>
                          {isArabic && madhab.nameAr ? madhab.nameAr : madhab.name}
                        </div>
                        <div className="text-[11px] text-emerald-400/80 mt-1">
                          {isArabic && madhab.descAr ? madhab.descAr : madhab.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* High Latitude Adjustment */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
                  {isArabic ? 'قاعدة المناطق ذات خطوط العرض العالية' : 'High Latitude Adjustment Rule'}
                </label>
                <select
                  value={localSettings.highLatRule}
                  onChange={(e) => setLocalSettings((prev) => ({ ...prev, highLatRule: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-white text-xs"
                >
                  {HIGH_LATITUDE_RULES.map((r) => (
                    <option key={r.id} value={r.id} className="bg-emerald-950 text-white">
                      {isArabic && r.nameAr ? r.nameAr : r.name} - {isArabic && r.descAr ? r.descAr : r.desc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hijri Date Offset */}
              <div className="space-y-2 pt-2 border-t border-emerald-800/30">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                    {isArabic ? 'تعديل التاريخ الهجري' : 'Hijri Calendar Day Adjustment'}
                  </label>
                  <span className={`text-xs ${isArabic ? 'font-arabic' : 'font-mono'} font-bold text-amber-300`}>
                    {isArabic
                      ? formatArabicDayOffset(localSettings.app.hijriOffset)
                      : `${localSettings.app.hijriOffset > 0 ? `+${localSettings.app.hijriOffset}` : localSettings.app.hijriOffset} Days`}
                  </span>
                </div>
                <div dir="ltr" className="flex items-center gap-2">
                  {[-2, -1, 0, 1, 2].map((offset) => (
                    <button
                      key={offset}
                      type="button"
                      onClick={() =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          app: { ...prev.app, hijriOffset: offset }
                        }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        localSettings.app.hijriOffset === offset
                          ? 'bg-amber-400 text-emerald-950'
                          : 'bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800'
                      }`}
                    >
                      {isArabic ? toArabicDigits(offset > 0 ? `+${offset}` : offset) : (offset > 0 ? `+${offset}` : offset)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ADHAN & AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-6">
              {/* Reciter Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
                  {isArabic ? 'اختيار المؤذن (للصلوات الخمس)' : 'Adhan Reciter (Muadhin)'}
                </label>
                <div className="space-y-2">
                  {RECITERS.filter((r) => !r.fajrOnly).map((r) => {
                    const isSelected = localSettings.audio.reciter === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() =>
                          setLocalSettings((prev) => ({
                            ...prev,
                            audio: { ...prev.audio, reciter: r.id }
                          }))
                        }
                        className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                          isSelected
                            ? 'bg-emerald-800 border-amber-400 text-white shadow'
                            : 'bg-emerald-900/40 border-emerald-800/40 text-emerald-200 hover:bg-emerald-900/60'
                        }`}
                      >
                        <div>
                          <div className={`font-bold text-xs ${isArabic ? 'font-arabic' : ''}`}>
                            {isArabic && r.nameAr ? r.nameAr : r.name}
                          </div>
                          <div className="text-[11px] text-emerald-400/80">
                            {isArabic && r.descAr ? r.descAr : r.desc}
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom sound file selector if selected */}
              {localSettings.audio.reciter === 'custom' && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-900/40 border border-emerald-700/40">
                  <button
                    onClick={handlePickCustomFile}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-emerald-950 font-bold text-xs cursor-pointer"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>{isArabic ? 'استعراض ملف MP3 / WAV' : 'Browse MP3 / WAV'}</span>
                  </button>
                  <span className="text-xs text-emerald-300 truncate max-w-sm">
                    {localSettings.audio.customSoundPath || (isArabic ? 'لم يتم اختيار ملف صوتي بعد' : 'No custom file selected yet')}
                  </span>
                </div>
              )}

              {/* Volume Slider & Test Button */}
              <div className="space-y-2 pt-2 border-t border-emerald-800/30">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                    {isArabic ? 'مستوى الصوت' : 'Volume Level'}
                  </label>
                  <span className={`text-xs ${isArabic ? 'font-arabic' : 'font-mono'} font-bold text-amber-300`}>
                    {isArabic ? `${toArabicDigits(Math.round(localSettings.audio.volume * 100))}٪` : `${Math.round(localSettings.audio.volume * 100)}%`}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={localSettings.audio.volume}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        audio: { ...prev.audio, volume: parseFloat(e.target.value) }
                      }))
                    }
                    className="w-full accent-amber-400 h-2 bg-emerald-900 rounded-lg cursor-pointer"
                  />
                  <button
                    onClick={handleToggleTestAudio}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-xs font-semibold text-white whitespace-nowrap border border-emerald-600/40 transition cursor-pointer"
                  >
                    {isTestingAudio ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{isArabic ? 'إيقاف' : 'Stop'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current text-amber-400" />
                        <span>{isArabic ? 'تجربة الصوت' : 'Test Audio'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Auto play Dua After Adhan */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div className="flex-1 pe-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white block">
                      {isArabic ? 'تشغيل دعاء ما بعد الأذان تلقائياً' : 'Auto-Play Post-Adhan Dua'}
                    </span>
                    {!isArabic && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/30 font-arabic">
                        دعاء بعد الأذان
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                    {isArabic ? 'تشغيل الدعاء المأثور تلقائياً فور انتهاء الأذان' : 'Automatically recites the Dua upon Adhan completion'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleTestDua}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                      isTestingDua
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-emerald-800/80 hover:bg-emerald-700 border-emerald-600/50 text-emerald-100 hover:text-white'
                    }`}
                    title={isArabic ? 'معاينة تلاوة دعاء ما بعد الأذان' : 'Preview Post-Adhan Dua recitation'}
                  >
                    {isTestingDua ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>{isArabic ? 'إيقاف' : 'Stop'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current text-amber-400" />
                        <span>{isArabic ? 'معاينة الدعاء' : 'Preview Dua'}</span>
                      </>
                    )}
                  </button>
                  <input
                    type="checkbox"
                    checked={localSettings.audio.autoPlayDua}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        audio: { ...prev.audio, autoPlayDua: e.target.checked }
                      }))
                    }
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Mute Other PC Audio During Adhan */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-900/40 border border-emerald-700/40 hover:border-emerald-500/50 transition">
                <div className="space-y-1 max-w-[80%]">
                  <div className="flex items-center gap-2">
                    <VolumeX className="w-4 h-4 text-amber-400 shrink-0" />
                    <label className="text-sm font-bold text-white block">
                      {isArabic ? 'كتم أصوات الحاسوب الأخرى أثناء الأذان' : 'Mute other PC audio during Adhan'}
                    </label>
                  </div>
                  <p className="text-xs text-emerald-200/80 leading-relaxed">
                    {isArabic
                      ? 'يقوم بكتم أصوات الوسائط والمتصفحات والبرامج الأخرى في حاسوبك تلقائياً أثناء رفع الأذان، ثم استعادتها فور انتهائه.'
                      : 'Automatically silences media, browsers, music, and background apps while the Adhan is playing, then restores them when it finishes.'}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(localSettings.audio.muteOtherAudio)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setLocalSettings((prev) => ({
                      ...prev,
                      audio: { ...prev.audio, muteOtherAudio: checked }
                    }));
                    if (window.electronAPI?.setMuteOtherAudio) {
                      window.electronAPI.setMuteOtherAudio(checked);
                    }
                  }}
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 4: REMINDERS */}
          {activeTab === 'reminders' && (
            <div className="space-y-6">
              {/* Pre-Adhan Reminder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-white block">
                      {isArabic ? 'تنبيه قبل دخول وقت الصلاة' : 'Pre-Adhan Reminder'}
                    </label>
                    <span className="text-[11px] text-emerald-300/80">
                      {isArabic ? 'تنبيهك قبل الأذان بدقائق للاستعداد والوضوء' : 'Notifies you minutes before prayer time to prepare for wudu'}
                    </span>
                  </div>
                  <span className={`text-xs ${isArabic ? 'font-arabic' : 'font-mono'} font-bold text-amber-300`}>
                    {localSettings.reminders.preAdhanMinutes === 0
                      ? (isArabic ? 'معطّل' : 'Disabled')
                      : (isArabic ? `${formatArabicMinutes(localSettings.reminders.preAdhanMinutes)} قبل الأذان` : `${localSettings.reminders.preAdhanMinutes} min before`)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[0, 5, 10, 15, 20].map((mins) => (
                    <button
                      key={mins}
                      onClick={() =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          reminders: { ...prev.reminders, preAdhanMinutes: mins }
                        }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        localSettings.reminders.preAdhanMinutes === mins
                          ? 'bg-amber-400 text-emerald-950'
                          : 'bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800'
                      }`}
                    >
                      {mins === 0 ? (isArabic ? 'معطّل' : 'Off') : (isArabic ? `${toArabicDigits(mins)} د` : `${mins}m`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Iqamah Reminder */}
              <div className="space-y-2 pt-4 border-t border-emerald-800/30">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-white block">
                      {isArabic ? 'تنبيه إقامة الصلاة' : 'Iqamah Congregation Reminder'}
                    </label>
                    <span className="text-[11px] text-emerald-300/80">
                      {isArabic ? 'تنبيهك عند دخول وقت إقامة الصلاة بعد الأذان' : 'Notifies you when congregational prayer starts after Adhan'}
                    </span>
                  </div>
                  <span className={`text-xs ${isArabic ? 'font-arabic' : 'font-mono'} font-bold text-amber-300`}>
                    {localSettings.reminders.iqamahMinutes === 0
                      ? (isArabic ? 'معطّل' : 'Disabled')
                      : (isArabic ? `${formatArabicMinutes(localSettings.reminders.iqamahMinutes)} بعد الأذان` : `${localSettings.reminders.iqamahMinutes} min after`)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[0, 10, 15, 20, 25, 30].map((mins) => (
                    <button
                      key={mins}
                      onClick={() =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          reminders: { ...prev.reminders, iqamahMinutes: mins }
                        }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        localSettings.reminders.iqamahMinutes === mins
                          ? 'bg-amber-400 text-emerald-950'
                          : 'bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800'
                      }`}
                    >
                      {mins === 0 ? (isArabic ? 'معطّل' : 'Off') : (isArabic ? `${toArabicDigits(mins)} د` : `${mins}m`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: TIME ADJUSTMENTS */}
          {activeTab === 'adjustments' && (
            <div className="space-y-4">
              <p className="text-xs text-emerald-300/80">
                {isArabic
                  ? 'إضافة أو إنقاص دقائق لكل صلاة لمطابقة تقويم مسجدك المحلي بدقة.'
                  : "Add or subtract minutes for each prayer to match your local mosque's exact timetable."}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((p) => {
                  const val = localSettings.adjustments[p] || 0;
                  return (
                    <div
                      key={p}
                      className="p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40 text-center"
                    >
                      <span className={`text-xs font-bold uppercase text-amber-300 block ${isArabic ? 'font-arabic text-sm' : ''}`}>
                        {isArabic ? t(p, 'ar') : p}
                      </span>
                      <div dir="ltr" className="flex items-center justify-center gap-2 mt-2">
                        <button
                          onClick={() =>
                            setLocalSettings((prev) => ({
                              ...prev,
                              adjustments: {
                                ...prev.adjustments,
                                [p]: Math.max(-60, (prev.adjustments[p] || 0) - 1)
                              }
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className={`text-sm font-bold text-white w-8 ${isArabic ? 'font-arabic' : 'font-mono'}`}>
                          {isArabic ? toArabicDigits(val > 0 ? `+${val}` : val) : (val > 0 ? `+${val}` : val)}
                        </span>
                        <button
                          onClick={() =>
                            setLocalSettings((prev) => ({
                              ...prev,
                              adjustments: {
                                ...prev.adjustments,
                                [p]: Math.min(60, (prev.adjustments[p] || 0) + 1)
                              }
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 6: PREFERENCES */}
          {activeTab === 'app' && (
            <div className="space-y-4">
              {/* 12h vs 24h */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {isArabic ? 'نظام ٢٤ ساعة' : '24-Hour Time Format'}
                  </span>
                  <span className="text-[11px] text-emerald-300/80">
                    {isArabic ? 'عرض الأوقات بصيغة ٢٤ ساعة (مثال: ١٨:٣٠)' : 'Display times in 24h format (e.g. 18:30)'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.app.is24Hour}
                  onChange={(e) =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      app: { ...prev.app, is24Hour: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>

              {/* Minimize to Tray */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {isArabic ? 'التصغير إلى شريط المهام' : 'Minimize to System Tray'}
                  </span>
                  <span className="text-[11px] text-emerald-300/80">
                    {isArabic
                      ? 'يبقى التطبيق يعمل في الخلفية عند إغلاق النافذة حتى يُرفع الأذان في وقته'
                      : 'Keeps running quietly in tray when window is closed so Adhan still plays'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.app.minimizeToTray}
                  onChange={(e) =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      app: { ...prev.app, minimizeToTray: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>

              {/* Launch on Startup */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {isArabic ? 'تشغيل تلقائي مع بدء تشغيل الجهاز' : 'Start on System Startup'}
                  </span>
                  <span className="text-[11px] text-emerald-300/80">
                    {isArabic
                      ? 'تشغيل AthanTime تلقائياً في الخلفية عند إقلاع النظام'
                      : 'Automatically launch AthanTime on Windows, macOS, or Linux boot'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.app.startOnBoot}
                  onChange={(e) =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      app: { ...prev.app, startOnBoot: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>

              {/* Startup Audio (Bismillah) */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div className="flex-1 pe-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white block">
                      {isArabic ? 'تشغيل البسملة عند بدء التشغيل' : 'Play Bismillah on Startup'}
                    </span>
                    {!isArabic && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/30 font-arabic">
                        بسم الله الرحمن الرحيم
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                    {isArabic
                      ? 'تلاوة «بسم الله الرحمن الرحيم» عند بدء تشغيل الجهاز أو فتح التطبيق'
                      : 'Plays the recitation of "Bismillah ir-Rahman ir-Rahim" when your computer or the app starts'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleTestStartupAudio}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                      isTestingStartupAudio
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-emerald-800/80 hover:bg-emerald-700 border-emerald-600/50 text-emerald-100 hover:text-white'
                    }`}
                    title={isArabic ? 'استماع لتلاوة البسملة' : 'Listen to the startup recitation'}
                  >
                    {isTestingStartupAudio ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>{isArabic ? 'إيقاف' : 'Stop'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current text-amber-400" />
                        <span>{isArabic ? 'تجربة' : 'Test'}</span>
                      </>
                    )}
                  </button>
                  <input
                    type="checkbox"
                    checked={localSettings.app.playStartupAudio ?? true}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        app: { ...prev.app, playStartupAudio: e.target.checked }
                      }))
                    }
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Language Selection */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white block">
                      {isArabic ? 'لغة التطبيق' : 'App Language'}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                    {isArabic ? 'اختر اللغة لواجهة المستخدم بالكامل' : 'Select English or Arabic for interface and timetable'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-950/70 p-1 rounded-xl border border-emerald-800/60">
                  <button
                    type="button"
                    onClick={() =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        app: { ...prev.app, language: 'en' }
                      }))
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      localSettings.app.language !== 'ar'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-emerald-300 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        app: { ...prev.app, language: 'ar' }
                      }))
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition font-arabic cursor-pointer ${
                      localSettings.app.language === 'ar'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-emerald-300 hover:text-white'
                    }`}
                  >
                    العربية
                  </button>
                </div>
              </div>

              {/* Font Size Selection */}
              <div className="p-3.5 rounded-2xl bg-emerald-900/40 border border-emerald-800/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-white block">
                        {isArabic ? 'حجم الخط' : 'Font Size'}
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                      {isArabic
                        ? 'ضبط حجم النصوص في جميع شاشات التطبيق لراحة القراءة'
                        : 'Adjust text size across the entire app for comfortable reading'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-emerald-950/70 p-1 rounded-xl border border-emerald-800/60">
                    {[
                      { id: 'small', label: isArabic ? 'صغير' : 'Small' },
                      { id: 'normal', label: isArabic ? 'متوسط' : 'Normal' },
                      { id: 'large', label: isArabic ? 'كبير' : 'Large' },
                      { id: 'xlarge', label: isArabic ? 'كبير جداً' : 'Extra Large' }
                    ].map((opt) => {
                      const active = (localSettings.app.fontSize || 'normal') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setLocalSettings((prev) => ({
                              ...prev,
                              app: { ...prev.app, fontSize: opt.id }
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-emerald-950 shadow'
                              : 'text-emerald-300 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs text-emerald-100 flex items-center justify-between gap-2">
                  <span>
                    {isArabic
                      ? 'معاينة: حان وقت صلاة المغرب — مواقيت الصلاة والأذان بدقة عالية'
                      : 'Preview: Maghrib prayer time — Clear, comfortable typography across AthanTime'}
                  </span>
                </div>
              </div>

              {/* Show Hadith of the Day */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white block">
                      {isArabic ? 'عرض حديث اليوم' : 'Show Hadith of the Day'}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                    {isArabic
                      ? 'عرض حديث نبوي شريف متجدد يومياً على الشاشة الرئيسية'
                      : 'Display a daily Prophetic Hadith with Arabic calligraphy & translation on the main page'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.app.showHadith ?? true}
                  onChange={(e) =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      app: { ...prev.app, showHadith: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 7: UPDATES & CHANGELOG */}
          {activeTab === 'updates' && (
            <div className="space-y-5">
              {/* Version & Update Status Card */}
              <div className="p-4 rounded-2xl bg-emerald-900/50 border border-emerald-700/50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-amber-200 tracking-wide">AthanTime</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-700/70 text-[11px] font-mono font-bold text-emerald-200">
                        v{appVersion}
                      </span>
                      {updateState?.status === 'up-to-date' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-semibold text-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          {isArabic ? 'محدّث' : 'Up to date'}
                        </span>
                      )}
                      {updateState?.status === 'downloaded' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[10px] font-semibold text-amber-200">
                          <Sparkles className="w-3 h-3" />
                          {isArabic ? `v${updateState.availableVersion} جاهز` : `v${updateState.availableVersion} Ready`}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-emerald-300/80 mt-1">
                      {updateState?.status === 'checking'
                        ? isArabic ? 'جاري التحقق من وجود تحديثات...' : 'Checking for updates...'
                        : updateState?.status === 'downloading'
                          ? isArabic
                            ? `جاري تنزيل الإصدار v${updateState.availableVersion} (${Math.round(updateState.progress?.percent || 0)}%)...`
                            : `Downloading v${updateState.availableVersion} (${Math.round(updateState.progress?.percent || 0)}%)...`
                          : updateState?.status === 'downloaded'
                            ? isArabic
                              ? `تم تنزيل الإصدار v${updateState.availableVersion}. أعد تشغيل التطبيق للتحديث السريع في الخلفية.`
                              : `Version ${updateState.availableVersion} is ready. Restart for a quick silent update.`
                            : updateState?.status === 'available'
                              ? isArabic
                                ? `يتوفر الإصدار الجديد v${updateState.availableVersion}.`
                                : `Version ${updateState.availableVersion} is available to download.`
                              : updateState?.status === 'error'
                                ? updateState.error
                                : updateState?.lastChecked
                                  ? `${isArabic ? 'آخر تحقق:' : 'Last checked:'} ${new Date(updateState.lastChecked).toLocaleString()}`
                                  : isArabic
                                    ? 'التحديثات التلقائية مفعّلة في الخلفية'
                                    : 'Automatic background updates enabled'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {updateState?.status === 'downloaded' ? (
                      <button
                        type="button"
                        onClick={onInstallUpdate}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold shadow transition cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'إعادة التشغيل والتحديث' : 'Restart & Update'}</span>
                      </button>
                    ) : updateState?.status === 'available' && updateState?.canAutoUpdate ? (
                      <button
                        type="button"
                        onClick={onDownloadUpdate}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold shadow transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'تنزيل التحديث' : 'Download Update'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onCheckForUpdates}
                        disabled={updateState?.status === 'checking' || updateState?.status === 'downloading'}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800/90 hover:bg-emerald-700 disabled:opacity-50 border border-emerald-600/60 text-xs font-semibold text-white transition cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 text-amber-300 ${updateState?.status === 'checking' ? 'animate-spin' : ''}`}
                        />
                        <span>
                          {updateState?.status === 'checking'
                            ? isArabic ? 'جاري التحقق...' : 'Checking...'
                            : isArabic ? 'التحقق من التحديثات' : 'Check for Updates'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar during download */}
                {updateState?.status === 'downloading' && (
                  <div className="space-y-1">
                    <div className="w-full h-2 rounded-full bg-emerald-950 overflow-hidden border border-emerald-800/60">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.round(updateState.progress?.percent || 0))}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Portable / Dev notice */}
                {updateState && (updateState.isPortable || !updateState.isPackaged) && (
                  <div className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2">
                    {updateState.isPortable
                      ? isArabic
                        ? 'أنت تستخدم النسخة المحمولة (Portable). لتفعيل التحديثات التلقائية السريعة استخدم نسخة المثبّت (Setup).'
                        : 'You are running the Portable build. Use the standard Setup build to enable automatic in-place updates.'
                      : isArabic
                        ? 'وضع التطوير: التثبيت التلقائي يعمل في النسخة المثبّتة.'
                        : 'Development mode: automatic in-app updates activate in packaged builds.'}
                  </div>
                )}
              </div>

              {/* Auto-Update Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-900/40 border border-emerald-800/40">
                <div className="pe-3">
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white block">
                      {isArabic ? 'التحديث التلقائي في الخلفية' : 'Automatic Background Updates'}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-300/80 block mt-0.5">
                    {isArabic
                      ? 'التحقق من التحديثات وتنزيلها تلقائياً في الخلفية، ثم إشعارك لإعادة التشغيل والتثبيت.'
                      : 'Automatically check for and download new releases in the background, then notify you with a Restart to Update button.'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.app.autoUpdate ?? true}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setLocalSettings((prev) => ({
                      ...prev,
                      app: { ...prev.app, autoUpdate: checked }
                    }));
                    window.electronAPI?.setAutoUpdate?.(checked);
                  }}
                  className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                />
              </div>

              {/* Pending Update Release Notes */}
              {updateState?.availableVersion && updateState?.releaseNotes?.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      {isArabic
                        ? `ما الجديد في الإصدار v${updateState.availableVersion}`
                        : `What's New in v${updateState.availableVersion}`}
                    </span>
                    {updateState.releaseDate && (
                      <span className="text-[10px] font-mono text-amber-300/80">
                        {String(updateState.releaseDate).slice(0, 10)}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1.5 text-xs text-emerald-100 list-disc list-inside">
                    {updateState.releaseNotes.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bundled Changelog History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-amber-400" />
                    {isArabic ? 'سجل التغييرات والإصدارات' : 'Changelog & Version History'}
                  </h3>
                </div>

                <div className="space-y-3">
                  {CHANGELOG_ENTRIES.map((entry) => {
                    const isCurrent = entry.version === appVersion;
                    const items = isArabic && entry.changesAr ? entry.changesAr : entry.changes;
                    return (
                      <div
                        key={entry.version}
                        className={`p-4 rounded-2xl border space-y-2 ${
                          isCurrent
                            ? 'bg-emerald-900/55 border-amber-400/40'
                            : 'bg-emerald-900/30 border-emerald-800/40'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-950/90 border border-emerald-700/60 text-xs font-mono font-bold text-amber-300">
                              v{entry.version}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {isArabic && entry.titleAr ? entry.titleAr : entry.title}
                            </span>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-semibold border border-amber-400/40">
                                {isArabic ? 'الإصدار الحالي' : 'Installed'}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-emerald-400/80">{entry.date}</span>
                        </div>
                        <ul className="space-y-1 text-xs text-emerald-200/90 list-disc list-inside">
                          {items.map((change, idx) => (
                            <li key={idx}>{change}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-emerald-800/40 bg-emerald-950/60">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-emerald-300 hover:text-white transition"
          >
            {isArabic ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-xs font-bold text-white shadow-lg shadow-emerald-950/60 ring-1 ring-amber-400/50 transition"
          >
            {isArabic ? 'حفظ التغييرات' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
