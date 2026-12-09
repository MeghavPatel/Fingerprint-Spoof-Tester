import { ArrowRight, Lock, Play, ShieldAlert, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import type { SectionId, SectionRunState } from '@/types/diagnostics';

interface HomePageProps {
  sections: Record<SectionId, SectionRunState>;
  isRunningAll: boolean;
  onRunAll: () => void;
  onSelectSection: (id: SectionId) => void;
}

export function HomePage({
  sections,
  isRunningAll,
  onRunAll,
  onSelectSection,
}: HomePageProps) {
  const diagnosticCards = DIAGNOSTIC_SECTIONS.filter((s) => s.id !== 'overview');

  return (
    <div className="space-y-6">
      <Card className="border-sky-200/80 bg-gradient-to-br from-white to-sky-50/40 dark:border-sky-900/50 dark:from-slate-900 dark:to-sky-950/20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>100% Client-Side • Zero Telemetry • No Network Uploads</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              Fingerprint-Spoof-Tester
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              A privacy-focused browser fingerprinting and hardware diagnostics suite. Inspect what
              information your browser exposes to websites, understand how fingerprinting works,
              and verify whether your privacy protections or spoofing tools are consistent.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Button size="lg" onClick={onRunAll} disabled={isRunningAll}>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{isRunningAll ? 'Running Diagnostics...' : 'Run All Tests'}</span>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="What is Browser Fingerprinting?"
          subtitle="How websites identify devices without cookies"
        >
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Websites can combine subtle browser and hardware signals—such as CPU core counts, GPU
            renderer strings, Canvas and WebGL drawing output, AudioContext processing, and
            locale settings—into a probabilistic identifier. Even when cookies are cleared,
            these signals can remain stable.
          </p>
        </Card>

        <Card
          title="Local-Only Execution Guarantee"
          subtitle="Transparent classification of every signal"
        >
          <div className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Every test runs exclusively inside your browser. No results are transmitted to any
              server, database, or analytics service.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <StatusBadge variant="actual" />
              <StatusBadge variant="estimate" />
              <StatusBadge variant="unavailable" />
              <StatusBadge variant="unsupported" />
            </div>
          </div>
        </Card>
      </div>

      <section aria-labelledby="sections-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3
            id="sections-heading"
            className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Diagnostic Sections
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {diagnosticCards.length} modules
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {diagnosticCards.map((section) => {
            const state = sections[section.id];
            return (
              <Card
                key={section.id}
                title={section.title}
                action={<StatusBadge variant={state.status} />}
                className="flex flex-col justify-between transition-colors hover:border-sky-300 dark:hover:border-sky-800"
              >
                <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                  {section.description}
                </p>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    {section.stage === 1 ? (
                      <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Stage {section.stage}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectSection(section.id)}
                    aria-label={`Open ${section.title}`}
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
