
export type EntityType = 'me' | 'person' | 'startup' | 'idea' | 'leader' | 'relationship';

export enum Layer {
  BUILD = 'BUILD',
  GOVERN = 'GOVERN',
  PURGE = 'PURGE'
}

export interface Metric {
  id: string;
  name: string;
  layer: Layer;
  description: string;
}

export interface Option {
  label: string;
  value: number;
}

export interface Question {
  id: string;
  metricId: string;
  text: string;
  weight: number; 
  options: Option[];
}

export interface AssessmentState {
  entityType: EntityType | null;
  questions: Question[];
  answers: Record<string, number>;
  step: 'entity-selection' | 'generating-questions' | 'assessment' | 'results';
}

export interface Scorecard {
  build: number;
  govern: number;
  purge: number;
  metrics: Record<string, number>;
  total: number;
}
