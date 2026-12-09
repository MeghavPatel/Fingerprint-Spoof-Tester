import type { DiagnosticMetric } from '@/types/diagnostics';

interface GPUAdapterLike {
  info?: {
    vendor?: string;
    architecture?: string;
    device?: string;
    description?: string;
  };
  features?: Set<string>;
  limits?: Record<string, number>;
}

interface NavigatorGPULike {
  requestAdapter?: () => Promise<GPUAdapterLike | null>;
}

export async function detectWebGPU(): Promise<DiagnosticMetric[]> {
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { gpu?: NavigatorGPULike }) : null;

  if (!nav || !('gpu' in nav) || !nav.gpu) {
    return [
      {
        id: 'webgpu-api',
        label: 'WebGPU API (navigator.gpu)',
        value: 'Unsupported',
        classification: 'unsupported',
        availability: 'unsupported',
        explanation:
          'navigator.gpu is not exposed in this browser. Note: This does not mean a GPU is absent—WebGPU may simply be disabled or unsupported.',
        compatibility: 'Chrome 113+, Edge 113+, Safari 18+ (partial), Firefox (flag)',
      },
    ];
  }

  try {
    const adapter = await nav.gpu.requestAdapter?.();
    if (!adapter) {
      return [
        {
          id: 'webgpu-api',
          label: 'WebGPU Adapter',
          value: 'Unavailable (no adapter returned)',
          classification: 'unavailable',
          availability: 'unavailable',
          explanation:
            'navigator.gpu is present, but requestAdapter() returned null. WebGPU may be blocked by policy, driver blocklist, or headless mode. A physical GPU may still exist.',
          compatibility: 'Requires compatible GPU driver and secure context (HTTPS/localhost)',
        },
      ];
    }

    const features = adapter.features ? Array.from(adapter.features) : [];
    const limits: Record<string, number> = {};
    if (adapter.limits) {
      for (const key in adapter.limits) {
        const val = adapter.limits[key];
        if (typeof val === 'number') limits[key] = val;
      }
    }

    return [
      {
        id: 'webgpu-api',
        label: 'WebGPU Adapter',
        value: adapter.info?.description || adapter.info?.vendor || 'Adapter available',
        classification: 'actual',
        availability: 'detected',
        explanation: 'WebGPU adapter successfully acquired via navigator.gpu.requestAdapter().',
        compatibility: 'Chrome 113+, Edge 113+',
        rawDetails: {
          info: adapter.info ?? 'Not exposed by browser',
          featureCount: features.length,
          features,
          limits,
        },
      },
    ];
  } catch (err) {
    return [
      {
        id: 'webgpu-api',
        label: 'WebGPU Adapter',
        value: 'Blocked or Error',
        classification: 'unavailable',
        availability: 'blocked',
        explanation:
          err instanceof Error
            ? `requestAdapter() failed: ${err.message}`
            : 'WebGPU adapter request was blocked or threw an error.',
      },
    ];
  }
}
