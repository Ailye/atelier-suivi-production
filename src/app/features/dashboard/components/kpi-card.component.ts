import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Carte d'indicateur du tableau de bord (présentationnelle). */
@Component({
  selector: 'app-kpi-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kpi" [attr.data-tone]="tone()">
      <span class="kpi__label">{{ label() }}</span>
      <span class="kpi__value numeric">{{ value() }}</span>
    </div>
  `,
  styleUrl: './kpi-card.component.scss',
})
export class KpiCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly tone = input<'neutral' | 'accent' | 'danger'>('neutral');
}
