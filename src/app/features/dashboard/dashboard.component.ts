import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderStore, RiskService, RiskLevel } from '@core/services';
import { Order } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge';
import { RiskBadgeComponent } from '@shared/components/risk-badge';
import { KpiCardComponent } from './components';

interface RankedOrder {
  readonly order: Order;
  readonly level: RiskLevel;
  readonly reason: string;
}

const RISK_WEIGHT: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };

/** Vue d'ensemble : indicateurs clés + commandes nécessitant attention. */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, KpiCardComponent, StatusBadgeComponent, RiskBadgeComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly store = inject(OrderStore);
  private readonly risk = inject(RiskService);

  protected readonly counts = this.store.counts;

  /** Commandes triées par criticité ; les "sous contrôle" sont écartées. */
  protected readonly attention = computed<RankedOrder[]>(() =>
    this.store
      .orders()
      .map((order) => {
        const assessment = this.risk.assess(order);
        return { order, level: assessment.level, reason: assessment.reason };
      })
      .filter((r) => r.level !== 'low')
      .sort((a, b) => RISK_WEIGHT[a.level] - RISK_WEIGHT[b.level])
  );
}
