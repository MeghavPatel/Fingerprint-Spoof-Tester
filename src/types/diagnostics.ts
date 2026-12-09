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
  | 'unavailable'
  | 'unsupported'
  | 'error';

export type DataClassification =
  | 'actual'
  | 'estimate'
  | 'unavailable'
  | 'unsupported';

export interface DiagnosticMetric {
  id: string;
  label: string;
  value: string | number | boolean | null;
  classification: DataClassification;
  note?: string;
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
