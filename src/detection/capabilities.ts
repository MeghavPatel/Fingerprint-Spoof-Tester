import type { ApiAvailability, DiagnosticMetric } from '@/types/diagnostics';

function checkStorage(type: 'localStorage' | 'sessionStorage'): ApiAvailability {
  try {
    const storage = window[type];
    const testKey = '__fst_test__';
    storage.setItem(testKey, '1');
    storage.removeItem(testKey);
    return 'detected';
  } catch {
    return typeof window !== 'undefined' && type in window ? 'blocked' : 'unsupported';
  }
}

function inferBrowserSummary(): { browser: string; engine: string; os: string } {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';

  let browser = 'Unknown';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/OPR\//i.test(ua)) browser = 'Opera';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome / Chromium';
  else if (/Safari\//i.test(ua)) browser = 'Apple Safari';

  let engine = 'Unknown';
  if (/Gecko\//i.test(ua) && /Firefox\//i.test(ua)) engine = 'Gecko';
  else if (/AppleWebKit\//i.test(ua) && /Chrome\//i.test(ua)) engine = 'Blink';
  else if (/AppleWebKit\//i.test(ua)) engine = 'WebKit';

  let os = 'Unknown';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, engine, os };
}

export function detectBrowserAndCapabilities(): DiagnosticMetric[] {
  const win = typeof window !== 'undefined' ? window : null;
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const { browser, engine, os } = inferBrowserSummary();

  const localStorageStatus = win ? checkStorage('localStorage') : 'unavailable';
  const sessionStorageStatus = win ? checkStorage('sessionStorage') : 'unavailable';
  const hasWebRTC = Boolean(win && ('RTCPeerConnection' in win || 'webkitRTCPeerConnection' in win));
  const hasAudio = Boolean(win && ('AudioContext' in win || 'webkitAudioContext' in win));
  const hasCanvas = typeof document !== 'undefined' && Boolean(document.createElement('canvas').getContext);
  const hasCssSupports = typeof CSS !== 'undefined' && typeof CSS.supports === 'function';

  return [
    {
      id: 'browser-identity',
      label: 'Browser & Engine (UA-inferred)',
      value: `${browser} (${engine})`,
      classification: 'estimate',
      availability: 'detected',
      explanation: 'Inferred from navigator.userAgent; may be spoofed or reduced.',
    },
    {
      id: 'os-family',
      label: 'Operating System Family',
      value: os,
      classification: 'estimate',
      availability: 'detected',
      explanation: 'Inferred from User-Agent / platform hints.',
    },
    {
      id: 'webrtc-support',
      label: 'WebRTC (RTCPeerConnection)',
      value: hasWebRTC ? 'Supported' : 'Unsupported',
      classification: hasWebRTC ? 'actual' : 'unsupported',
      availability: hasWebRTC ? 'detected' : 'unsupported',
      explanation: 'Real-time communication API; can leak local/public IPs if unrestricted.',
    },
    {
      id: 'storage-apis',
      label: 'Storage APIs',
      value: `localStorage: ${localStorageStatus}, sessionStorage: ${sessionStorageStatus}`,
      classification: 'actual',
      availability: localStorageStatus === 'detected' ? 'detected' : 'blocked',
      rawDetails: {
        localStorage: localStorageStatus,
        sessionStorage: sessionStorageStatus,
        indexedDB: Boolean(win && 'indexedDB' in win),
        storageManager: Boolean(nav && 'storage' in nav),
        cookiesEnabled: nav?.cookieEnabled ?? false,
      },
    },
    {
      id: 'workers-wasm-crypto',
      label: 'Workers, Wasm & Web Crypto',
      value: [
        typeof Worker !== 'undefined' ? 'WebWorkers' : null,
        nav && 'serviceWorker' in nav ? 'ServiceWorker' : null,
        typeof WebAssembly !== 'undefined' ? 'WebAssembly' : null,
        typeof crypto !== 'undefined' && 'subtle' in crypto ? 'WebCrypto' : null,
      ]
        .filter(Boolean)
        .join(', ') || 'None detected',
      classification: 'actual',
      availability: 'detected',
      explanation: 'Core execution and cryptographic APIs.',
    },
    {
      id: 'media-css-apis',
      label: 'Audio, Canvas & CSS.supports',
      value: `Audio: ${hasAudio ? 'Yes' : 'No'} • Canvas: ${hasCanvas ? 'Yes' : 'No'} • CSS.supports: ${hasCssSupports ? 'Yes' : 'No'}`,
      classification: 'actual',
      availability: 'detected',
      explanation: 'Graphics, audio processing, and CSS feature-detection APIs.',
    },
  ];
}
