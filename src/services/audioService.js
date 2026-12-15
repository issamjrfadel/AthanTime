import { RECITERS } from './storageService';

/**
 * Safely resolves audio file paths across all execution environments:
 * - Electron production packaged (file:///.../dist/index.html) -> './audio/...'
 * - Electron development or web browser (http://localhost:5173/) -> '/audio/...'
 * - User-selected custom audio file on Windows (C:\... or C:/...) -> 'file:///C:/...'
 * - User-selected custom audio file on Unix (/home/...) -> 'file:///home/...'
 */
export function resolveAudioSrc(src) {
  if (!src || typeof src !== 'string') return '';

  const trimmed = src.trim();

  // Already a full protocol URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('athantime-audio://') ||
    trimmed.startsWith('noor-audio://') ||
    trimmed.startsWith('file://')
  ) {
    return trimmed;
  }

  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

  // Windows absolute path: e.g. "C:\Users\..." or "C:/Users/..."
  if (/^[a-zA-Z]:[\\/]/.test(trimmed)) {
    if (isElectron) {
      return `athantime-audio://local?path=${encodeURIComponent(trimmed)}`;
    }
    return 'file:///' + trimmed.replace(/\\/g, '/');
  }

  // Custom audio file on Linux / macOS (starts with / but not /audio/)
  if (trimmed.startsWith('/') && !trimmed.startsWith('/audio/')) {
    if (isElectron) {
      return `athantime-audio://local?path=${encodeURIComponent(trimmed)}`;
    }
    return 'file://' + trimmed;
  }

  // Normalize app-bundled audio: strip leading slashes or ./
  const relativePath = trimmed.replace(/^\.?\/+/, '');

  // When served over HTTP/HTTPS (e.g. Vite dev preview or web browser)
  if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
    return '/' + relativePath;
  }

  // In Electron or local file:// protocol, use relative path relative to index.html
  return './' + relativePath;
}

class AudioService {
  constructor() {
    this.currentAudio = null;
    this.isPlaying = false;
    this.activePrayerId = null;
    this.activeReciterName = '';
    this.activeReciterNameAr = '';
    this.listeners = new Set();
    this.audioContext = null;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    for (const cb of this.listeners) {
      cb({
        isPlaying: this.isPlaying,
        prayerId: this.activePrayerId,
        reciterName: this.activeReciterName,
        reciterNameAr: this.activeReciterNameAr
      });
    }
  }

  getAudioContext() {
    if (!this.audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
      }
    }
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  /**
   * Generates a gentle Islamic melodic chime (Takbir alert) using Web Audio API
   */
  playTakbirChime(volume = 0.8) {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume * 0.4, now);
      masterGain.connect(ctx.destination);

