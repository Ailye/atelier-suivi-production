import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderStore, RiskService, RiskLevel } from '@core/services';
import { Order, ProductionStage, STAGE_LABELS, STAGE_ORDER } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge';
import { RiskBadgeComponent } from '@shared/components/risk-badge';

interface ListRow {
  readonly order: Order;
  readonly riskLevel: RiskLevel;
  readonly riskReason: string;
}

interface StageFilterOption {
  readonly value: ProductionStage | 'all';
  readonly label: string;
}

/** Liste des commandes avec recherche texte et filtre par étape. */
@Component({
  selector: 'app-order-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, StatusBadgeComponent, RiskBadgeComponent],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss',
})
export class OrderListComponent {
  private readonly store = inject(OrderStore);
  private readonly risk = inject(RiskService);

  protected readonly filters = this.store.filters;

  protected readonly stageOptions: readonly StageFilterOption[] = [
    { value: 'all', label: 'Toutes' },
    ...STAGE_ORDER.map((s) => ({ value: s, label: STAGE_LABELS[s] })),
  ];

  protected readonly rows = computed<ListRow[]>(() =>
    this.store.filteredOrders().map((order) => {
      const assessment = this.risk.assess(order);
      return { order, riskLevel: assessment.level, riskReason: assessment.reason };
    })
  );

  protected onSearch(value: string): void {
    this.store.setSearch(value);
  }

  protected onStage(value: ProductionStage | 'all'): void {
    this.store.setStageFilter(value);
  }
}
