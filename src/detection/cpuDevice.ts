import type { DiagnosticMetric } from '@/types/diagnostics';

interface NavigatorUADataLike {
  brands?: Array<{ brand: string; version: string }>;
  mobile?: boolean;
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<Record<string, unknown>>;
}

export async function detectCpuAndDevice(): Promise<DiagnosticMetric[]> {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const win = typeof window !== 'undefined' ? window : null;
  const scr = typeof screen !== 'undefined' ? screen : null;

  const metrics: DiagnosticMetric[] = [
    {
      id: 'cpu-model-limitation',
      label: 'Physical CPU Model',
      value: 'Not exposed by standard Web APIs',
      classification: 'unavailable',
      availability: 'unavailable',
      explanation:
        'Browsers intentionally withhold exact physical CPU model strings (e.g., Intel Core i7-13700K) to reduce passive hardware fingerprinting.',
      compatibility: 'All modern browsers',
    },
    {
      id: 'hardware-concurrency',
      label: 'Logical CPU Cores',
      value: typeof nav?.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
      classification: typeof nav?.hardwareConcurrency === 'number' ? 'actual' : 'unavailable',
      availability: typeof nav?.hardwareConcurrency === 'number' ? 'detected' : 'unavailable',
      explanation:
        'Reported by navigator.hardwareConcurrency. Privacy browsers (e.g., Tor Browser, Brave) often cap or spoof this value.',
      compatibility: 'Chrome 37+, Firefox 48+, Safari 15.4+',
    },
    {
      id: 'device-memory',
      label: 'Device Memory (GiB)',
      value:
        nav && 'deviceMemory' in nav && typeof (nav as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
          ? (nav as Navigator & { deviceMemory?: number }).deviceMemory ?? null
          : null,
      classification: nav && 'deviceMemory' in nav ? 'estimate' : 'unsupported',
      availability: nav && 'deviceMemory' in nav ? 'detected' : 'unsupported',
      explanation:
        'Coarse power-of-two RAM estimate (e.g., 0.25, 0.5, 1, 2, 4, 8 GiB) via navigator.deviceMemory.',
      compatibility: 'Chromium-based browsers; unsupported in Firefox & Safari',
    },
    {
      id: 'platform',
      label: 'Navigator Platform',
      value: nav?.platform || null,
      classification: nav?.platform ? 'actual' : 'unavailable',
      availability: nav?.platform ? 'detected' : 'unavailable',
      explanation: 'Legacy navigator.platform string; often frozen or generalized (e.g., Win32, MacIntel).',
      compatibility: 'All browsers (deprecated)',
    },
    {
      id: 'user-agent',
      label: 'User-Agent',
      value: nav?.userAgent || null,
      classification: nav?.userAgent ? 'actual' : 'unavailable',
      availability: nav?.userAgent ? 'detected' : 'unavailable',
      explanation: 'navigator.userAgent string; modern browsers increasingly reduce/freeze minor tokens.',
      compatibility: 'All browsers',
    },
  ];

  // User-Agent Client Hints
  const uaData = nav && 'userAgentData' in nav ? (nav as Navigator & { userAgentData?: NavigatorUADataLike }).userAgentData : undefined;
  if (!uaData) {
    metrics.push({
      id: 'ua-client-hints',
      label: 'User-Agent Client Hints',
      value: null,
      classification: 'unsupported',
      availability: 'unsupported',
      explanation: 'navigator.userAgentData is not supported in this browser.',
      compatibility: 'Chromium 90+; unsupported in Firefox & Safari',
    });
  } else {
    let highEntropy: Record<string, unknown> = {};
    try {
      if (typeof uaData.getHighEntropyValues === 'function') {
        highEntropy = await uaData.getHighEntropyValues([
          'architecture',
          'bitness',
          'model',
          'platformVersion',
        ]);
      }
    } catch {
      // Blocked or restricted by permissions policy
    }

    metrics.push({
      id: 'ua-client-hints',
      label: 'User-Agent Client Hints',
      value: uaData.platform ?? 'Available',
      classification: 'actual',
      availability: 'detected',
      explanation: 'Structured platform and architecture hints from navigator.userAgentData.',
      compatibility: 'Chromium 90+',
      rawDetails: {
        brands: uaData.brands ?? [],
        mobile: uaData.mobile ?? null,
        platform: uaData.platform ?? null,
        ...highEntropy,
      },
    });
  }

  const maxTouchPoints = typeof nav?.maxTouchPoints === 'number' ? nav.maxTouchPoints : null;
  const hasTouchEvent = win ? 'ontouchstart' in win : false;
  metrics.push({
    id: 'touch-capability',
    label: 'Touch Capability',
    value: maxTouchPoints !== null ? `${maxTouchPoints} max touch points` : hasTouchEvent ? 'Touch events supported' : 'No touch detected',
    classification: maxTouchPoints !== null ? 'actual' : 'estimate',
    availability: 'detected',
    explanation: 'Derived from navigator.maxTouchPoints and ontouchstart feature detection.',
    compatibility: 'All modern browsers',
  });

  metrics.push(
    {
      id: 'device-pixel-ratio',
      label: 'Device Pixel Ratio',
      value: typeof win?.devicePixelRatio === 'number' ? win.devicePixelRatio : null,
      classification: typeof win?.devicePixelRatio === 'number' ? 'actual' : 'unavailable',
      availability: typeof win?.devicePixelRatio === 'number' ? 'detected' : 'unavailable',
      explanation: 'Ratio of physical pixels to CSS pixels (window.devicePixelRatio); affected by OS scaling and browser zoom.',
      compatibility: 'All modern browsers',
    },
    {
      id: 'screen-resolution',
      label: 'Screen Resolution',
      value: scr ? `${scr.width} × ${scr.height}` : null,
      classification: scr ? 'actual' : 'unavailable',
      availability: scr ? 'detected' : 'unavailable',
      explanation: 'Total screen dimensions reported by screen.width and screen.height.',
      compatibility: 'All browsers',
    },
    {
      id: 'available-screen',
      label: 'Available Screen Dimensions',
      value: scr ? `${scr.availWidth} × ${scr.availHeight}` : null,
      classification: scr ? 'actual' : 'unavailable',
      availability: scr ? 'detected' : 'unavailable',
      explanation: 'Screen area excluding OS taskbars/docks (screen.availWidth × screen.availHeight).',
      compatibility: 'All browsers',
    },
    {
      id: 'color-depth',
      label: 'Color Depth',
      value: scr ? `${scr.colorDepth}-bit` : null,
      classification: scr ? 'actual' : 'unavailable',
      availability: scr ? 'detected' : 'unavailable',
      explanation: 'Bits per pixel reported by screen.colorDepth.',
      compatibility: 'All browsers',
    },
    {
      id: 'languages',
      label: 'Language Preferences',
      value: nav?.languages?.length ? nav.languages.join(', ') : nav?.language ?? null,
      classification: nav?.language ? 'actual' : 'unavailable',
      availability: nav?.language ? 'detected' : 'unavailable',
      explanation: 'Preferred languages from navigator.languages and navigator.language.',
      compatibility: 'All browsers',
    },
    {
      id: 'timezone',
      label: 'Timezone',
      value: (() => {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
        } catch {
          return null;
        }
      })(),
      classification: 'actual',
      availability: 'detected',
      explanation: 'IANA timezone identifier from Intl.DateTimeFormat().resolvedOptions().timeZone.',
      compatibility: 'All modern browsers',
    },
    {
      id: 'online-status',
      label: 'Online Status',
      value: typeof nav?.onLine === 'boolean' ? (nav.onLine ? 'Online' : 'Offline') : null,
      classification: typeof nav?.onLine === 'boolean' ? 'actual' : 'unavailable',
      availability: typeof nav?.onLine === 'boolean' ? 'detected' : 'unavailable',
      explanation: 'Network connectivity hint from navigator.onLine.',
      compatibility: 'All browsers',
    }
  );

  return metrics;
}
