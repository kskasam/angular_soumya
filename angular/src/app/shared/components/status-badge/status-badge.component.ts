import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status: 'MATCH' | 'MISMATCH' = 'MATCH';
  @Input() tooltip = '';

  protected label(): string {
    return this.status === 'MATCH' ? 'Match' : 'Mismatch (Type)';
  }

  protected icon(): 'check' | 'cross' {
    return this.status === 'MATCH' ? 'check' : 'cross';
  }
}
