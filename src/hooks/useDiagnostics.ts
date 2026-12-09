import { useCallback, useState } from 'react';
import { getBasicBrowserMetrics } from '@/detection/browserInfo';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId, SectionRunState } from '@/types/diagnostics';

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

export function useDiagnostics() {
  const [sections, setSections] = useState<DiagnosticsMap>(createInitialState);
  const [isRunningAll, setIsRunningAll] = useState(false);

  const runSection = useCallback(async (id: SectionId) => {
    setSections((prev) => ({
      ...prev,
      [id]: { ...prev[id], status: 'running', errorMessage: undefined },
    }));

    try {
      const metrics = id === 'overview' || id === 'browser-info' ? getBasicBrowserMetrics() : [];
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
