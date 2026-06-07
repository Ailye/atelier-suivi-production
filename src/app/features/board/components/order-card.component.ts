import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Order } from '@core/models';
import { RiskBadgeComponent } from '@shared/components/risk-badge';
import { RiskLevel } from '@core/services';

/** Carte déplaçable représentant une commande sur le board. */
@Component({
  selector: 'app-order-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RiskBadgeComponent],
  templateUrl: './order-card.component.html',
  styleUrl: './order-card.component.scss',
})
export class OrderCardComponent {
  readonly order = input.required<Order>();
  readonly riskLevel = input.required<RiskLevel>();
  readonly riskReason = input<string>('');
}
