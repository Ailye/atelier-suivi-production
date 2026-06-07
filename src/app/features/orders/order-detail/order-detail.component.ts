import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, OrderStore, RiskService, SEED_USERS } from '@core/services';
import {
  ProductionStage,
  STAGE_LABELS,
  STAGE_ORDER,
} from '@core/models';

/** Fiche détaillée d'une commande : informations, risque, historique, action. */
@Component({
  selector: 'app-order-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss',
})
export class OrderDetailComponent {
  private readonly store = inject(OrderStore);
  private readonly risk = inject(RiskService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Suppression réservée à l'administrateur (cf. AuthService.canDeleteOrders). */
  protected readonly canDelete = computed(() => this.auth.canDeleteOrders());

  /** Demande de confirmation en cours avant suppression définitive. */
  protected readonly confirmingDelete = signal(false);

  /** Lié automatiquement au paramètre de route `:id` (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly stageLabels = STAGE_LABELS;

  protected readonly order = computed(() =>
    this.store.orders().find((o) => o.id === this.id())
  );

  protected readonly assessment = computed(() => {
    const order = this.order();
    return order ? this.risk.assess(order) : null;
  });

  /** Étape suivante dans la chaîne, ou null si déjà terminée. */
  protected readonly nextStage = computed<ProductionStage | null>(() => {
    const order = this.order();
    if (!order) {
      return null;
    }
    const idx = STAGE_ORDER.indexOf(order.stage);
    return idx < STAGE_ORDER.length - 1 ? STAGE_ORDER[idx + 1] : null;
  });

  protected userName(userId: string): string {
    return SEED_USERS.find((u) => u.id === userId)?.name ?? 'Inconnu';
  }

  protected advance(): void {
    const order = this.order();
    const next = this.nextStage();
    const userId = this.auth.currentUser()?.id ?? 'unknown';
    if (order && next) {
      this.store.moveToStage(order.id, next, userId);
    }
  }

  protected askDelete(): void {
    this.confirmingDelete.set(true);
  }

  protected cancelDelete(): void {
    this.confirmingDelete.set(false);
  }

  protected confirmDelete(): void {
    const order = this.order();
    if (order && this.auth.canDeleteOrders()) {
      this.store.deleteOrder(order.id);
      void this.router.navigate(['/orders']);
    }
  }
}