      // Chime notes: C4, E4, G4, C5 (melodic upward harmony)
      const freqs = [261.63, 329.63, 392.0, 523.25];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.25);

        noteGain.gain.setValueAtTime(0, now + idx * 0.25);
        noteGain.gain.linearRampToValueAtTime(0.8, now + idx * 0.25 + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.25 + 1.2);

        osc.connect(noteGain);
        noteGain.connect(masterGain);

        osc.start(now + idx * 0.25);
        osc.stop(now + idx * 0.25 + 1.2);
      });

      this.isPlaying = true;
      this.activePrayerId = 'takbir';
      this.activeReciterName = 'Melodic Takbir Alert';
      this.activeReciterNameAr = 'تنبيه التكبير';
      this.notify();

      setTimeout(() => {
        this.isPlaying = false;
        this.activePrayerId = null;
        this.activeReciterName = '';
        this.activeReciterNameAr = '';
        this.notify();
      }, 2500);
    } catch (e) {
      console.error('Takbir chime error', e);
    }
  }

  /**
   * Generates a soft single prayer notification beep
   */
  playSoftBeep(volume = 0.7) {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5

      gain.gain.setValueAtTime(volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) {
      console.error('Beep error', e);
    }
  }

  /**
   * Plays the full Adhan based on prayer settings
   */
  async playAdhan(prayerId, audioSettings, onEndedCallback) {
    this.stopAdhan();

    const mode = audioSettings?.perPrayer?.[prayerId] || 'full';
    if (mode === 'off' || mode === 'silent') {
      return;
    }

    if (mode === 'beep') {
      this.playSoftBeep(audioSettings.volume ?? 0.85);
      return;
    }

    if (mode === 'takbir') {
      this.playTakbirChime(audioSettings.volume ?? 0.85);
      return;
    }

    // Full Adhan
    let reciterId = audioSettings?.reciter || 'makkah';
    if (prayerId === 'fajr' && audioSettings?.fajrReciter) {
      reciterId = audioSettings.fajrReciter;
    }
    const picked = RECITERS.find(r => r.id === reciterId);
    if (prayerId !== 'fajr' && picked?.fajrOnly) {
      reciterId = 'makkah';
    }

    let rawSrc = '';
    let reciterName = 'Makkah Adhan';
    let reciterNameAr = 'أذان مكة المكرمة';

    if (reciterId === 'custom' && audioSettings?.customSoundPath) {
      rawSrc = audioSettings.customSoundPath;
      reciterName = 'Custom Adhan';
      reciterNameAr = 'أذان مخصص';
    } else {
      const reciterObj = RECITERS.find(r => r.id === reciterId) || RECITERS[0];
      rawSrc = reciterObj.audioSrc;
      reciterName = reciterObj.name;
      reciterNameAr = reciterObj.nameAr || reciterObj.name;
    }

    const src = resolveAudioSrc(rawSrc);

    try {
      const audio = new Audio(src);
      audio.volume = audioSettings?.volume !== undefined ? audioSettings.volume : 0.85;

      this.currentAudio = audio;
      this.isPlaying = true;
      this.activePrayerId = prayerId;
      this.activeReciterName = reciterName;
      this.activeReciterNameAr = reciterNameAr;
      this.notify();

      audio.onended = () => {
        this.isPlaying = false;
        this.activePrayerId = null;
        this.activeReciterName = '';
        this.activeReciterNameAr = '';
        this.currentAudio = null;
        this.notify();

        if (audioSettings?.autoPlayDua) {
          this.playDuaAfterAdhan(audioSettings.volume);
        }

        if (onEndedCallback) onEndedCallback();
      };

      audio.onerror = (e) => {
        console.error('Error playing Adhan audio file from path:', src, e);
        this.stopAdhan();
        // Fallback to takbir chime if file failed to load
        this.playTakbirChime(audioSettings?.volume || 0.8);
      };

      await audio.play();
    } catch (err) {
      console.warn('Playback error or blocked by autoplay:', err);
      this.stopAdhan();
    }
  }

  /**
   * Preview / Test a specific reciter
   */
  async playPreview(reciterId, volume = 0.85, customPath = null) {
    this.stopAdhan();

    let rawSrc = '';
    let reciterName = 'Test';
    let reciterNameAr = 'تجربة الصوت';

    if (reciterId === 'custom' && customPath) {
      rawSrc = customPath;
      reciterName = 'Custom Audio';
      reciterNameAr = 'ملف صوتي مخصص';
    } else {
      const reciterObj = RECITERS.find(r => r.id === reciterId) || RECITERS[0];
      rawSrc = reciterObj.audioSrc;
      reciterName = reciterObj.name;
      reciterNameAr = reciterObj.nameAr || reciterObj.name;
    }

    const src = resolveAudioSrc(rawSrc);

    try {
      const audio = new Audio(src);
      audio.volume = volume;

      this.currentAudio = audio;
      this.isPlaying = true;
      this.activePrayerId = 'test';
      this.activeReciterName = reciterName;
      this.activeReciterNameAr = reciterNameAr;
      this.notify();

      audio.onended = () => {
        this.stopAdhan();
      };

      audio.onerror = (e) => {
        console.error('Preview playback error for:', src, e);
        this.stopAdhan();
      };

      await audio.play();
    } catch (e) {
      console.error('Preview error:', e);
      this.stopAdhan();
    }
  }

  /**
   * Plays the Dua after Adhan audio
   */
  async playDuaAfterAdhan(volume = 0.85) {
    this.stopAdhan();
    try {
      const src = resolveAudioSrc('audio/dua_after_adhan.mp3');
      const audio = new Audio(src);
      audio.volume = volume;

      this.currentAudio = audio;
      this.isPlaying = true;
      this.activePrayerId = 'dua';
      this.activeReciterName = 'Dua After Adhan';
      this.activeReciterNameAr = 'دعاء ما بعد الأذان';
      this.notify();

      audio.onended = () => {
        this.stopAdhan();
      };

      audio.onerror = (e) => {
        console.error('Dua playback error for:', src, e);
        this.stopAdhan();
      };

      await audio.play();
    } catch (e) {
      console.error('Dua playback error:', e);
      this.stopAdhan();
    }
  }

  /**
   * Plays the Bismillah startup audio when app / machine launches
   */
  async playStartupAudio(volume = 0.85) {
    this.stopAdhan();
    try {
      const src = resolveAudioSrc('audio/bismillah_startup.mp3');
      const audio = new Audio(src);
      audio.volume = volume;

      this.currentAudio = audio;
      this.isPlaying = true;
      this.activePrayerId = 'startup';
      this.activeReciterName = 'Bismillah ir-Rahman ir-Rahim';
      this.activeReciterNameAr = 'بسم الله الرحمن الرحيم';
      this.notify();

      audio.onended = () => {
        this.stopAdhan();
      };

      audio.onerror = (e) => {
        console.error('Startup audio playback error for:', src, e);
        this.stopAdhan();
      };

      await audio.play();
    } catch (e) {
      console.warn('Startup audio playback error or autoplay blocked:', e);
      this.stopAdhan();
    }
  }

  /**
   * Stops current playback immediately
   */
  stopAdhan() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.isPlaying = false;
    this.activePrayerId = null;
    this.activeReciterName = '';
    this.activeReciterNameAr = '';
    this.notify();
  }
}

export const audioService = new AudioService();
