// Dialect-Specific Audio Playback Engine for IIT Indore EBSB Portal
// Priority order:
// 1. User/Coordinator uploaded native recording (stored locally in IndexedDB)
// 2. Curated static dialect audio recording in /public/audio/... (e.g. /audio/sanskrit/sh1.mp3)
// 3. Authentic neural speech synthesis via server-side /api/ai/speak (cached in-memory)
// 4. Browser Web Speech API fallback (offline resilience)

export type DialectAudioMode =
  | 'sanskrit-shloka'
  | 'sanskrit'
  | 'hindi'
  | 'malvi'
  | 'manipuri'
  | 'nagamese'
  | 'default';

export type AudioPlaybackSource = 'custom-recording' | 'curated-file' | 'neural-tts' | 'browser-fallback';

export interface PlayDialectAudioOptions {
  clipKey: string;
  staticAudioPath?: string; // e.g. '/audio/sanskrit/sh1.mp3'
  text: string;
  fallbackText?: string;
  dialect: DialectAudioMode;
  onStart?: (source: AudioPlaybackSource) => void;
  onEnd?: () => void;
  onError?: () => void;
}

const DB_NAME = 'iiti_ebsb_dialect_recordings';
const STORE_NAME = 'clips';

const ttsBlobUrlCache = new Map<string, string>();
const staticExistsCache = new Map<string, boolean>();
let currentAudioEl: HTMLAudioElement | null = null;

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomRecording(clipKey: string, file: Blob): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, clipKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCustomRecording(clipKey: string): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(clipKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCustomRecording(clipKey: string): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(clipKey);
      req.onsuccess = () => resolve((req.result as Blob | undefined) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function listCustomRecordingKeys(): Promise<string[]> {
  try {
    const db = await openAudioDb();
    return await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result || []).map((k) => String(k)));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export function stopDialectAudio(): void {
  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl.currentTime = 0;
    currentAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

async function checkStaticAudioAvailable(url: string): Promise<boolean> {
  if (staticExistsCache.has(url)) {
    return staticExistsCache.get(url) as boolean;
  }
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const ok = res.ok && (contentType.startsWith('audio/') || contentType === 'application/octet-stream');
    staticExistsCache.set(url, ok);
    return ok;
  } catch {
    staticExistsCache.set(url, false);
    return false;
  }
}

function playHtmlAudio(
  src: string,
  revokeOnEnd: boolean,
  source: AudioPlaybackSource,
  options: PlayDialectAudioOptions
): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = new Audio(src);
    currentAudioEl = audio;

    const cleanup = () => {
      if (currentAudioEl === audio) {
        currentAudioEl = null;
      }
      if (revokeOnEnd) {
        URL.revokeObjectURL(src);
      }
    };

    audio.onended = () => {
      cleanup();
      options.onEnd?.();
      resolve(true);
    };

    audio.onerror = () => {
      cleanup();
      resolve(false);
    };

    audio
      .play()
      .then(() => {
        options.onStart?.(source);
      })
      .catch(() => {
        cleanup();
        resolve(false);
      });
  });
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function toAsciiPhonetic(transliteration: string): string {
  return transliteration
    .replace(/ā/gi, 'aa')
    .replace(/ī/gi, 'ee')
    .replace(/ū/gi, 'oo')
    .replace(/[ṁṃ]/gi, 'm')
    .replace(/ḥ/gi, 'h')
    .replace(/[śṣ]/gi, 'sh')
    .replace(/[ñṇṅ]/gi, 'n')
    .replace(/ṭ/gi, 't')
    .replace(/ḍ/gi, 'd')
    .replace(/ṛ/gi, 'ri')
    .replace(/\|+/g, ', ')
    .replace(/\.\.\./g, ' ')
    .replace(/-/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function playBrowserFallback(options: PlayDialectAudioOptions): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onError?.();
    return;
  }

  window.speechSynthesis.cancel();
  const voices = window.speechSynthesis.getVoices();
  const hiVoice =
    voices.find((v) => /^sa(-|$)/i.test(v.lang)) ||
    voices.find((v) => /^hi(-|$)/i.test(v.lang)) ||
    voices.find((v) => /^mr(-|$)/i.test(v.lang));
  const enInVoice =
    voices.find((v) => /^en-IN/i.test(v.lang)) || voices.find((v) => /^en(-|$)/i.test(v.lang));

  const useDevanagari =
    (options.dialect === 'sanskrit' ||
      options.dialect === 'sanskrit-shloka' ||
      options.dialect === 'hindi' ||
      options.dialect === 'malvi') &&
    Boolean(hiVoice);

  const rawText = useDevanagari
    ? options.text.replace(/\([^)]*\)/g, '').replace(/[।॥]/g, ', ').trim()
    : toAsciiPhonetic(options.fallbackText || options.text);

  const utterance = new SpeechSynthesisUtterance(rawText);
  utterance.rate = options.dialect === 'sanskrit-shloka' ? 0.8 : 0.88;

  if (useDevanagari && hiVoice) {
    utterance.voice = hiVoice;
    utterance.lang = hiVoice.lang;
  } else {
    if (enInVoice) utterance.voice = enInVoice;
    utterance.lang = enInVoice?.lang || 'en-IN';
  }

  utterance.onstart = () => options.onStart?.('browser-fallback');
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

  window.speechSynthesis.speak(utterance);
}

export async function playDialectAudio(options: PlayDialectAudioOptions): Promise<void> {
  stopDialectAudio();

  // 1. Check for coordinator/user uploaded native recording in IndexedDB
  const customBlob = await getCustomRecording(options.clipKey);
  if (customBlob) {
    const objectUrl = URL.createObjectURL(customBlob);
    const played = await playHtmlAudio(objectUrl, true, 'custom-recording', options);
    if (played) return;
  }

  // 2. Check for curated static recording file in /public/audio/...
  if (options.staticAudioPath) {
    const exists = await checkStaticAudioAvailable(options.staticAudioPath);
    if (exists) {
      const played = await playHtmlAudio(options.staticAudioPath, false, 'curated-file', options);
      if (played) return;
    }
  }

  // 3. Request authentic neural dialect/shloka audio from /api/ai/speak (cached per key)
  const cacheKey = `${options.dialect}:${options.text.trim()}`;
  const cachedUrl = ttsBlobUrlCache.get(cacheKey);
  if (cachedUrl) {
    const played = await playHtmlAudio(cachedUrl, false, 'neural-tts', options);
    if (played) return;
  }

  try {
    const res = await fetch('/api/ai/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: options.text,
        dialect: options.dialect,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.audioBase64) {
        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        ttsBlobUrlCache.set(cacheKey, blobUrl);
        const played = await playHtmlAudio(blobUrl, false, 'neural-tts', options);
        if (played) return;
      }
    }
  } catch {
    // Fall through gracefully to browser Web Speech API
  }

  // 4. Graceful offline fallback
  playBrowserFallback(options);
}
