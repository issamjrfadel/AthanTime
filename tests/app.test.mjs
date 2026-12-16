import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let viteServer;
let prayerService;
let i18n;

before(async () => {
  viteServer = await createServer({
    root: ROOT,
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom'
  });
  prayerService = await viteServer.ssrLoadModule('/src/services/prayerService.js');
  i18n = await viteServer.ssrLoadModule('/src/services/i18n.js');
});

after(async () => {
  if (viteServer) {
    await viteServer.close();
  }
});

const SUPPORTED_METHODS = [
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'UmmAlQura',
  'Dubai',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Kuwait',
  'Qatar',
  'Singapore',
  'Turkey'
];

test('all 11 calculation methods produce ordered daily prayer times', () => {
  const date = new Date(2026, 5, 15, 12, 0, 0);
  const coords = { lat: 43.6532, lng: -79.3832 }; // Toronto

  for (const method of SUPPORTED_METHODS) {
    const pt = prayerService.calculatePrayerTimes(date, coords, { method, madhab: 'Shafi' });
    assert.ok(pt.fajr instanceof Date && !isNaN(pt.fajr.getTime()), `${method}: invalid fajr`);
    assert.ok(pt.fajr < pt.sunrise, `${method}: fajr should precede sunrise`);
    assert.ok(pt.sunrise < pt.dhuhr, `${method}: sunrise should precede dhuhr`);
    assert.ok(pt.dhuhr < pt.asr, `${method}: dhuhr should precede asr`);
    assert.ok(pt.asr < pt.maghrib, `${method}: asr should precede maghrib`);
    assert.ok(pt.maghrib < pt.isha, `${method}: maghrib should precede isha`);
  }
});

test('Hanafi Asr occurs later than Shafi Asr and minute adjustments apply accurately', () => {
  const date = new Date(2026, 2, 20, 12, 0, 0);
  const coords = { lat: 51.5074, lng: -0.1278 }; // London

  const shafi = prayerService.calculatePrayerTimes(date, coords, { method: 'MuslimWorldLeague', madhab: 'Shafi' });
  const hanafi = prayerService.calculatePrayerTimes(date, coords, { method: 'MuslimWorldLeague', madhab: 'Hanafi' });
  assert.ok(hanafi.asr > shafi.asr, 'Hanafi Asr should be later than Shafi Asr');

  const adjusted = prayerService.calculatePrayerTimes(date, coords, {
    method: 'MuslimWorldLeague',
    madhab: 'Shafi',
    adjustments: { fajr: 5, sunrise: 0, dhuhr: -3, asr: 0, maghrib: 2, isha: 0 }
  });
  assert.equal(adjusted.fajr.getTime() - shafi.fajr.getTime(), 5 * 60 * 1000);
  assert.equal(adjusted.dhuhr.getTime() - shafi.dhuhr.getTime(), -3 * 60 * 1000);
  assert.equal(adjusted.maghrib.getTime() - shafi.maghrib.getTime(), 2 * 60 * 1000);
});

test('getPrayerInfo computes countdown, progress, and night timings', () => {
  const now = new Date(2026, 5, 15, 14, 0, 0);
  const coords = { lat: 21.4225, lng: 39.8262 }; // Makkah
  const info = prayerService.getPrayerInfo(now, coords, { method: 'UmmAlQura' });

  assert.equal(info.prayers.length, 6);
  assert.ok(info.currentPrayer?.id);
  assert.ok(info.nextPrayer?.id);
  assert.ok(info.timeRemainingMs >= 0);
  assert.ok(info.progressPercent >= 0 && info.progressPercent <= 100);
  assert.ok(info.midnightTime < info.lastThirdNightTime);
});

