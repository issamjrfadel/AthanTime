import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Compass,
  Map,
  MapPin,
  ExternalLink,
  Layers,
  Sparkles,
  RotateCcw,
  Navigation,
  Globe2,
  Maximize2,
  AlertTriangle,
  Home,
  Settings
} from 'lucide-react';
import L from 'leaflet';
import { getQiblaInfo, toArabicDigits } from '../services/prayerService';
import { isDefaultOrIpLocation } from '../services/geolocationService';
import { t } from '../services/i18n';

const CARDINALS_AR = {
  N: 'شمال',
  NNE: 'شمال شمال شرق',
  NE: 'شمال شرق',
  ENE: 'شرق شمال شرق',
  E: 'شرق',
  ESE: 'شرق جنوب شرق',
  SE: 'جنوب شرق',
  SSE: 'جنوب جنوب شرق',
  S: 'جنوب',
  SSW: 'جنوب جنوب غرب',
  SW: 'جنوب غرب',
  WSW: 'غرب جنوب غرب',
  W: 'غرب',
  WNW: 'غرب شمال غرب',
  NW: 'شمال غرب',
  NNW: 'شمال شمال غرب'
};

// Holy Kaaba Coordinates (Makkah al-Mukarramah)
const KAABA_COORDS = [21.4225, 39.8262];

/**
 * Calculates intermediate points along a great-circle path (Geodesic)
 * from start to destination using spherical linear interpolation (Slerp)
 */
function getGreatCirclePoints(lat1, lon1, lat2, lon2, numPoints = 120) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;

  const phi1 = toRad(lat1);
  const lam1 = toRad(lon1);
  const phi2 = toRad(lat2);
  const lam2 = toRad(lon2);

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((phi2 - phi1) / 2) ** 2 +
          Math.cos(phi1) * Math.cos(phi2) * Math.sin((lam2 - lam1) / 2) ** 2
      )
    );

  if (d === 0) return [[lat1, lon1]];

  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const f = i / numPoints;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(phi1) * Math.cos(lam1) + B * Math.cos(phi2) * Math.cos(lam2);
    const y = A * Math.cos(phi1) * Math.sin(lam1) + B * Math.cos(phi2) * Math.sin(lam2);
    const z = A * Math.sin(phi1) + B * Math.sin(phi2);

    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lon = toDeg(Math.atan2(y, x));
    points.push([lat, lon]);
  }
  return points;
}

// Map Tile Layer Providers (100% Free & Open, Zero API Key Required)
const TILE_LAYERS = {
  satellite: {
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar, Earthstar Geographics'
  },
  streets: {
    name: 'Streets',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  }
};

