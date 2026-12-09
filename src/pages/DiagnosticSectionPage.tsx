import { Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { DiagnosticSectionMeta, SectionRunState } from '@/types/diagnostics';

interface DiagnosticSectionPageProps {
  meta: DiagnosticSectionMeta;
  state: SectionRunState;
  onRun: () => void;
}

export function DiagnosticSectionPage({ meta, state, onRun }: DiagnosticSectionPageProps) {
  return (
    <div className="space-y-6">
      <Card
        title={meta.title}
        subtitle={meta.description}
        action={
          <div className="flex items-center gap-2.5">
            <StatusBadge variant={state.status} />
            <Button size="sm" onClick={onRun} disabled={state.status === 'running'}>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run Check</span>
            </Button>
          </div>
        }
      >
        {state.status === 'running' && (
          <LoadingState message={`Running ${meta.title} diagnostics locally...`} />
        )}

        {state.status === 'error' && (
          <ErrorState
            message={state.errorMessage ?? 'Unable to complete diagnostic check.'}
            onRetry={onRun}
          />
        )}

        {state.status === 'idle' && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Click <strong>Run Check</strong> above or <strong>Run All Tests</strong> in the header
            to execute this module locally in your browser.
          </p>
        )}

        {state.status === 'completed' && state.metrics.length > 0 && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.metrics.map((metric) => (
              <div key={metric.id} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {metric.label}
                      </span>
                      <StatusBadge variant={metric.classification} />
                      {metric.availability && metric.availability !== 'detected' && (
                        <StatusBadge variant={metric.availability} />
                      )}
                    </div>
                    {(metric.explanation || metric.note) && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {metric.explanation ?? metric.note}
                      </p>
                    )}
                    {metric.compatibility && (
                      <p className="text-xs text-slate-500 dark:text-slate-500">
                        Compatibility: {metric.compatibility}
                      </p>
                    )}
                  </div>
                  <code className="max-w-md break-all rounded bg-slate-100 px-2.5 py-1 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    {metric.value === null ? 'Unavailable' : String(metric.value)}
                  </code>
                </div>

                {metric.rawDetails && (
                  <details className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                    <summary className="cursor-pointer font-medium text-slate-700 dark:text-slate-300">
                      Technical Details
                    </summary>
                    <pre className="mt-2 overflow-x-auto text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {JSON.stringify(metric.rawDetails, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}

        {state.status === 'completed' && state.metrics.length === 0 && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Module scaffolded in Stage 1. Detailed {meta.title} probes will be implemented in Stage{' '}
            {meta.stage}.
          </p>
        )}
      </Card>
    </div>
  );
}
