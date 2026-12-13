import { CITIES } from './citiesDatabase';

/**
 * Reverse geocodes coordinates into a city/town name via OpenStreetMap Nominatim
 */
export async function reverseGeocode(lat, lng) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=12&addressdetails=1`,
      { signal: controller.signal, headers: { 'Accept-Language': 'en' } }
    );
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    const a = data.address || {};
    return {
      name: a.city || a.town || a.village || a.municipality || a.suburb || a.county || data.name || null,
      country: a.country || ''
    };
  } catch {
    return null;
  }
}

/**
 * Requests precise device location (browser/OS geolocation).
 * Resolves to { coords } on success or { error } with a human-readable reason.
 */
function getDevicePosition({ timeout = 15000 } = {}) {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return resolve({ error: 'Geolocation is not supported on this device.' });
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ coords: pos.coords }),
      (err) => {
        const reasons = {
          1: 'Location permission was denied. Allow location access for this app/site and try again.',
          2: 'Your device could not determine its position. On Windows, enable Settings > Privacy & security > Location (and "Let desktop apps access your location").',
          3: 'Timed out waiting for a GPS/Wi-Fi position fix.'
        };
        resolve({ error: reasons[err.code] || err.message || 'Unknown geolocation error.' });
      },
      { enableHighAccuracy: true, timeout, maximumAge: 0 }
    );
  });
}

/**
 * Builds a full location object from raw coordinates (reverse geocodes the place name)
 */
export async function locationFromCoordinates(lat, lng, extra = {}) {
  const place = await reverseGeocode(lat, lng);
  return {
    name: place?.name || 'Custom Location',
    country: place?.country || '',
    lat,
    lng,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    method: 'NorthAmerica',
    isAuto: false,
    ...extra
  };
}

/**
 * Precise GPS / Wi-Fi location only (no IP fallback).
 * Returns { location, accuracy } or { error }.
 */
export async function detectPreciseLocation() {
  const result = await getDevicePosition();
  if (result.error) return { error: result.error };
  const { latitude, longitude, accuracy } = result.coords;
  const location = await locationFromCoordinates(latitude, longitude, { isAuto: true, source: 'gps' });
  return { location, accuracy };
}

/**
 * Parses a single coordinate component in decimal ("-79.746344") or
 * DMS ("W 79° 44' 46.837''", "43°40'22.595\"N") form. Returns a signed decimal or NaN.
 */
function parseCoordinatePart(str) {
  if (!str) return NaN;
  let s = String(str).trim().toUpperCase();
  let sign = 1;
  if (/[SW]/.test(s)) sign = -1;
  s = s.replace(/[NSEW]/g, ' ').trim();
  if (s.startsWith('-')) {
    sign = -sign;
    s = s.slice(1);
  }
  const nums = s.match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length === 0) return NaN;
  const [d, m = 0, sec = 0] = nums.map(Number);
  return sign * (d + m / 60 + sec / 3600);
}

/**
 * Parses pasted coordinates such as:
 *   "43.672943, -79.746344"
 *   "N 43° 40' 22.595'' W 79° 44' 46.837''"
 *   "43°40'22.595\"N 79°44'46.837\"W"
 * Returns { lat, lng } or null.
 */
export function parseCoordinates(input) {
  if (!input) return null;
  const text = String(input).trim();

  // Plain decimal pair
  const dec = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (dec) {
    const lat = parseFloat(dec[1]);
    const lng = parseFloat(dec[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
    return null;
  }

  // DMS / hemisphere-labelled pair: split at the boundary between the lat and lng halves
  const upper = text.toUpperCase();
  let latStr = null;
  let lngStr = null;
  const prefixed = upper.match(/([NS][^EW]*)([EW].*)/); // N 43° ... W 79° ...
  const suffixed = upper.match(/(.*?[NS])\s*,?\s*(.*?[EW])\s*$/); // 43°...N 79°...W
  if (suffixed && /\d/.test(suffixed[1]) && /\d/.test(suffixed[2]) && !/^[NS]/.test(suffixed[1].trim())) {
    [latStr, lngStr] = [suffixed[1], suffixed[2]];
  } else if (prefixed) {
    [latStr, lngStr] = [prefixed[1], prefixed[2]];
  } else {
    const halves = upper.split(',');
    if (halves.length === 2) [latStr, lngStr] = halves;
  }
  if (!latStr || !lngStr) return null;

  const lat = parseCoordinatePart(latStr);
  const lng = parseCoordinatePart(lngStr);
  if (Number.isNaN(lat) || Number.isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

/**
 * Formats a decimal coordinate as DMS, e.g. N 43° 40' 22.595''
 */
export function formatDMS(value, isLat) {
  const hemi = isLat ? (value >= 0 ? 'N' : 'S') : (value >= 0 ? 'E' : 'W');
  const abs = Math.abs(value);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(3);
  return `${hemi} ${d}° ${m}' ${s}''`;
}

