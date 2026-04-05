import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  Input,
  OnDestroy,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import type { SelectOption } from '../../../core/models/migration-validation.model';

@Component({
  selector: 'app-dropdown-select',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './dropdown-select.component.html',
  styleUrl: './dropdown-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownSelectComponent),
      multi: true,
    },
  ],
})
export class DropdownSelectComponent implements ControlValueAccessor, OnDestroy {
  @Input({ required: true }) label = '';
  @Input({ required: true }) options: readonly SelectOption[] = [];
  @Input() placeholder = 'Select…';
  @Input() controlId = '';

  protected internalId = `ddl-${Math.random().toString(36).slice(2, 10)}`;

  value = '';
  disabled = false;

  private onChange: (v: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor(private readonly cdr: ChangeDetectorRef) {}

  get id(): string {
    return this.controlId || this.internalId;
  }

  ngOnDestroy(): void {
    this.onChange = () => undefined;
    this.onTouched = () => undefined;
  }

  writeValue(obj: string | null): void {
    this.value = obj ?? '';
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  protected onSelect(value: string): void {
    if (this.disabled) return;
    this.value = value;
    this.onChange(value);
    this.onTouched();
  }
}