export default function QiblaCompass({ coordinates, locationName, location, onOpenSettings, language = 'en' }) {
  const isArabic = language === 'ar';
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'dial'
  const [mapLayer, setMapLayer] = useState('satellite'); // 'satellite' | 'streets'

  const isIpLocation = isDefaultOrIpLocation(location || coordinates);
  const [showGuardRailModal, setShowGuardRailModal] = useState(isIpLocation);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (!isIpLocation) {
      setShowGuardRailModal(false);
    }
  }, [isIpLocation]);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const activeTileLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const polylineGlowRef = useRef(null);
  const polylineCoreRef = useRef(null);
  const previousCoordsRef = useRef({ lat: coordinates.lat, lng: coordinates.lng });

  const qibla = useMemo(() => {
    return getQiblaInfo(coordinates);
  }, [coordinates]);

  // Handle external link to Google Qibla Finder
  const handleOpenGoogleQiblaFinder = () => {
    const url = 'https://qiblafinder.withgoogle.com/';
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Helper to build the user marker icon with directional needle
  const createUserIcon = (bearing) => {
    return L.divIcon({
      className: 'user-marker-container',
      html: `
        <div class="relative flex items-center justify-center user-marker-pulse">
          <div class="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white shadow-lg flex items-center justify-center">
            <div style="transform: rotate(${bearing}deg);" class="transition-transform duration-500">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 19 21 12 17 5 21 12 2" fill="white"></polygon>
              </svg>
            </div>
          </div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  };

  // Initialize or update Leaflet Map
  useEffect(() => {
    if (viewMode !== 'map' || !mapContainerRef.current) return;

    const userLat = coordinates.lat;
    const userLng = coordinates.lng;
    const geodesicPoints = getGreatCirclePoints(userLat, userLng, KAABA_COORDS[0], KAABA_COORDS[1], 120);

    // Create map instance if not already created
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLat, userLng],
        zoom: 16,
        zoomControl: false,
        attributionControl: false
      });

      // Add custom zoom control in top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      // Add Tile Layer
      const selectedTile = TILE_LAYERS[mapLayer] || TILE_LAYERS.satellite;
      const tileLayer = L.tileLayer(selectedTile.url, {
        maxZoom: 19,
        attribution: selectedTile.attribution
      }).addTo(map);
      activeTileLayerRef.current = tileLayer;

      // 1. Outer Glow Polyline
      polylineGlowRef.current = L.polyline(geodesicPoints, {
        color: '#f59e0b',
        weight: 8,
        opacity: 0.45,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // 2. Core Crisp Gold Polyline
      polylineCoreRef.current = L.polyline(geodesicPoints, {
        color: '#fbbf24',
        weight: 3.5,
        opacity: 0.95,
        dashArray: '8, 6',
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      // 3. User Location Marker with direction arrow pointing towards Qibla
      const userMarker = L.marker([userLat, userLng], { icon: createUserIcon(qibla.bearing) }).addTo(map);
      userMarker.bindPopup(`
        <div dir="${isArabic ? 'rtl' : 'ltr'}" style="padding: 4px; text-align: center; font-family: ${isArabic ? "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif" : 'inherit'};">
          <strong style="color: #6ee7c1; font-size: 13px;">📍 ${locationName}</strong>
          <div style="font-size: 11px; color: #a7f3db; margin-top: 4px;">
            ${isArabic ? 'زاوية القبلة:' : 'Qibla Bearing:'} <strong style="color: #fcd34d;">${isArabic ? toArabicDigits(qibla.bearing) : qibla.bearing}° ${isArabic ? (CARDINALS_AR[qibla.cardinal] || qibla.cardinal) : qibla.cardinal}</strong>
          </div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">
            ${isArabic ? 'المسافة:' : 'Distance:'} ${isArabic ? toArabicDigits(qibla.distanceKm.toLocaleString()) : qibla.distanceKm.toLocaleString()} ${isArabic ? 'كم' : 'km'}
          </div>
        </div>
      `);
      userMarkerRef.current = userMarker;

      // 4. Kaaba Marker in Mecca
      const kaabaIcon = L.divIcon({
        className: 'kaaba-marker-container',
        html: `
          <div class="flex items-center justify-center p-1 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-300 shadow-xl border border-amber-200">
            <span style="font-size: 18px; line-height: 1;">🕋</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const kaabaMarker = L.marker(KAABA_COORDS, { icon: kaabaIcon }).addTo(map);
      kaabaMarker.bindPopup(`
        <div dir="${isArabic ? 'rtl' : 'ltr'}" style="padding: 4px; text-align: center; font-family: ${isArabic ? "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif" : 'inherit'};">
          <strong style="color: #fcd34d; font-size: 13px;">🕋 ${isArabic ? 'الكعبة المشرفة' : 'Holy Kaaba'}</strong>
          <div style="font-size: 11px; color: #a7f3db; margin-top: 4px;">
            ${isArabic ? 'المسجد الحرام، مكة المكرمة' : 'Masjid al-Haram, Makkah al-Mukarramah'}
          </div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">
            ${isArabic ? 'إحداثيات الكعبة: ٢١.٤٢٢٥° ش، ٣٩.٨٢٦٢° ق' : 'Target Coordinates: 21.4225° N, 39.8262° E'}
          </div>
        </div>
      `);

      mapInstanceRef.current = map;
      previousCoordsRef.current = { lat: userLat, lng: userLng };
    } else {
      // Map exists: dynamically update layers, polylines, and markers
      const map = mapInstanceRef.current;

      // Update tile layer if switched
      if (activeTileLayerRef.current) {
        map.removeLayer(activeTileLayerRef.current);
      }
      const selectedTile = TILE_LAYERS[mapLayer] || TILE_LAYERS.satellite;
      activeTileLayerRef.current = L.tileLayer(selectedTile.url, {
        maxZoom: 19,
        attribution: selectedTile.attribution
      }).addTo(map);

      // Update user marker position, bearing icon, and popup
      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([userLat, userLng]);
        userMarkerRef.current.setIcon(createUserIcon(qibla.bearing));
        userMarkerRef.current.setPopupContent(`
          <div dir="${isArabic ? 'rtl' : 'ltr'}" style="padding: 4px; text-align: center; font-family: ${isArabic ? "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif" : 'inherit'};">
            <strong style="color: #6ee7c1; font-size: 13px;">📍 ${locationName}</strong>
            <div style="font-size: 11px; color: #a7f3db; margin-top: 4px;">
              ${isArabic ? 'زاوية القبلة:' : 'Qibla Bearing:'} <strong style="color: #fcd34d;">${isArabic ? toArabicDigits(qibla.bearing) : qibla.bearing}° ${isArabic ? (CARDINALS_AR[qibla.cardinal] || qibla.cardinal) : qibla.cardinal}</strong>
            </div>
            <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">
              ${isArabic ? 'المسافة:' : 'Distance:'} ${isArabic ? toArabicDigits(qibla.distanceKm.toLocaleString()) : qibla.distanceKm.toLocaleString()} ${isArabic ? 'كم' : 'km'}
            </div>
          </div>
        `);
      }

      // Update polylines
      if (polylineGlowRef.current) polylineGlowRef.current.setLatLngs(geodesicPoints);
      if (polylineCoreRef.current) polylineCoreRef.current.setLatLngs(geodesicPoints);

      // If user coordinates changed, smoothly animate map view to new location
      const coordsChanged =
        Math.abs(previousCoordsRef.current.lat - userLat) > 0.0001 ||
        Math.abs(previousCoordsRef.current.lng - userLng) > 0.0001;

      if (coordsChanged) {
        previousCoordsRef.current = { lat: userLat, lng: userLng };
        map.flyTo([userLat, userLng], 16, { duration: 1.0 });
      }
    }

    // Invalidate size on load / tab switch
    const timeout = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);

    return () => clearTimeout(timeout);
  }, [viewMode, mapLayer, coordinates, locationName, qibla, isArabic]);

  // Handle dynamic map resize whenever the container or window resizes
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    window.addEventListener('resize', handleResize);
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(mapContainerRef.current);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [viewMode]);

  // Clean up map instance on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Map view controls
  const handleZoomToUser = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([coordinates.lat, coordinates.lng], 16, {
      duration: 1.2
    });
  };

  const handleFitEntireRoute = () => {
    if (!mapInstanceRef.current) return;
    const bounds = L.latLngBounds([
      [coordinates.lat, coordinates.lng],
      KAABA_COORDS
    ]);
    mapInstanceRef.current.flyToBounds(bounds, {
      padding: [50, 50],
      duration: 1.5
    });
  };

  const handleZoomToKaaba = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(KAABA_COORDS, 17, {
      duration: 1.5
    });
  };

  return (
    <div className="space-y-6">
      {/* GUARD RAIL MODAL DIALOG: Appears if location is defaulted to IP */}
      {showGuardRailModal && isIpLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="max-w-md w-full p-6 rounded-3xl bg-gradient-to-b from-emerald-950 via-emerald-900 to-teal-950 border-2 border-amber-500/60 shadow-2xl text-center relative overflow-hidden">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-400/50 flex items-center justify-center text-amber-400 mb-4 shadow-lg shadow-amber-500/20">
              <AlertTriangle className="w-8 h-8 animate-pulse" />
            </div>

            <div className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
              {isArabic ? 'إجراء مطلوب لضبط القبلة بدقة' : 'Action Required for Exact Qibla'}
            </div>

            <h3 className="text-xl font-black text-white">
              {isArabic ? 'تم تحديد موقع تقريبي عبر الإنترنت' : 'Approximate IP Location Detected'}
            </h3>

            <div className={`text-xs text-emerald-100/90 mt-3 leading-relaxed ${isArabic ? 'text-right' : 'text-left'} bg-emerald-950/70 p-3.5 rounded-2xl border border-emerald-800/60 space-y-2`}>
              <p>
                {isArabic ? 'موقعك الحالي محدد تلقائياً عبر عنوان الإنترنت (IP):' : 'Your location is currently defaulted to an estimated IP position:'}
                <br />
                <span className="font-bold text-amber-300">📍 {locationName}</span>{' '}
                <span dir="ltr" className="inline-block font-mono text-[11px] text-emerald-400">
                  ({coordinates.lat.toFixed(4)}°, {coordinates.lng.toFixed(4)}°)
                </span>
              </p>
              <p className="text-amber-200/90">
                {isArabic ? (
                  <>تحديد الموقع عبر الإنترنت قد يختلف بمقدار <strong>٢٠ إلى ٥٠ كم</strong> لأنه يعتمد على مركز مزود الخدمة، مما قد يؤثر على دقة اتجاه القبلة ومواقيت الصلاة.</>
                ) : (
                  <>Internet IP geolocation can be off by <strong>20 to 50 km</strong> because it points to your provider's regional server hub. This offset alters your Qibla line and can shift prayer timings.</>
                )}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={() => {
                  setShowGuardRailModal(false);
                  onOpenSettings?.('location', { highlightAddress: true });
                }}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-emerald-950 font-bold text-sm shadow-xl shadow-amber-500/25 transition transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Home className="w-4 h-4" />
                <span>{isArabic ? 'إدخال العنوان بدقة في الإعدادات' : 'Auto-Fill My Address in Settings'}</span>
              </button>

              <button
                onClick={() => setShowGuardRailModal(false)}
                className="w-full py-2 rounded-xl hover:bg-emerald-900/60 text-xs font-semibold text-emerald-300 hover:text-white transition"
              >
                {isArabic ? 'المتابعة بالموقع التقريبي' : 'Continue with Approximate Location'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GUARD RAIL PERSISTENT BANNER: Shown if location is approximate IP */}
      {isIpLocation && !bannerDismissed && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/90 via-emerald-950/80 to-amber-950/90 border-2 border-amber-500/60 shadow-lg shadow-amber-950/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                  {isArabic ? `موقع تقريبي عبر الإنترنت (${locationName})` : `Approximate IP Location in Use (${locationName})`}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {isArabic ? 'غير مؤكد' : 'Unverified'}
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5 max-w-2xl leading-relaxed">
                {isArabic
                  ? 'تم حساب خط القبلة ومواقيت الصلاة من موقع تقريبي. أدخل عنوان شارعك في الإعدادات للحصول على دقة متناهية.'
                  : 'This Qibla line and prayer schedule are calculated from an IP estimate. Auto-fill your exact street address in Settings for centimeter-level precision.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={() => onOpenSettings?.('location', { highlightAddress: true })}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs shadow transition"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isArabic ? 'تحديد العنوان' : 'Auto-Fill Address'}</span>
            </button>
            <button
              onClick={() => setBannerDismissed(true)}
              className="px-3 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-emerald-300 text-xs font-semibold border border-emerald-700/50 transition"
            >
              {isArabic ? 'إغلاق' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* Top Banner: Info, Bearing & Mode Toggles */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-950 to-emerald-900 border border-emerald-700/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            <span>{t('qiblaCompass', language)}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            {t('facingHolyKaaba', language)}
          </h2>
          <div className="mt-1">
            <p className="text-xs text-emerald-300/90">
              {t('fromLocation', language)}{' '}
              <span className="font-semibold text-white">{locationName}</span>{' '}
              ({isArabic ? `${toArabicDigits(coordinates.lat.toFixed(4))}°، ${toArabicDigits(coordinates.lng.toFixed(4))}°` : `${coordinates.lat.toFixed(4)}°, ${coordinates.lng.toFixed(4)}°`})
            </p>
            {isIpLocation ? (
              <button
                onClick={() => onOpenSettings?.('location', { highlightAddress: true })}
                className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition shadow-sm"
                title={t('approxIpBanner', language)}
              >
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                <span>{t('approxIpBanner', language)}</span>
              </button>
            ) : location?.address ? (
              <p className="text-[11px] text-amber-200/90 font-medium truncate mt-1 flex items-center gap-1">
                <span className="text-amber-400">📍</span>
                <span className="truncate">{location.address}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Bearing Badge, Distance & View Mode Switcher */}
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
          <div className="p-3.5 px-4 rounded-2xl bg-emerald-900/80 border border-amber-400/40 text-center shadow-lg">
            <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
              {t('bearing', language)}
            </span>
            <span className={`text-2xl md:text-3xl font-black text-white ${isArabic ? 'font-arabic' : 'font-mono'}`}>
              {isArabic ? toArabicDigits(qibla.bearing) : qibla.bearing}°
            </span>
            <span className="text-xs font-bold text-emerald-300 ms-1">
              {isArabic ? (CARDINALS_AR[qibla.cardinal] || qibla.cardinal) : qibla.cardinal}
            </span>
          </div>

          <div className="p-3.5 px-4 rounded-2xl bg-emerald-900/60 border border-emerald-700/50 text-center shadow-lg">
            <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
              {t('distance', language)}
            </span>
            <span className={`text-lg md:text-xl font-black text-white ${isArabic ? 'font-arabic' : 'font-mono'}`}>
              {isArabic ? toArabicDigits(qibla.distanceKm.toLocaleString()) : qibla.distanceKm.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-400 block font-medium">
              {isArabic
                ? `${t('km', language)} (${toArabicDigits(qibla.distanceMiles.toLocaleString())} ${t('mi', language)})`
                : `km (${qibla.distanceMiles.toLocaleString()} mi)`}
            </span>
          </div>

          <button
            onClick={handleOpenGoogleQiblaFinder}
            className="flex items-center gap-1.5 px-3.5 py-3 rounded-2xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-amber-300 hover:text-white border border-emerald-700/50 transition shadow"
            title={t('openGoogleQiblaFinder', language)}
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline">{t('openGoogleQiblaFinder', language)}</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher: Google Map (Qibla Line) vs Compass Dial */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center bg-emerald-950/70 border border-emerald-800/40 rounded-2xl p-1 shadow-md">
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              viewMode === 'map'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow ring-1 ring-amber-400/40'
                : 'text-emerald-300/80 hover:text-white'
            }`}
          >
            <Map className="w-3.5 h-3.5 text-amber-300" />
            <span>{t('mapView', language)}</span>
          </button>
          <button
            onClick={() => setViewMode('dial')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              viewMode === 'dial'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow ring-1 ring-amber-400/40'
                : 'text-emerald-300/80 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-teal-300" />
            <span>{t('compassDial', language)}</span>
          </button>
        </div>

        {/* Map-specific layer and camera buttons */}
        {viewMode === 'map' && (
          <div className="flex items-center flex-wrap gap-2">
            {/* Tile Layer Selector */}
            <div className="flex items-center bg-emerald-950/70 border border-emerald-800/40 rounded-xl p-1 text-xs">
              {Object.entries(TILE_LAYERS).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => setMapLayer(key)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition text-[11px] ${
                    mapLayer === key
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'text-emerald-300 hover:text-white'
                  }`}
                >
                  {val.name === 'Satellite' ? t('qiblaSatellite', language) : t('qiblaStreets', language)}
                </button>
              ))}
            </div>

            {/* Quick Camera Navigation Buttons */}
            <button
              onClick={handleZoomToUser}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-emerald-200 hover:text-white border border-emerald-700/50 transition"
              title={t('myStreet', language)}
            >
              <Navigation className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('myStreet', language)}</span>
            </button>

            <button
              onClick={handleFitEntireRoute}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-emerald-200 hover:text-white border border-emerald-700/50 transition"
              title={t('fullRoute', language)}
            >
              <Globe2 className="w-3.5 h-3.5 text-teal-400" />
              <span>{t('fullRoute', language)}</span>
            </button>

            <button
              onClick={handleZoomToKaaba}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-emerald-200 hover:text-white border border-emerald-700/50 transition"
              title={t('kaaba', language)}
            >
              <span>🕋 {t('kaaba', language)}</span>
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: MAP VIEW WITH QIBLA LINE (Google Qibla Finder style) */}
      {viewMode === 'map' && (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-700/50 bg-emerald-950 shadow-2xl h-[460px] sm:h-[520px] md:h-[580px] lg:h-[640px] xl:h-[700px] w-full transition-all">
            {/* Leaflet Map DOM Container */}
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            {/* Floating Direction Compass Badge */}
            <div className={`absolute top-4 ${isArabic ? 'right-4' : 'left-4'} z-10 p-3 rounded-2xl bg-emerald-950/85 backdrop-blur-md border border-emerald-700/60 text-white shadow-xl pointer-events-none flex items-center gap-3`}>
              <div
                style={{ transform: `rotate(${qibla.bearing}deg)` }}
                className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-emerald-950 shadow-md"
              >
                <Navigation className="w-4 h-4 fill-emerald-950" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                  {t('qiblaHeading', language)}
                </span>
                <span className={`text-sm font-black ${isArabic ? 'font-arabic' : 'font-mono'} text-white`}>
                  {isArabic ? toArabicDigits(qibla.bearing) : qibla.bearing}° {isArabic ? (CARDINALS_AR[qibla.cardinal] || qibla.cardinal) : qibla.cardinal}
                </span>
              </div>
            </div>

            {/* Floating Bottom Instruction Banner */}
            <div className="absolute bottom-4 left-4 right-4 z-10 p-3.5 px-5 rounded-2xl bg-emerald-950/90 backdrop-blur-md border border-amber-400/40 text-emerald-100 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-amber-400 ring-4 ring-amber-400/30 shrink-0 animate-pulse"></div>
                <p className="leading-snug">
                  <strong className="text-amber-300 font-semibold">{t('howToFindQibla', language)} </strong>
                  <span>{t('qiblaInstructionText', language)}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleZoomToUser}
                  className="px-3 py-1 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-white text-[11px] font-bold border border-emerald-600/50 shadow transition"
                >
                  {t('recenterOnMe', language)}
                </button>
              </div>
            </div>
          </div>

          {/* Map legend & hints */}
          <div className="flex flex-wrap items-center justify-between px-2 text-[11px] text-emerald-300/80 gap-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white"></span>
                <span>{t('legendLocation', language)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-1 bg-amber-400 rounded-full"></div>
                <span>{t('legendQiblaLine', language)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span>🕋</span>
                <span>{t('legendKaaba', language)}</span>
              </div>
            </div>
            <span className="italic">{t('legendPanHint', language)}</span>
          </div>
        </div>
      )}

      {/* VIEW 2: TRADITIONAL COMPASS DIAL */}
      {viewMode === 'dial' && (
        <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-emerald-950/40 border border-emerald-800/40">
          <div className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center select-none">
            {/* Compass Dial Outer Ring */}
            <div className="absolute inset-0 rounded-full border-4 border-emerald-700/50 bg-gradient-to-b from-emerald-950/80 to-emerald-900/40 shadow-2xl flex items-center justify-center">
              {/* Degree Ticks */}
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <div
                  key={deg}
                  className="absolute inset-2 pointer-events-none flex justify-center"
                  style={{ transform: `rotate(${deg}deg)` }}
                >
                  <div
                    className={`w-0.5 ${
                      deg % 90 === 0 ? 'h-3.5 bg-amber-400' : 'h-2 bg-emerald-600/60'
                    }`}
                  />
                </div>
              ))}

              {/* Cardinals */}
              <span className="absolute top-3 font-bold text-sm text-red-400">{isArabic ? 'ش' : 'N'}</span>
              <span className="absolute bottom-3 font-bold text-sm text-emerald-300">{isArabic ? 'ج' : 'S'}</span>
              <span className="absolute left-3 font-bold text-sm text-emerald-300">{isArabic ? 'غ' : 'W'}</span>
              <span className="absolute right-3 font-bold text-sm text-emerald-300">{isArabic ? 'ق' : 'E'}</span>

              {/* Center crosshair */}
              <div className="w-16 h-16 rounded-full border border-emerald-700/30 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-amber-400"></div>
              </div>
            </div>

            {/* Qibla Direction Indicator (Gold Arrow pointing to Qibla angle) */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-700 ease-out"
              style={{ transform: `rotate(${qibla.bearing}deg)` }}
            >
              <div className="relative flex flex-col items-center h-full justify-start pt-3">
                {/* Golden Kaaba indicator pin */}
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-300 shadow-lg shadow-amber-500/50 border border-amber-200 flex items-center justify-center text-emerald-950 font-bold text-xs transform -rotate-45">
                    <span className="transform rotate-45 text-[10px] tracking-tight">🕋 {isArabic ? 'الكعبة' : 'Kaaba'}</span>
                  </div>
                  {/* Arrow needle */}
                  <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[14px] border-t-amber-400 -mt-1"></div>
                  <div className="w-1 h-24 bg-gradient-to-b from-amber-400 to-transparent rounded-full opacity-60"></div>
                </div>
              </div>
            </div>

            {/* True North Reference Needle (Subtle) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative flex flex-col items-center h-full justify-start pt-4">
                <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[18px] border-b-red-500 opacity-80"></div>
              </div>
            </div>
          </div>

          {/* Alignment instructions */}
          <div className="mt-8 max-w-md text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isArabic ? 'طريقة استخدام البوصلة:' : 'How to use this compass:'}</span>
            </div>
            <p className="text-xs text-emerald-300/80 leading-relaxed">
              {isArabic ? (
                <>وجّه علامة الشمال <span className="text-red-400 font-bold">ش</span> في أعلى البوصلة نحو الشمال الحقيقي، وسيشير السهم الذهبي بعلامة الكعبة إلى اتجاه القبلة الدقيق (<span className="font-bold text-white">{toArabicDigits(qibla.bearing)}° من الشمال</span>).</>
              ) : (
                <>Align the top <span className="text-red-400 font-bold">N</span> marker of your device with True North. The golden arrow with the Kaaba marker indicates the exact direction of prayer (<span className="font-bold text-white">{qibla.bearing}° from North</span>).</>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
