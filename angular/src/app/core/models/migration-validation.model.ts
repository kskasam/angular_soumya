/** Single selectable column in SOURCE/TARGET panels */
export interface Column {
  name: string;
  selected: boolean;
}

/** Row in the column-level differences table */
export interface ValidationResult {
  columnName: string;
  sourceType: string;
  targetType: string;
  status: 'MATCH' | 'MISMATCH';
  /** Optional UI / API hint (e.g. type mismatch explanation) */
  mismatchDetail?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

/** Serialized panel state for REST payloads */
export interface MigrationConnectionPanelPayload {
  server: string;
  database: string;
  table: string;
  /** Columns in scope for validation */
  includedColumnNames: string[];
  /** Columns explicitly excluded (e.g. dragged into the excluded zone) */
  excludedColumnNames: string[];
  /**
   * Column(s) on this side used with the global `options.startDate` / `options.endDate` window.
   * May differ between source (e.g. OrderDate) and target (e.g. order_date).
   */
  dateFilterColumnNames: string[];
}

export type ValidationRunMode = 'FULL' | 'SAMPLING';

/** Options block sent with a validation run */
export interface MigrationValidationOptionsPayload {
  mode: ValidationRunMode;
  samplingPercentage?: number;
  startDate: string;
  endDate: string;
}

/** Full request body for POST /validation/run (or equivalent) */
export interface MigrationValidationRunPayload {
  source: MigrationConnectionPanelPayload;
  target: MigrationConnectionPanelPayload;
  options: MigrationValidationOptionsPayload;
}

export interface MigrationValidationSummary {
  matchedRecords: number;
  totalSourceRecords: number;
  mismatchColumnCount: number;
}

/** Response from validation run API */
export interface MigrationValidationRunResponse {
  summary: MigrationValidationSummary;
  columnResults: ValidationResult[];
  /** Server-completed percentage (0–100); optional for progress UX */
  validationProgress?: number;
}
