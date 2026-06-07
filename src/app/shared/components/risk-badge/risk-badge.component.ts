import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RiskLevel } from '@core/services';

const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Sous contrôle',
  medium: 'À surveiller',
  high: 'À risque',
};

/** Pastille colorée traduisant l'évaluation de risque de retard. */
@Component({
  selector: 'app-risk-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="risk" [attr.data-level]="level()" [title]="reason()">
      <span class="dot" aria-hidden="true"></span>{{ label }}
    </span>
  `,
  styleUrl: './risk-badge.component.scss',
})
export class RiskBadgeComponent {
  readonly level = input.required<RiskLevel>();
  readonly reason = input<string>('');

  protected get label(): string {
    return RISK_LABELS[this.level()];
  }
}
