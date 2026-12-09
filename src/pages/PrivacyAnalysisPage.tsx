import { Play, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EducationPanel } from '@/components/ui/EducationPanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { analyzePrivacyFromMetrics } from '@/fingerprinting/privacyAnalysis';
import type { SectionId, SectionRunState } from '@/types/diagnostics';
import type { PrivacyClassification } from '@/types/privacy';

const PRIVACY_BADGE_MAP: Record<
  PrivacyClassification,
  { variant: 'detected' | 'estimate' | 'unavailable' | 'unsupported'; label: string }
> = {
  'directly-detected': { variant: 'detected', label: 'Directly detected' },
  possible: { variant: 'estimate', label: 'Possible protection' },
  inferred: { variant: 'estimate', label: 'Inferred restriction' },
  'not-detectable': { variant: 'unavailable', label: 'Not detectable' },
  'not-supported': { variant: 'unsupported', label: 'Not supported' },
};

interface PrivacyAnalysisPageProps {
  sections: Record<SectionId, SectionRunState>;
  onRunAll: () => void;
  isRunningAll: boolean;
}

export function PrivacyAnalysisPage({
  sections,
  onRunAll,
  isRunningAll,
}: PrivacyAnalysisPageProps) {
  const report = analyzePrivacyFromMetrics(sections);

  return (
    <div className="space-y-6">
      <Card
        title="Privacy Analysis & Protection Detection"
        subtitle={report.exposedSurfaceSummary}
        action={
          <Button size="sm" onClick={onRunAll} disabled={isRunningAll}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isRunningAll ? 'Scanning...' : 'Refresh Full Scan'}</span>
          </Button>
        }
      >
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            An unavailable or blocked API alone does not prove browser tracking protection is
            enabled. Below, signals are separated into directly detected protections, possible
            protections, inferred restrictions, and non-detectable behaviors.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {report.findings.map((finding) => {
            const badge = PRIVACY_BADGE_MAP[finding.classification];
            return (
              <div key={finding.id} className="space-y-1.5 py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {finding.title}
                    </span>
                    <StatusBadge variant={badge.variant} label={badge.label} />
                  </div>
                  <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    {finding.signal}
                  </code>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{finding.explanation}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Limitation: {finding.limitation}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      <EducationPanel />
    </div>
  );
}
