import { ProductionStage } from './production-stage.model';

/** Une entrée d'historique : trace chaque changement d'étape d'une commande. */
export interface OrderHistoryEntry {
  readonly stage: ProductionStage;
  readonly at: string;        // ISO date
  readonly byUserId: string;
}

/** Niveau de priorité commercial d'une commande. */
export type OrderPriority = 'standard' | 'high';

/** Entité métier centrale : une commande à produire. */
export interface Order {
  readonly id: string;
  readonly reference: string;     // ex. "CMD-2026-0142"
  readonly customer: string;
  readonly product: string;
  readonly quantity: number;
  readonly priority: OrderPriority;
  readonly stage: ProductionStage;
  readonly createdAt: string;     // ISO date
  readonly dueDate: string;       // ISO date — échéance promise au client
  readonly history: readonly OrderHistoryEntry[];
}
