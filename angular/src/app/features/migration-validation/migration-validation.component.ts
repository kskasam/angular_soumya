import { Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { finalize, interval, startWith, Subscription } from 'rxjs';
import type { MigrationValidationRunResponse } from '../../core/models/migration-validation.model';
import { ColumnDateFilterDropComponent } from '../../shared/components/column-date-filter-drop/column-date-filter-drop.component';
import { ColumnTransferComponent } from '../../shared/components/column-transfer/column-transfer.component';
import { DropdownSelectComponent } from '../../shared/components/dropdown-select/dropdown-select.component';
import { ResultCardComponent } from '../../shared/components/result-card/result-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import {
  INITIAL_SOURCE_DATE_FILTER_COLUMN_NAMES,
  INITIAL_SOURCE_EXCLUDED_COLUMN_NAMES,
  INITIAL_SOURCE_INCLUDED_COLUMN_NAMES,
  INITIAL_TARGET_DATE_FILTER_COLUMN_NAMES,
  INITIAL_TARGET_EXCLUDED_COLUMN_NAMES,
  INITIAL_TARGET_INCLUDED_COLUMN_NAMES,
  MOCK_HIVE_DATABASES,
  MOCK_HIVE_SERVERS,
  MOCK_HIVE_TABLES,
  MOCK_SQL_DATABASES,
  MOCK_SQL_SERVERS,
  MOCK_SQL_TABLES,
} from './migration-validation.mock';
import { MigrationValidationService } from './migration-validation.service';

const atLeastOneIncludedColumn: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const v = control.value;
  if (!Array.isArray(v) || v.length === 0) {
    return { atLeastOneIncludedColumn: true };
  }
  return null;
};

