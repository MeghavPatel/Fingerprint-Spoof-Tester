import { useMemo, useState, type ChangeEvent } from 'react';
import { GitCompare, PlusCircle, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { compareSnapshots } from '@/fingerprinting/comparison';
import type { ScanSnapshot } from '@/types/privacy';
import { parseImportedSnapshot } from '@/utils/snapshotIO';

interface ComparisonPageProps {
  snapshots: ScanSnapshot[];
  onSaveCurrentSnapshot: () => void;
  onImportSnapshot: (snapshot: ScanSnapshot) => void;
  onClearHistory: () => void;
}

export function ComparisonPage({
  snapshots,
  onSaveCurrentSnapshot,
  onImportSnapshot,
  onClearHistory,
}: ComparisonPageProps) {
  const [baselineId, setBaselineId] = useState<string>('');
  const [targetId, setTargetId] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [showUnchanged, setShowUnchanged] = useState(false);

  const effectiveBaselineId = baselineId || snapshots[1]?.id || snapshots[0]?.id || '';
  const effectiveTargetId = targetId || snapshots[0]?.id || '';

  const baseline = snapshots.find((s) => s.id === effectiveBaselineId) ?? null;
  const target = snapshots.find((s) => s.id === effectiveTargetId) ?? null;

  const comparison = useMemo(() => {
    if (!baseline || !target) return null;
    return compareSnapshots(baseline, target);
  }, [baseline, target]);

  const handleFileImport = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseImportedSnapshot(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      onImportSnapshot(result.snapshot);
      setTargetId(result.snapshot.id);
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      event.target.value = '';
    }
  };

  const visibleDiffs = comparison
    ? comparison.diffs.filter((d) => showUnchanged || d.status !== 'unchanged')
    : [];

  return (
    <div className="space-y-6">
      <Card
        title="Local Fingerprint Comparison"
        subtitle="Compare two local or imported diagnostic snapshots side-by-side. Nothing is compared against remote users."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={onSaveCurrentSnapshot}>
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Current Snapshot</span>
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import JSON</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="sr-only"
              />
            </label>
            {snapshots.length > 0 && (
              <Button variant="ghost" size="sm" onClick={onClearHistory}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear History</span>
              </Button>
            )}
          </div>
        }
      >
        {importError && (
          <div className="mb-4">
            <ErrorState title="Import rejected" message={importError} />
          </div>
        )}

        {snapshots.length < 2 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
            <GitCompare className="mx-auto mb-2 h-6 w-6 text-slate-400" aria-hidden="true" />
            <p className="font-medium text-slate-800 dark:text-slate-200">
              Need at least 2 snapshots to compare ({snapshots.length} stored locally)
            </p>
            <p className="mt-1 text-xs">
              Run diagnostics, click <strong>Save Current Snapshot</strong>, toggle a privacy setting
              or import a previous JSON report, then compare them here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Baseline Snapshot</span>
                <select
                  value={effectiveBaselineId}
                  onChange={(e) => setBaselineId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {snapshots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.source})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Target Snapshot</span>
                <select
                  value={effectiveTargetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {snapshots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.source})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {comparison && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      variant={comparison.hashChanged ? 'estimate' : 'detected'}
                      label={comparison.hashChanged ? 'Combined Hash Changed' : 'Combined Hash Identical'}
                    />
                    <span className="text-slate-600 dark:text-slate-400">
                      Changed: <strong>{comparison.summary.changed}</strong> • Added:{' '}
                      <strong>{comparison.summary.added}</strong> • Removed:{' '}
                      <strong>{comparison.summary.removed}</strong> • Unchanged:{' '}
                      <strong>{comparison.summary.unchanged}</strong>
                    </span>
                  </div>
                  <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={showUnchanged}
                      onChange={(e) => setShowUnchanged(e.target.checked)}
                    />
                    <span>Show unchanged</span>
                  </label>
                </div>

                {visibleDiffs.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No differences detected across collected metrics.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {visibleDiffs.map((diff) => (
                      <div key={diff.key} className="space-y-1.5 py-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {diff.section} — {diff.label}
                          </span>
                          <StatusBadge
                            variant={
                              diff.status === 'changed'
                                ? 'estimate'
                                : diff.status === 'added'
                                  ? 'detected'
                                  : diff.status === 'removed'
                                    ? 'blocked'
                                    : 'unavailable'
                            }
                            label={diff.status}
                          />
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="rounded bg-slate-100 p-2 dark:bg-slate-800/80">
                            <span className="block text-[10px] uppercase text-slate-500">
                              Baseline
                            </span>
                            <code className="break-all text-slate-800 dark:text-slate-200">
                              {diff.baselineValue ?? '—'}
                            </code>
                          </div>
                          <div className="rounded bg-slate-100 p-2 dark:bg-slate-800/80">
                            <span className="block text-[10px] uppercase text-slate-500">
                              Target
                            </span>
                            <code className="break-all text-slate-800 dark:text-slate-200">
                              {diff.targetValue ?? '—'}
                            </code>
                          </div>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400">{diff.reasonHint}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
