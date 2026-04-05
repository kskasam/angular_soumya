import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  Input,
  OnDestroy,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import type { Column } from '../../../core/models/migration-validation.model';

@Component({
  selector: 'app-chip-selector',
  standalone: true,
  templateUrl: './chip-selector.component.html',
  styleUrl: './chip-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ChipSelectorComponent),
      multi: true,
    },
  ],
})
export class ChipSelectorComponent implements ControlValueAccessor, OnDestroy {
  @Input() heading = 'Included columns';
  @Input() ariaLabel = 'Column selection';

  columns: Column[] = [];
  disabled = false;

  private onChange: (v: Column[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor(private readonly cdr: ChangeDetectorRef) {}

  ngOnDestroy(): void {
    this.onChange = () => undefined;
    this.onTouched = () => undefined;
  }

  writeValue(obj: Column[] | null): void {
    this.columns = obj ? obj.map((c) => ({ ...c })) : [];
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (v: Column[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  protected toggle(col: Column): void {
    if (this.disabled) return;
    col.selected = !col.selected;
    this.onChange(this.columns.map((c) => ({ ...c })));
    this.onTouched();
    this.cdr.markForCheck();
  }
}
