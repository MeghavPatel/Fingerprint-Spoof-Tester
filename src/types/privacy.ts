import type { DiagnosticMetric, SectionId, SectionRunState } from './diagnostics';

export type PrivacyClassification =
  | 'directly-detected'
  | 'possible'
  | 'inferred'
  | 'not-detectable'
  | 'not-supported';

export interface PrivacyFinding {
  id: string;
  title: string;
  classification: PrivacyClassification;
  signal: string;
  explanation: string;
  limitation: string;
}

export interface PrivacyAnalysisReport {
  generatedAt: string;
  findings: PrivacyFinding[];
  supportedTechniquesCount: number;
  exposedSurfaceSummary: string;
}

export interface ScanSnapshot {
  schemaVersion: '1.0.0';
  id: string;
  label: string;
  source: 'live' | 'imported';
  createdAt: string;
  combinedHash: string | null;
  sections: Record<SectionId, SectionRunState>;
  privacyAnalysis: PrivacyAnalysisReport;
}

export interface ComparisonDiffItem {
  key: string;
  section: string;
  label: string;
  status: 'changed' | 'added' | 'removed' | 'unchanged';
  baselineValue: string | null;
  targetValue: string | null;
  reasonHint: string;
}

export interface SnapshotComparisonResult {
  baselineId: string;
  targetId: string;
  hashChanged: boolean;
  baselineHash: string | null;
  targetHash: string | null;
  diffs: ComparisonDiffItem[];
  summary: {
    changed: number;
    added: number;
    removed: number;
    unchanged: number;
  };
}

export type ExportableMetric = Pick<
  DiagnosticMetric,
  'id' | 'label' | 'value' | 'classification' | 'availability'
>;
