import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { SectionId, SectionRunState } from '@/types/diagnostics';
import {
  buildScanSnapshot,
  downloadJsonFile,
  exportSnapshotJson,
} from '@/utils/snapshotIO';

interface ExportPageProps {
  sections: Record<SectionId, SectionRunState>;
}

export function ExportPage({ sections }: ExportPageProps) {
  const [copied, setCopied] = useState(false);

  const snapshot = useMemo(() => buildScanSnapshot(sections, 'Exported Scan'), [sections]);
  const jsonOutput = useMemo(() => exportSnapshotJson(snapshot), [snapshot]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard?.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard rejection
    }
  };

  const handleDownload = () => {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    downloadJsonFile(`fingerprint-spoof-tester-${stamp}.json`, jsonOutput);
  };

  return (
    <div className="space-y-6">
      <Card
        title="Export Diagnostic Results (JSON)"
        subtitle="Schema v1.0.0 • Generated 100% locally in your browser without external transmission"
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleCopyJson}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </Button>
            <Button size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download JSON</span>
            </Button>
          </div>
        }
      >
        <p className="mb-3 text-xs text-slate-600 dark:text-slate-400">
          Includes scan timestamp, browser & hardware metrics, GPU/WebGL/WebGPU/Canvas/AudioContext
          results, privacy analysis, hashes, API availability, and errors. You can re-import this
          JSON file in the <strong>Comparison</strong> tab later.
        </p>
        <pre className="max-h-96 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {jsonOutput}
        </pre>
      </Card>
    </div>
  );
}
