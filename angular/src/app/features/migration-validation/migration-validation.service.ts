import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Observable, delay, of } from 'rxjs';
import type {
  MigrationValidationRunPayload,
  MigrationValidationRunResponse,
} from '../../core/models/migration-validation.model';
import { MOCK_COLUMN_RESULTS } from './migration-validation.mock';

const MOCK_RUN_RESPONSE: MigrationValidationRunResponse = {
  summary: {
    matchedRecords: 4_998_500,
    totalSourceRecords: 5_000_000,
    mismatchColumnCount: 2,
  },
  columnResults: MOCK_COLUMN_RESULTS,
  validationProgress: 100,
};

@Injectable({ providedIn: 'root' })
export class MigrationValidationService {
  /** Replace with environment-specific URL when backend is available */
  // private readonly http = inject(HttpClient);
  // private readonly validateUrl = '/api/migration/validation/run';

  /**
   * Maps the reactive form to the REST contract. Call this before POSTing so the
   * payload shape stays consistent when the UI changes.
   */
  buildRunPayload(form: FormGroup): MigrationValidationRunPayload {
    const v = form.getRawValue() as MigrationValidationFormValue;
    return {
      source: {
        server: v.source.server,
        database: v.source.database,
        table: v.source.table,
        includedColumnNames: [...v.source.includedColumnNames],
        excludedColumnNames: [...v.source.excludedColumnNames],
        dateFilterColumnNames: [...v.source.dateFilterColumnNames],
      },
      target: {
        server: v.target.server,
        database: v.target.database,
        table: v.target.table,
        includedColumnNames: [...v.target.includedColumnNames],
        excludedColumnNames: [...v.target.excludedColumnNames],
        dateFilterColumnNames: [...v.target.dateFilterColumnNames],
      },
      options: {
        mode: v.options.mode,
        samplingPercentage: v.options.mode === 'SAMPLING' ? Number(v.options.samplingPercent) : undefined,
        startDate: v.options.startDate,
        endDate: v.options.endDate,
      },
    };
  }

  runValidation(payload: MigrationValidationRunPayload): Observable<MigrationValidationRunResponse> {
    console.debug('[MigrationValidationService] runValidation payload', payload);
    return of(MOCK_RUN_RESPONSE).pipe(delay(1_600));
    // return this.http.post<MigrationValidationRunResponse>(this.validateUrl, payload);
  }
}

interface MigrationValidationFormValue {
  source: {
    server: string;
    database: string;
    table: string;
    includedColumnNames: string[];
    excludedColumnNames: string[];
    dateFilterColumnNames: string[];
  };
  target: {
    server: string;
    database: string;
    table: string;
    includedColumnNames: string[];
    excludedColumnNames: string[];
    dateFilterColumnNames: string[];
  };
  options: {
    mode: 'FULL' | 'SAMPLING';
    samplingPercent: number | null;
    startDate: string;
    endDate: string;
  };
}
