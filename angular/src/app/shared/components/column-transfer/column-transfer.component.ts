import { ChangeDetectionStrategy, Component, HostListener, Input, signal } from '@angular/core';
import { FormControl } from '@angular/forms';

type ColumnZone = 'included' | 'excluded';

interface DragPayload {
  name: string;
  from: ColumnZone;
}

@Component({
  selector: 'app-column-transfer',
  standalone: true,
  imports: [],
  templateUrl: './column-transfer.component.html',
  styleUrl: './column-transfer.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ColumnTransferComponent {
  @Input({ required: true }) includedColumnsCtrl!: FormControl<string[]>;
  @Input({ required: true }) excludedColumnsCtrl!: FormControl<string[]>;
  @Input() includedHeading = 'Included columns';
  @Input() excludedHeading = 'Excluded columns';
  @Input() includedAriaLabel = 'Included columns';
  @Input() excludedDropHint = 'Drop from Included to exclude';

  protected readonly dragOverIncluded = signal(false);
  protected readonly dragOverExcluded = signal(false);

  @HostListener('window:dragend')
  protected clearDropHighlights(): void {
    this.dragOverIncluded.set(false);
    this.dragOverExcluded.set(false);
  }

  protected onDragStart(event: DragEvent, name: string, from: ColumnZone): void {
    const payload: DragPayload = { name, from };
    event.dataTransfer?.setData('text/plain', JSON.stringify(payload));
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  protected onDragOverZone(event: DragEvent, zone: ColumnZone): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (zone === 'included') {
      this.dragOverIncluded.set(true);
    } else {
      this.dragOverExcluded.set(true);
    }
  }

  protected onDragLeaveZone(event: DragEvent, zone: ColumnZone): void {
    const related = event.relatedTarget as Node | null;
    if (related && (event.currentTarget as HTMLElement).contains(related)) {
      return;
    }
    if (zone === 'included') {
      this.dragOverIncluded.set(false);
    } else {
      this.dragOverExcluded.set(false);
    }
  }

  protected onDropExcluded(event: DragEvent): void {
    event.preventDefault();
    this.dragOverExcluded.set(false);
    const payload = this.readPayload(event);
    if (!payload || payload.from !== 'included') {
      return;
    }
    this.moveToExcluded(payload.name);
  }

  protected onDropIncluded(event: DragEvent): void {
    event.preventDefault();
    this.dragOverIncluded.set(false);
    const payload = this.readPayload(event);
    if (!payload || payload.from !== 'excluded') {
      return;
    }
    this.moveToIncluded(payload.name);
  }

  private readPayload(event: DragEvent): DragPayload | null {
    const raw = event.dataTransfer?.getData('text/plain');
    if (!raw) {
      return null;
    }
    try {
      const o = JSON.parse(raw) as DragPayload;
      if (o?.name && (o.from === 'included' || o.from === 'excluded')) {
        return o;
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  private moveToExcluded(name: string): void {
    const inc = this.includedColumnsCtrl.value ?? [];
    const exc = this.excludedColumnsCtrl.value ?? [];
    if (!inc.includes(name) || exc.includes(name)) {
      return;
    }
    this.includedColumnsCtrl.setValue(inc.filter((n) => n !== name));
    this.excludedColumnsCtrl.setValue([...exc, name]);
    if (this.includedColumnsCtrl.value.length === 0) {
      this.includedColumnsCtrl.markAsTouched();
    }
  }

  private moveToIncluded(name: string): void {
    const inc = this.includedColumnsCtrl.value ?? [];
    const exc = this.excludedColumnsCtrl.value ?? [];
    if (!exc.includes(name) || inc.includes(name)) {
      return;
    }
    this.excludedColumnsCtrl.setValue(exc.filter((n) => n !== name));
    this.includedColumnsCtrl.setValue([...inc, name]);
  }
}
