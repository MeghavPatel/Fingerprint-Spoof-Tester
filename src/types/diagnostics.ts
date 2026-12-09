export type SectionId =
  | 'overview'
  | 'cpu-hardware'
  | 'gpu'
  | 'webgl'
  | 'webgpu'
  | 'canvas'
  | 'audiocontext'
  | 'browser-info'
  | 'privacy-analysis'
  | 'comparison'
  | 'export';

export type DiagnosticStatus =
  | 'idle'
  | 'running'
  | 'completed'
  | 'detected'
  | 'blocked'
  | 'unavailable'
  | 'unsupported'
  | 'error';

export type DataClassification =
  | 'actual'
  | 'estimate'
  | 'unavailable'
  | 'unsupported';

export type ApiAvailability = 'detected' | 'unavailable' | 'unsupported' | 'blocked';

export interface DiagnosticMetric {
  id: string;
  label: string;
  value: string | number | boolean | null;
  classification: DataClassification;
  availability?: ApiAvailability;
  note?: string;
  explanation?: string;
  compatibility?: string;
  permission?: string;
  rawDetails?: Record<string, unknown>;
}

export interface DiagnosticSectionMeta {
  id: SectionId;
  title: string;
  shortTitle: string;
  description: string;
  category: 'core' | 'hardware' | 'graphics' | 'media' | 'analysis';
  stage: number;
}

export interface SectionRunState {
  status: DiagnosticStatus;
  lastRunAt: string | null;
  errorMessage?: string;
  metrics: DiagnosticMetric[];
}
