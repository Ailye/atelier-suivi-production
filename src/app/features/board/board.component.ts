import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import { OrderStore, RiskService, AuthService, RiskLevel } from '@core/services';
import { Order, ProductionStage, STAGE_LABELS, STAGE_ORDER } from '@core/models';
import { OrderCardComponent } from './components';

interface BoardCard {
  readonly order: Order;
  readonly riskLevel: RiskLevel;
  readonly riskReason: string;
}

interface BoardColumn {
  readonly stage: ProductionStage;
  readonly label: string;
  readonly cards: BoardCard[];
}

/** Board kanban : une colonne par étape, cartes déplaçables entre étapes. */
@Component({
  selector: 'app-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, OrderCardComponent],
  templateUrl: './board.component.html',
  styleUrl: './board.component.scss',
})
export class BoardComponent {
  private readonly store = inject(OrderStore);
  private readonly risk = inject(RiskService);
  private readonly auth = inject(AuthService);

  /** Colonnes dérivées des commandes courantes (réactif via signals). */
  protected readonly columns = computed<BoardColumn[]>(() => {
    const orders = this.store.orders();
    return STAGE_ORDER.map((stage) => ({
      stage,
      label: STAGE_LABELS[stage],
      cards: orders
        .filter((o) => o.stage === stage)
        .map((order) => {
          const assessment = this.risk.assess(order);
          return { order, riskLevel: assessment.level, riskReason: assessment.reason };
        }),
    }));
  });

  /** Identifiants des listes pour connecter les colonnes entre elles. */
  protected dropListId(stage: ProductionStage): string {
    return `col-${stage}`;
  }

  protected onDrop(event: CdkDragDrop<BoardCard[]>, targetStage: ProductionStage): void {
    if (event.previousContainer === event.container) {
      return; // réordonnancement dans la même colonne : sans effet métier ici
    }
    const card = event.item.data as BoardCard;
    const userId = this.auth.currentUser()?.id ?? 'unknown';
    this.store.moveToStage(card.order.id, targetStage, userId);
  }
}