test('getQiblaInfo returns valid bearing and distance', () => {
  const toronto = prayerService.getQiblaInfo({ lat: 43.6532, lng: -79.3832 });
  assert.ok(toronto.bearing > 50 && toronto.bearing < 60, `unexpected Toronto bearing: ${toronto.bearing}`);
  assert.ok(toronto.distanceKm > 10000 && toronto.distanceKm < 11000);
  assert.equal(toronto.cardinal, 'NE');

  const makkah = prayerService.getQiblaInfo({ lat: 21.4225, lng: 39.8262 });
  assert.equal(makkah.distanceKm, 0);
});

test('Hijri date, monthly schedule, and time formatters work cleanly', () => {
  const hijri = prayerService.getHijriDate(new Date(2026, 11, 15));
  assert.ok(typeof hijri.formattedEn === 'string' && hijri.formattedEn.length > 0);
  assert.ok(typeof hijri.formattedAr === 'string' && hijri.formattedAr.length > 0);

  const schedule = prayerService.getMonthlySchedule(2026, 11, { lat: 43.6532, lng: -79.3832 });
  assert.equal(schedule.length, 31);

  assert.equal(prayerService.formatDuration(3661000), '01:01:01');
  assert.equal(prayerService.formatDuration(-100), '00:00:00');
  assert.equal(prayerService.toArabicDigits('12:34'), '١٢:٣٤');

  const sampleTime = new Date(2026, 0, 1, 17, 45, 0);
  assert.equal(prayerService.formatPrayerTime(sampleTime, false, 'ar'), '٥:٤٥ م');
  assert.equal(prayerService.formatPrayerTime(sampleTime, true, 'ar'), '١٧:٤٥');
});

test('English and Arabic i18n dictionaries have matching non-empty keys', () => {
  const { TRANSLATIONS, formatArabicMinutes, formatArabicDayOffset } = i18n;
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const arKeys = Object.keys(TRANSLATIONS.ar).sort();

  const missingInAr = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(TRANSLATIONS.ar, k));
  const missingInEn = arKeys.filter((k) => !Object.prototype.hasOwnProperty.call(TRANSLATIONS.en, k));

  assert.deepEqual(missingInAr, [], `Missing Arabic keys: ${missingInAr.join(', ')}`);
  assert.deepEqual(missingInEn, [], `Missing English keys: ${missingInEn.join(', ')}`);

  for (const key of enKeys) {
    assert.ok(typeof TRANSLATIONS.en[key] === 'string' && TRANSLATIONS.en[key].trim().length > 0, `Empty en.${key}`);
    assert.ok(typeof TRANSLATIONS.ar[key] === 'string' && TRANSLATIONS.ar[key].trim().length > 0, `Empty ar.${key}`);
  }

  assert.equal(formatArabicMinutes(1), 'دقيقة واحدة');
  assert.equal(formatArabicMinutes(2), 'دقيقتين');
  assert.equal(formatArabicMinutes(5), '٥ دقائق');
  assert.equal(formatArabicDayOffset(0), '٠ أيام');
});

test('Electron scripts and website JS pass syntax checks and release metadata is valid', () => {
  const jsFiles = [
    path.join(ROOT, 'electron', 'main.cjs'),
    path.join(ROOT, 'electron', 'preload.cjs'),
    path.join(ROOT, 'electron', 'updater.cjs'),
    path.join(ROOT, 'docs', 'app.js')
  ];

  for (const file of jsFiles) {
    assert.ok(fs.existsSync(file), `Missing expected file: ${file}`);
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const changelogJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'changelog.json'), 'utf8'));
  const changelogMd = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');

  assert.ok(Array.isArray(changelogJson) && changelogJson.length > 0, 'changelog.json must be a non-empty array');
  assert.equal(changelogJson[0].version, pkg.version, 'Top changelog.json version should match package.json');
  assert.ok(changelogMd.includes(`## [${pkg.version}]`), `CHANGELOG.md missing section for v${pkg.version}`);
  assert.ok(!changelogJson.some((e) => e.version === '1.0.3'), 'Removed version 1.0.3 must not appear in changelog.json');
});
