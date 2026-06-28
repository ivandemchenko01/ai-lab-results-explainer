// Shared domain logic used across the monorepo.
// Curated marker reference = guardrail against LLM hallucinations (see tech-requirements).

export type MarkerStatus = 'low' | 'normal' | 'high';

export interface ReferenceRange {
  /** canonical marker key, e.g. "hemoglobin" */
  key: string;
  label: string;
  unit: string;
  low: number;
  high: number;
}

/** Minimal seed catalog — extend with a curated, source-cited dataset. */
export const REFERENCE_CATALOG: ReferenceRange[] = [
  { key: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', low: 12, high: 17.5 },
  { key: 'glucose_fasting', label: 'Glucose (fasting)', unit: 'mg/dL', low: 70, high: 99 },
];

export function classify(value: number, range: ReferenceRange): MarkerStatus {
  if (value < range.low) return 'low';
  if (value > range.high) return 'high';
  return 'normal';
}

/** Semantic colors from the design spec (green / amber / red, color-blind-safe). */
export const STATUS_COLOR: Record<MarkerStatus, string> = {
  normal: '#1B7F4B',
  low: '#B26A00',
  high: '#C2362E',
};
