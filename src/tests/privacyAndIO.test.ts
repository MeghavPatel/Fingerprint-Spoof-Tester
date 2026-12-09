import { beforeEach, describe, expect, it } from 'vitest';
import { compareSnapshots } from '@/fingerprinting/comparison';
import { analyzePrivacyFromMetrics } from '@/fingerprinting/privacyAnalysis';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId, SectionRunState } from '@/types/diagnostics';
import {
  buildScanSnapshot,
  clearSnapshots,
  exportSnapshotJson,
  loadSnapshots,
  parseImportedSnapshot,
  saveSnapshot,
} from '@/utils/snapshotIO';

function createEmptySections(): Record<SectionId, SectionRunState> {
  const map = {} as Record<SectionId, SectionRunState>;
  for (const s of DIAGNOSTIC_SECTIONS) {
    map[s.id] = { status: 'completed', lastRunAt: '2026-12-09T00:00:00Z', metrics: [] };
  }
  return map;
}

describe('Stage 4 Privacy Analysis, Comparison & Snapshot IO', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exports valid JSON with schemaVersion 1.0.0 and imports safely as source=imported', () => {
    const sections = createEmptySections();
    sections.overview.metrics = [
      {
        id: 'combined-fingerprint-hash',
        label: 'Combined',
        value: 'a'.repeat(64),
        classification: 'actual',
      },
    ];

    const snapshot = buildScanSnapshot(sections, 'Baseline Scan');
    const json = exportSnapshotJson(snapshot);
    const parsed = parseImportedSnapshot(json);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.snapshot.schemaVersion).toBe('1.0.0');
      expect(parsed.snapshot.source).toBe('imported');
      expect(parsed.snapshot.combinedHash).toBe('a'.repeat(64));
    }
  });

  it('rejects malformed JSON and invalid report schemas on import', () => {
    const malformed = parseImportedSnapshot('{ not valid json');
    expect(malformed.ok).toBe(false);

    const wrongSchema = parseImportedSnapshot(JSON.stringify({ schemaVersion: '0.0.1' }));
    expect(wrongSchema.ok).toBe(false);
  });

  it('compares two snapshots and detects changed, added, and removed properties', () => {
    const baseSections = createEmptySections();
    baseSections['cpu-hardware'].metrics = [
      { id: 'hardware-concurrency', label: 'Logical CPU Cores', value: 8, classification: 'actual' },
      { id: 'old-prop', label: 'Old Prop', value: 'x', classification: 'actual' },
    ];

    const targetSections = createEmptySections();
    targetSections['cpu-hardware'].metrics = [
      { id: 'hardware-concurrency', label: 'Logical CPU Cores', value: 4, classification: 'actual' },
      { id: 'new-prop', label: 'New Prop', value: 'y', classification: 'actual' },
    ];

    const baseSnap = buildScanSnapshot(baseSections, 'Base');
    const targetSnap = buildScanSnapshot(targetSections, 'Target');
    const diff = compareSnapshots(baseSnap, targetSnap);

    expect(diff.summary.changed).toBe(1);
    expect(diff.summary.added).toBe(1);
    expect(diff.summary.removed).toBe(1);
  });

  it('persists and clears local snapshots in localStorage', () => {
    const snap = buildScanSnapshot(createEmptySections(), 'Test Persist');
    saveSnapshot(snap);
    expect(loadSnapshots()).toHaveLength(1);

    clearSnapshots();
    expect(loadSnapshots()).toHaveLength(0);
  });

  it('classifies privacy signals honestly without false tracking-protection claims', () => {
    const sections = createEmptySections();
    sections.canvas.metrics = [
      {
        id: 'canvas-error',
        label: 'Canvas',
        value: 'Blocked',
        classification: 'unavailable',
        availability: 'blocked',
      },
    ];

    const report = analyzePrivacyFromMetrics(sections);
    const canvasFinding = report.findings.find((f) => f.id === 'canvas-restriction');
    const trackingFinding = report.findings.find((f) => f.id === 'tracking-protection');

    expect(canvasFinding?.classification).toBe('directly-detected');
    expect(trackingFinding?.classification).toBe('not-detectable');
  });
});
