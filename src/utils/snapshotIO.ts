import { analyzePrivacyFromMetrics } from '@/fingerprinting/privacyAnalysis';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId, SectionRunState } from '@/types/diagnostics';
import type { ScanSnapshot } from '@/types/privacy';
import { readStorage, writeStorage } from '@/utils/storage';

const SNAPSHOTS_KEY = 'scan_snapshots';
const MAX_LOCAL_SNAPSHOTS = 15;

export function buildScanSnapshot(
  sections: Record<SectionId, SectionRunState>,
  label?: string
): ScanSnapshot {
  const combinedMetric = sections.overview?.metrics?.find(
    (m) => m.id === 'combined-fingerprint-hash'
  );
  const combinedHash =
    combinedMetric && typeof combinedMetric.value === 'string' && /^[0-9a-f]{64}$/.test(combinedMetric.value)
      ? combinedMetric.value
      : null;

  const privacyAnalysis = analyzePrivacyFromMetrics(sections);
  const createdAt = new Date().toISOString();

  return {
    schemaVersion: '1.0.0',
    id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    label: label?.trim() || `Local Scan (${new Date(createdAt).toLocaleTimeString()})`,
    source: 'live',
    createdAt,
    combinedHash,
    sections,
    privacyAnalysis,
  };
}

export function loadSnapshots(): ScanSnapshot[] {
  const raw = readStorage(SNAPSHOTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => isValidSnapshotObject(item));
  } catch {
    return [];
  }
}

export function saveSnapshot(snapshot: ScanSnapshot): ScanSnapshot[] {
  const existing = loadSnapshots();
  const next = [snapshot, ...existing.filter((s) => s.id !== snapshot.id)].slice(
    0,
    MAX_LOCAL_SNAPSHOTS
  );
  writeStorage(SNAPSHOTS_KEY, JSON.stringify(next));
  return next;
}

export function clearSnapshots(): void {
  writeStorage(SNAPSHOTS_KEY, JSON.stringify([]));
}

export function isValidSnapshotObject(obj: unknown): obj is ScanSnapshot {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const candidate = obj as Record<string, unknown>;

  if (candidate.schemaVersion !== '1.0.0') return false;
  if (typeof candidate.id !== 'string' || !candidate.id) return false;
  if (typeof candidate.createdAt !== 'string' || !candidate.createdAt) return false;
  if (!candidate.sections || typeof candidate.sections !== 'object' || Array.isArray(candidate.sections)) {
    return false;
  }

  const sections = candidate.sections as Record<string, unknown>;
  for (const sec of DIAGNOSTIC_SECTIONS) {
    const entry = sections[sec.id];
    if (entry !== undefined) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
      const e = entry as Record<string, unknown>;
      if (typeof e.status !== 'string' || !Array.isArray(e.metrics)) return false;
    }
  }

  return true;
}

export function parseImportedSnapshot(
  jsonText: string
): { ok: true; snapshot: ScanSnapshot } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Malformed JSON file: unable to parse.' };
  }

  if (!isValidSnapshotObject(parsed)) {
    return {
      ok: false,
      error: 'Invalid report schema: expected a Fingerprint-Spoof-Tester v1.0.0 JSON export.',
    };
  }

  // Never trust imported data as live browser detection
  const sanitized: ScanSnapshot = {
    ...parsed,
    id: `imported_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label: parsed.label ? `[Imported] ${parsed.label}` : `[Imported] ${parsed.createdAt}`,
    source: 'imported',
    privacyAnalysis: parsed.privacyAnalysis ?? analyzePrivacyFromMetrics(parsed.sections),
  };

  return { ok: true, snapshot: sanitized };
}

export function exportSnapshotJson(snapshot: ScanSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
