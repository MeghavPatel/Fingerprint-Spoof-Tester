import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId } from '@/types/diagnostics';
import type { ComparisonDiffItem, ScanSnapshot, SnapshotComparisonResult } from '@/types/privacy';

function getReasonHint(metricId: string, status: ComparisonDiffItem['status']): string {
  if (status === 'added') return 'Metric was collected in the target scan but not present in baseline.';
  if (status === 'removed') return 'Metric was present in baseline but omitted or unavailable in target.';
  if (status === 'unchanged') return 'Signal remained identical between both snapshots.';

  if (metricId.includes('canvas')) {
    return 'Canvas output can change due to anti-fingerprinting pixel noise, font changes, or zoom/DPI differences.';
  }
  if (metricId.includes('webgl') || metricId.includes('gpu')) {
    return 'GPU/WebGL differences can result from browser spoofing, driver updates, or switching GPUs.';
  }
  if (metricId.includes('audio')) {
    return 'Audio hash changes may indicate AudioContext noise injection or sample-rate differences.';
  }
  if (metricId.includes('user-agent') || metricId.includes('platform') || metricId.includes('browser')) {
    return 'Browser identity changed due to a User-Agent spoofer, browser update, or comparing different browsers.';
  }
  if (metricId.includes('screen') || metricId.includes('pixel')) {
    return 'Display geometry changes happen when resizing/moving across monitors, changing zoom, or enabling RFP letterboxing.';
  }
  return 'Value changed between the two local snapshots (e.g., privacy setting, extension, or environment change).';
}

export function compareSnapshots(
  baseline: ScanSnapshot,
  target: ScanSnapshot
): SnapshotComparisonResult {
  const diffs: ComparisonDiffItem[] = [];

  for (const sectionMeta of DIAGNOSTIC_SECTIONS) {
    const secId = sectionMeta.id as SectionId;
    const baseMetrics = baseline.sections[secId]?.metrics ?? [];
    const targetMetrics = target.sections[secId]?.metrics ?? [];

    const baseMap = new Map(baseMetrics.map((m) => [m.id, m]));
    const targetMap = new Map(targetMetrics.map((m) => [m.id, m]));
    const allIds = new Set([...baseMap.keys(), ...targetMap.keys()]);

    for (const metricId of allIds) {
      const b = baseMap.get(metricId);
      const t = targetMap.get(metricId);
      const bVal = b ? (b.value === null ? 'Unavailable' : String(b.value)) : null;
      const tVal = t ? (t.value === null ? 'Unavailable' : String(t.value)) : null;

      let status: ComparisonDiffItem['status'] = 'unchanged';
      if (b && !t) status = 'removed';
      else if (!b && t) status = 'added';
      else if (bVal !== tVal) status = 'changed';

      diffs.push({
        key: `${secId}:${metricId}`,
        section: sectionMeta.title,
        label: (t ?? b)!.label,
        status,
        baselineValue: bVal,
        targetValue: tVal,
        reasonHint: getReasonHint(metricId, status),
      });
    }
  }

  return {
    baselineId: baseline.id,
    targetId: target.id,
    hashChanged: baseline.combinedHash !== target.combinedHash,
    baselineHash: baseline.combinedHash,
    targetHash: target.combinedHash,
    diffs,
    summary: {
      changed: diffs.filter((d) => d.status === 'changed').length,
      added: diffs.filter((d) => d.status === 'added').length,
      removed: diffs.filter((d) => d.status === 'removed').length,
      unchanged: diffs.filter((d) => d.status === 'unchanged').length,
    },
  };
}