/**
 * Automatically detects location: precise device GPS/Wi-Fi first, then IP geolocation
 */
export async function detectLocationByIP({ tryPrecise = true } = {}) {
  // 1. Precise device location (IP lookups often point to the ISP's hub city)
  if (tryPrecise) {
    const precise = await detectPreciseLocation();
    if (precise.location) return precise.location;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('https://ipapi.co/json/', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error('IP detection failed');
    const data = await response.json();

    if (data.latitude && data.longitude) {
      // Find closest matching calculation method for region
      let method = 'NorthAmerica';
      if (['SA', 'AE', 'QA', 'KW', 'BH', 'OM'].includes(data.country_code)) {
        method = 'UmmAlQura';
      } else if (['EG', 'SD', 'LY', 'SY', 'LB'].includes(data.country_code)) {
        method = 'Egyptian';
      } else if (['PK', 'IN', 'BD', 'AF'].includes(data.country_code)) {
        method = 'Karachi';
      } else if (['TR'].includes(data.country_code)) {
        method = 'Turkey';
      } else if (['SG', 'MY', 'ID'].includes(data.country_code)) {
        method = 'Singapore';
      } else if (['GB', 'FR', 'DE', 'NL', 'BE', 'ES', 'IT', 'MA', 'DZ', 'TN'].includes(data.country_code)) {
        method = 'MuslimWorldLeague';
      }

      return {
        name: data.city || data.region || 'Current Location',
        country: data.country_name || data.country || '',
        lat: parseFloat(data.latitude),
        lng: parseFloat(data.longitude),
        timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        method,
        isAuto: true,
        source: 'ip'
      };
    }
  } catch (err) {
    console.warn('IP geolocation failed or timed out, falling back to local timezone/city matching:', err.message);
  }

  // Graceful fallback: match local system timezone to known cities database
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const matchedCity = CITIES.find(c => c.timezone === localTz);
  if (matchedCity) {
    return { ...matchedCity, isAuto: true, source: 'ip_fallback' };
  }

  // Final fallback to Mecca
  return {
    name: 'Mecca (Makkah)',
    country: 'Saudi Arabia',
    lat: 21.4225,
    lng: 39.8262,
    timezone: 'Asia/Riyadh',
    method: 'UmmAlQura',
    isAuto: false,
    source: 'default'
  };
}

/**
 * Automatically detects whether the location is still an unverified IP-based or default location.
 */
export function isDefaultOrIpLocation(location) {
  if (!location) return true;
  // If user explicitly chose address, gps, manual coordinates, or custom city
  if (location.source === 'address' || location.source === 'gps' || location.source === 'manual' || location.source === 'city') {
    return false;
  }
  // Explicitly marked IP or default
  if (location.source === 'ip' || location.source === 'ip_fallback' || location.source === 'default') {
    return true;
  }
  // Backwards compatibility: if isAuto was true without gps source, it was IP
  if (location.isAuto) return true;
  // Default fallback New York
  if (location.name === 'New York' && Math.abs(location.lat - 40.7128) < 0.01) return true;
  return false;
}

/**
 * Returns recommended calculation method for a country code
 */
export function getMethodForCountryCode(code) {
  const c = (code || '').toUpperCase();
  if (['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'YE'].includes(c)) return 'UmmAlQura';
  if (['EG', 'SD', 'LY', 'SY', 'LB', 'JO', 'PS'].includes(c)) return 'Egyptian';
  if (['PK', 'IN', 'BD', 'AF'].includes(c)) return 'Karachi';
  if (['TR'].includes(c)) return 'Turkey';
  if (['SG', 'MY', 'ID', 'BN'].includes(c)) return 'Singapore';
  if (['US', 'CA', 'MX'].includes(c)) return 'NorthAmerica';
  return 'MuslimWorldLeague';
}

/**
 * Strips apartment/unit/suite numbers from an address query so geocoding engines
 * (which index buildings/streets, not internal apartment suites) can accurately match.
 * Examples:
 *   "Unit 4 - 100 Main St" -> "100 Main St"
 *   "Apt 302, 50 Market St" -> "50 Market St"
 *   "100 Broadway, Suite 200, New York" -> "100 Broadway, New York"
 *   "#501 - 250 Central Ave" -> "250 Central Ave"
 *   "12-50 High St" -> "50 High St"
 */
export function cleanAddressQuery(query) {
  if (!query) return '';
  let s = String(query).trim();

  // 1. Dash-style unit prefix at start: e.g. "12-50 High St" -> "50 High St"
  s = s.replace(/^([a-zA-Z0-9]+)\s*[-/]\s*(\d+)\s+/, '$2 ');

  // 2. Hash-style unit: e.g. "#501 - 250 Steeles" or "250 Steeles #501"
  s = s.replace(/#\s*[a-zA-Z0-9-]+\s*[-–,]?\s*/gi, ' ');

  // 3. Keyword unit (unit, apt, apartment, suite, ste, room, rm, bldg, building) with optional unit identifier
  s = s.replace(/\b(?:unit|apt|apartment|suite|ste|room|rm|bldg|building)\b\.?\s*#?\s*[a-zA-Z0-9\/-]*\s*[-–,]?\s*/gi, ' ');

  // 4. Clean up stray double punctuation and spaces
  s = s.replace(/,\s*,+/g, ',').replace(/\s{2,}/g, ' ').replace(/^[\s,–-]+|[\s,–-]+$/g, '').trim();

  return s;
}

/**
 * Geocodes a street address, postal code, or landmark query into detailed street addresses with exact coordinates
 */
export async function searchAddress(query) {
  if (!query || query.trim().length < 2) return [];
  const rawQ = query.trim();
  const cleanedQ = cleanAddressQuery(rawQ);

  // Try cleaned query first if unit info was present, otherwise raw query
  const queriesToTry = cleanedQ && cleanedQ.length >= 2 && cleanedQ !== rawQ ? [cleanedQ, rawQ] : [rawQ];

  for (const q of queriesToTry) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=6`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'AthanTime/1.1.0'
        }
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          return data.map((item) => {
            const addr = item.address || {};
            const road = addr.road || addr.pedestrian || addr.street || addr.neighbourhood || addr.suburb || '';
            const house = addr.house_number ? `${addr.house_number} ` : '';
            const primary = (house + road).trim() || item.name || item.display_name.split(',')[0];
            
            const city = addr.city || addr.town || addr.municipality || addr.village || addr.suburb || addr.county || '';
            const state = addr.state || addr.region || addr.province || '';
            const country = addr.country || '';
            const postcode = addr.postcode || '';

            const secondaryParts = [city, state, postcode, country].filter(Boolean);
            const secondary = secondaryParts.join(', ');

            return {
              displayName: item.display_name,
              primaryText: primary,
              secondaryText: secondary,
              cityName: city || primary,
              country,
              countryCode: addr.country_code || '',
              postcode,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              rawAddress: addr
            };
          });
        }
      }
    } catch (err) {
      console.warn('Address search failed for query:', q, err.message);
    }
  }

  return [];
}

/**
 * Searches cities database or fetches Nominatim OpenStreetMap
 */
export async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase().trim();

  // Search local database first
  const localMatches = CITIES.filter(
    c => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
  );

  if (localMatches.length >= 4) {
    return localMatches.slice(0, 8);
  }

  // If few matches and online, try OpenStreetMap Nominatim
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'Accept-Language': 'en' }
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const onlineMatches = data.map(item => ({
        name: item.name || item.display_name.split(',')[0],
        country: item.address?.country || '',
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        method: 'MuslimWorldLeague'
      }));

      // Combine unique
      const combined = [...localMatches];
      for (const m of onlineMatches) {
        if (!combined.some(c => Math.abs(c.lat - m.lat) < 0.1 && Math.abs(c.lng - m.lng) < 0.1)) {
          combined.push(m);
        }
      }
      return combined.slice(0, 10);
    }
  } catch {
    // Return local matches if online search fails
  }

  return localMatches;
}

