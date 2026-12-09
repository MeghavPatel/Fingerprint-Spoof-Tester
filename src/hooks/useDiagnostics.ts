import { useCallback, useState } from 'react';
import { getBasicBrowserMetrics } from '@/detection/browserInfo';
import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import { detectGpuAndWebGL } from '@/detection/gpu';
import { detectWebGPU } from '@/detection/webgpu';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { DiagnosticMetric, SectionId, SectionRunState } from '@/types/diagnostics';

type DiagnosticsMap = Record<SectionId, SectionRunState>;

function createInitialState(): DiagnosticsMap {
  const initial = {} as DiagnosticsMap;
  for (const section of DIAGNOSTIC_SECTIONS) {
    initial[section.id] = {
      status: 'idle',
      lastRunAt: null,
      metrics: [],
    };
  }
  return initial;
}

async function executeSection(id: SectionId): Promise<DiagnosticMetric[]> {
  switch (id) {
    case 'overview':
      return getBasicBrowserMetrics();
    case 'cpu-hardware':
      return detectCpuAndDevice();
    case 'gpu':
    case 'webgl':
      return detectGpuAndWebGL();
    case 'webgpu':
      return detectWebGPU();
    case 'browser-info':
      return detectBrowserAndCapabilities();
    default:
      return [];
  }
}

export function useDiagnostics() {
  const [sections, setSections] = useState<DiagnosticsMap>(createInitialState);
  const [isRunningAll, setIsRunningAll] = useState(false);

  const runSection = useCallback(async (id: SectionId) => {
    setSections((prev) => ({
      ...prev,
      [id]: { ...prev[id], status: 'running', errorMessage: undefined },
    }));

    try {
      const metrics = await executeSection(id);
      const now = new Date().toISOString();

      setSections((prev) => ({
        ...prev,
        [id]: {
          status: 'completed',
          lastRunAt: now,
          metrics,
        },
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected diagnostic error';
      setSections((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          status: 'error',
          errorMessage: message,
        },
      }));
    }
  }, []);

  const runAll = useCallback(async () => {
    setIsRunningAll(true);
    try {
      for (const section of DIAGNOSTIC_SECTIONS) {
        await runSection(section.id);
      }
    } finally {
      setIsRunningAll(false);
    }
  }, [runSection]);

  return { sections, isRunningAll, runSection, runAll };
}
