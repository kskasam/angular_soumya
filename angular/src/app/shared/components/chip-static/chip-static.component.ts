import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-chip-static',
  standalone: true,
  templateUrl: './chip-static.component.html',
  styleUrl: './chip-static.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipStaticComponent {
  @Input() heading = '';
  @Input() labels: readonly string[] = [];
  @Input() ariaLabel = 'Read-only chip list';
}
