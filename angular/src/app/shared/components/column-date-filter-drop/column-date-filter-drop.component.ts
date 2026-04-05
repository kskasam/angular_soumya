import { ChangeDetectionStrategy, Component, HostListener, Input, signal } from '@angular/core';
import { FormControl } from '@angular/forms';

/** Matches drag payload from included / excluded chips in column-transfer */
interface DragPayload {
  name: string;
  from: 'included' | 'excluded';
}

@Component({
  selector: 'app-column-date-filter-drop',
  standalone: true,
  templateUrl: './column-date-filter-drop.component.html',
  styleUrl: './column-date-filter-drop.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ColumnDateFilterDropComponent {
  @Input({ required: true }) includedColumnsCtrl!: FormControl<string[]>;
  @Input({ required: true }) dateFilterColumnsCtrl!: FormControl<string[]>;
  @Input() heading = 'Date filter columns';
  /** Shown as native tooltip on the drop strip (full help without taking layout space). */
  @Input() hint =
    'Drag from Included above. Start/end dates in Validation options apply to these columns for this table. Columns stay in Included.';
  @Input() dropPlaceholder = 'Drop column here';
  @Input() ariaLabel = 'Date filter column drop zone';

  protected readonly labelId = `df-label-${Math.random().toString(36).slice(2, 9)}`;

  protected readonly dragOver = signal(false);

  @HostListener('window:dragend')
  protected clearDropHighlight(): void {
    this.dragOver.set(false);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
    this.dragOver.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const related = event.relatedTarget as Node | null;
    if (related && (event.currentTarget as HTMLElement).contains(related)) {
      return;
    }
    this.dragOver.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const payload = this.readPayload(event);
    if (!payload || payload.from !== 'included') {
      return;
    }
    this.addIfEligible(payload.name);
  }

  protected remove(name: string): void {
    const cur = this.dateFilterColumnsCtrl.value ?? [];
    this.dateFilterColumnsCtrl.setValue(cur.filter((n) => n !== name));
  }

  private addIfEligible(name: string): void {
    const inc = this.includedColumnsCtrl.value ?? [];
    const cur = this.dateFilterColumnsCtrl.value ?? [];
    if (!inc.includes(name) || cur.includes(name)) {
      return;
    }
    this.dateFilterColumnsCtrl.setValue([...cur, name]);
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
}
