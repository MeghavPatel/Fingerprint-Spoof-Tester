import type { DiagnosticMetric } from '@/types/diagnostics';

/**
 * Collects basic, non-invasive browser environment metadata locally.
 * Clearly marks actual values vs unavailable/unsupported APIs.
 */
export function getBasicBrowserMetrics(): DiagnosticMetric[] {
  const nav = typeof navigator !== 'undefined' ? navigator : null;

  return [
    {
      id: 'user-agent',
      label: 'User-Agent',
      value: nav?.userAgent ?? null,
      classification: nav?.userAgent ? 'actual' : 'unavailable',
      note: 'Reported by navigator.userAgent; may be frozen or spoofed by privacy browsers.',
    },
    {
      id: 'language',
      label: 'Primary Language',
      value: nav?.language ?? null,
      classification: nav?.language ? 'actual' : 'unavailable',
    },
    {
      id: 'hardware-concurrency',
      label: 'Logical CPU Cores',
      value: typeof nav?.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
      classification: typeof nav?.hardwareConcurrency === 'number' ? 'actual' : 'unavailable',
      note: 'Reported by navigator.hardwareConcurrency; often capped or spoofed.',
    },
    {
      id: 'device-memory',
      label: 'Device Memory (GiB)',
      value:
        nav && 'deviceMemory' in nav && typeof (nav as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
          ? (nav as Navigator & { deviceMemory?: number }).deviceMemory ?? null
          : null,
      classification:
        nav && 'deviceMemory' in nav
          ? 'estimate'
          : 'unsupported',
      note: 'Coarse power-of-two estimate; unsupported in Firefox and Safari.',
    },
  ];
}
