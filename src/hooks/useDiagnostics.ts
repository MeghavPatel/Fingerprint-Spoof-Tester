import { useCallback, useRef, useState } from 'react';
import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import { detectGpuAndWebGL } from '@/detection/gpu';
import { detectWebGPU } from '@/detection/webgpu';
import { runAudioFingerprint } from '@/fingerprinting/audio';
import { runCanvasFingerprint } from '@/fingerprinting/canvas';
import { runCombinedFingerprint } from '@/fingerprinting/combined';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import { runWebGLFingerprint } from '@/fingerprinting/webgl';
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
      return runCombinedFingerprint();
    case 'cpu-hardware':
      return detectCpuAndDevice();
    case 'gpu':
      return detectGpuAndWebGL();
    case 'webgl':
      return runWebGLFingerprint();
    case 'webgpu':
      return detectWebGPU();
    case 'canvas':
      return runCanvasFingerprint();
    case 'audiocontext':
      return runAudioFingerprint();
    case 'browser-info':
      return detectBrowserAndCapabilities();
    default:
      return [];
  }
}

export function useDiagnostics() {
  const [sections, setSections] = useState<DiagnosticsMap>(createInitialState);
  const [isRunningAll, setIsRunningAll] = useState(false);
  const inFlightRef = useRef<Set<SectionId>>(new Set());

  const runSection = useCallback(async (id: SectionId) => {
    if (inFlightRef.current.has(id)) return;
    inFlightRef.current.add(id);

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
    } finally {
      inFlightRef.current.delete(id);
    }
  }, []);

  const runAll = useCallback(async () => {
    if (isRunningAll) return;
    setIsRunningAll(true);
    try {
      for (const section of DIAGNOSTIC_SECTIONS) {
        await runSection(section.id);
      }
    } finally {
      setIsRunningAll(false);
    }
  }, [isRunningAll, runSection]);

  return { sections, isRunningAll, runSection, runAll };
}