@Component({
  selector: 'app-migration-validation',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DropdownSelectComponent,
    ColumnTransferComponent,
    ColumnDateFilterDropComponent,
    ResultCardComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './migration-validation.component.html',
  styleUrl: './migration-validation.component.scss',
})
export class MigrationValidationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly validationService = inject(MigrationValidationService);

  protected readonly sqlServers = MOCK_SQL_SERVERS;
  protected readonly sqlDatabases = MOCK_SQL_DATABASES;
  protected readonly sqlTables = MOCK_SQL_TABLES;

  protected readonly hiveServers = MOCK_HIVE_SERVERS;
  protected readonly hiveDatabases = MOCK_HIVE_DATABASES;
  protected readonly hiveTables = MOCK_HIVE_TABLES;

  protected readonly loading = signal(false);
  protected readonly progress = signal(0);
  protected readonly hasRun = signal(false);
  protected readonly response = signal<MigrationValidationRunResponse | null>(null);
  protected readonly columnCountMismatchDialog = signal(false);

  readonly form = this.fb.group({
    source: this.fb.group({
      server: ['sql-prod-01', Validators.required],
      database: ['SalesDB', Validators.required],
      table: ['dbo.Orders', Validators.required],
      includedColumnNames: this.fb.nonNullable.control<string[]>([...INITIAL_SOURCE_INCLUDED_COLUMN_NAMES], {
        validators: [atLeastOneIncludedColumn],
      }),
      excludedColumnNames: this.fb.nonNullable.control<string[]>([...INITIAL_SOURCE_EXCLUDED_COLUMN_NAMES]),
      dateFilterColumnNames: this.fb.nonNullable.control<string[]>([
        ...INITIAL_SOURCE_DATE_FILTER_COLUMN_NAMES,
      ]),
    }),
    target: this.fb.group({
      server: ['hive-prod', Validators.required],
      database: ['curated_sales', Validators.required],
      table: ['orders_fact', Validators.required],
      includedColumnNames: this.fb.nonNullable.control<string[]>([...INITIAL_TARGET_INCLUDED_COLUMN_NAMES], {
        validators: [atLeastOneIncludedColumn],
      }),
      excludedColumnNames: this.fb.nonNullable.control<string[]>([...INITIAL_TARGET_EXCLUDED_COLUMN_NAMES]),
      dateFilterColumnNames: this.fb.nonNullable.control<string[]>([
        ...INITIAL_TARGET_DATE_FILTER_COLUMN_NAMES,
      ]),
    }),
    options: this.fb.group({
      mode: this.fb.nonNullable.control<'FULL' | 'SAMPLING'>('SAMPLING'),
      samplingPercent: this.fb.nonNullable.control(10, {
        validators: [Validators.required, Validators.min(1), Validators.max(100)],
      }),
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    }),
  });

  constructor() {
    const modeCtrl = this.form.controls.options.controls.mode;
    const samplingCtrl = this.form.controls.options.controls.samplingPercent;

    modeCtrl.valueChanges
      .pipe(startWith(modeCtrl.value), takeUntilDestroyed())
      .subscribe((mode) => {
        if (mode === 'SAMPLING') {
          samplingCtrl.enable({ emitEvent: false });
          samplingCtrl.setValidators([Validators.required, Validators.min(1), Validators.max(100)]);
        } else {
          samplingCtrl.disable({ emitEvent: false });
          samplingCtrl.clearValidators();
        }
        samplingCtrl.updateValueAndValidity({ emitEvent: false });
      });

    const src = this.form.controls.source.controls;
    const tgt = this.form.controls.target.controls;
    this.pruneDateFilterWhenIncludedShrinks(src.includedColumnNames, src.dateFilterColumnNames);
    this.pruneDateFilterWhenIncludedShrinks(tgt.includedColumnNames, tgt.dateFilterColumnNames);
  }

  private pruneDateFilterWhenIncludedShrinks(
    included: FormControl<string[]>,
    dateFilter: FormControl<string[]>,
  ): void {
    included.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const allowed = new Set(included.value ?? []);
      const cur = dateFilter.value ?? [];
      const next = cur.filter((n) => allowed.has(n));
      if (next.length !== cur.length) {
        dateFilter.setValue(next);
      }
    });
  }

  ngOnInit(): void {
    const { start, end } = this.defaultDateRange();
    this.form.controls.options.patchValue({ startDate: start, endDate: end });
  }

  protected sourceIncludedCount(): number {
    return this.form.controls.source.controls.includedColumnNames.value?.length ?? 0;
  }

  protected targetIncludedCount(): number {
    return this.form.controls.target.controls.includedColumnNames.value?.length ?? 0;
  }

  protected includedColumnCountsDiffer(): boolean {
    return this.sourceIncludedCount() !== this.targetIncludedCount();
  }

  protected includedColumnCountDifference(): number {
    return Math.abs(this.sourceIncludedCount() - this.targetIncludedCount());
  }

  protected dismissColumnCountMismatchDialog(): void {
    this.columnCountMismatchDialog.set(false);
  }

  protected runValidation(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.includedColumnCountsDiffer()) {
      this.columnCountMismatchDialog.set(true);
      return;
    }

    this.loading.set(true);
    this.progress.set(0);

    const payload = this.validationService.buildRunPayload(this.form);

    const progressSub: Subscription = interval(90).subscribe(() => {
      this.progress.update((p) => (p >= 92 ? 92 : p + 4));
    });

    this.validationService
      .runValidation(payload)
      .pipe(
        finalize(() => {
          progressSub.unsubscribe();
          this.loading.set(false);
          this.progress.set(100);
        }),
      )
      .subscribe({
        next: (res) => {
          this.response.set(res);
          this.hasRun.set(true);
        },
        error: (err: unknown) => {
          console.error(err);
          this.progress.set(0);
        },
      });
  }

  protected downloadReport(): void {
    const res = this.response();
    if (!res) return;

    const body = {
      generatedAt: new Date().toISOString(),
      request: this.validationService.buildRunPayload(this.form),
      response: res,
    };

    const blob = new Blob([JSON.stringify(body, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `migration-validation-report-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  protected matchedRecordsSummary(res: MigrationValidationRunResponse): string {
    const { matchedRecords, totalSourceRecords } = res.summary;
    const pct =
      totalSourceRecords === 0 ? '0.00' : ((matchedRecords / totalSourceRecords) * 100).toFixed(2);
    return `${matchedRecords.toLocaleString()} / ${totalSourceRecords.toLocaleString()} (${pct}%)`;
  }

  private defaultDateRange(): { start: string; end: string } {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      start: start.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    };
  }
}
