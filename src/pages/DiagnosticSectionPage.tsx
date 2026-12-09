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
              <div
                key={metric.id}
                className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {metric.label}
                    </span>
                    <StatusBadge variant={metric.classification} />
                  </div>
                  {metric.note && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {metric.note}
                    </p>
                  )}
                </div>
                <code className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  {metric.value === null ? 'Unavailable' : String(metric.value)}
                </code>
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
