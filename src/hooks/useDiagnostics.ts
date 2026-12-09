import { useCallback, useRef, useState } from 'react';
import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import { detectGpuAndWebGL } from '@/detection/gpu';
import { detectWebGPU } from '@/detection/webgpu';
import { runAudioFingerprint } from '@/fingerprinting/audio';
import { runCanvasFingerprint } from '@/fingerprinting/canvas';
import { runCombinedFingerprint } from '@/fingerprinting/combined';
import { runPrivacyAnalysis } from '@/fingerprinting/privacyAnalysis';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import { runWebGLFingerprint } from '@/fingerprinting/webgl';
import type { DiagnosticMetric, SectionId, SectionRunState } from '@/types/diagnostics';
import type { ScanSnapshot } from '@/types/privacy';
import {
  buildScanSnapshot,
  clearSnapshots,
  loadSnapshots,
  saveSnapshot,
} from '@/utils/snapshotIO';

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

async function executeSection(
  id: SectionId,
  currentSections: DiagnosticsMap
): Promise<DiagnosticMetric[]> {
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
    case 'privacy-analysis': {
      const { metrics } = await runPrivacyAnalysis(currentSections);
      return metrics;
    }
    default:
      return [];
  }
}

export function useDiagnostics() {
  const [sections, setSections] = useState<DiagnosticsMap>(createInitialState);
  const [snapshots, setSnapshots] = useState<ScanSnapshot[]>(() => loadSnapshots());
  const [isRunningAll, setIsRunningAll] = useState(false);
  const inFlightRef = useRef<Set<SectionId>>(new Set());
  const sectionsRef = useRef<DiagnosticsMap>(sections);
  sectionsRef.current = sections;

  const runSection = useCallback(async (id: SectionId) => {
    if (inFlightRef.current.has(id)) return;
    inFlightRef.current.add(id);

    setSections((prev) => ({
      ...prev,
      [id]: { ...prev[id], status: 'running', errorMessage: undefined },
    }));

    try {
      const metrics = await executeSection(id, sectionsRef.current);
      const now = new Date().toISOString();

      setSections((prev) => {
        const next = {
          ...prev,
          [id]: {
            status: 'completed' as const,
            lastRunAt: now,
            metrics,
          },
        };
        sectionsRef.current = next;
        return next;
      });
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
        if (section.id !== 'comparison' && section.id !== 'export') {
          await runSection(section.id);
        }
      }
    } finally {
      setIsRunningAll(false);
    }
  }, [isRunningAll, runSection]);

  const saveCurrentSnapshot = useCallback((label?: string) => {
    const snapshot = buildScanSnapshot(sectionsRef.current, label);
    const updated = saveSnapshot(snapshot);
    setSnapshots(updated);
    return snapshot;
  }, []);

  const importSnapshot = useCallback((snapshot: ScanSnapshot) => {
    const updated = saveSnapshot(snapshot);
    setSnapshots(updated);
  }, []);

  const clearSnapshotHistory = useCallback(() => {
    clearSnapshots();
    setSnapshots([]);
  }, []);

  return {
    sections,
    snapshots,
    isRunningAll,
    runSection,
    runAll,
    saveCurrentSnapshot,
    importSnapshot,
    clearSnapshotHistory,
  };
}
