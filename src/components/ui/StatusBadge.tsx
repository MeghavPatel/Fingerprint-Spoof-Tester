import type { ApiAvailability, DataClassification, DiagnosticStatus } from '@/types/diagnostics';

type BadgeVariant = DiagnosticStatus | DataClassification | ApiAvailability;

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  idle: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  running: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  detected: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  actual: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  estimate: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  blocked: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  unavailable: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  unsupported: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  error: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
};

const VARIANT_LABELS: Record<BadgeVariant, string> = {
  idle: 'Ready',
  running: 'Running',
  completed: 'Completed',
  detected: 'Detected',
  actual: 'Actual',
  estimate: 'Estimate',
  blocked: 'Blocked',
  unavailable: 'Unavailable',
  unsupported: 'Unsupported',
  error: 'Error',
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label?: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANT_STYLES[variant]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label ?? VARIANT_LABELS[variant]}
    </span>
  );
}
