import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type ResultCardVariant = 'success' | 'danger';

@Component({
  selector: 'app-result-card',
  standalone: true,
  templateUrl: './result-card.component.html',
  styleUrl: './result-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultCardComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) primaryText = '';
  @Input() secondaryText = '';
  @Input() variant: ResultCardVariant = 'success';
}
