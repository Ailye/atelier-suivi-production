import { computed, Injectable, signal } from '@angular/core';
import { Order, OrderHistoryEntry } from '../models/order.model';
import { ProductionStage } from '../models/production-stage.model';
import { buildSeedOrders } from './seed-data';

export interface OrderFilters {
  readonly search: string;
  readonly stage: ProductionStage | 'all';
}

const EMPTY_FILTERS: OrderFilters = { search: '', stage: 'all' };

/**
 * Source de vérité des commandes, en mémoire et réactive (signals).
 * Toute la logique métier (déplacement d'étape, filtrage, agrégats) vit ici ;
 * les composants restent présentationnels. Pour brancher un backend réel,
 * remplacer la lecture/écriture du signal par des appels service sans changer
 * la surface publique consommée par les composants.
 */
@Injectable({ providedIn: 'root' })
export class OrderStore {
  private readonly _orders = signal<Order[]>(buildSeedOrders());
  private readonly _filters = signal<OrderFilters>(EMPTY_FILTERS);

  readonly orders = this._orders.asReadonly();
  readonly filters = this._filters.asReadonly();

  /** Commandes après application des filtres courants. */
  readonly filteredOrders = computed<Order[]>(() => {
    const { search, stage } = this._filters();
    const term = search.trim().toLowerCase();
    return this._orders().filter((o) => {
      const matchStage = stage === 'all' || o.stage === stage;
      const matchTerm =
        term === '' ||
        o.reference.toLowerCase().includes(term) ||
        o.customer.toLowerCase().includes(term) ||
        o.product.toLowerCase().includes(term);
      return matchStage && matchTerm;
    });
  });

  /** Agrégats pour le tableau de bord. */
  readonly counts = computed(() => {
    const orders = this._orders();
    const done = orders.filter((o) => o.stage === ProductionStage.Done).length;
    const active = orders.filter((o) => o.stage !== ProductionStage.Done);
    const overdue = active.filter((o) => new Date(o.dueDate).getTime() < Date.now()).length;
    return {
      total: orders.length,
      active: active.length,
      done,
      overdue,
    };
  });

  getById(id: string): Order | undefined {
    return this._orders().find((o) => o.id === id);
  }

  setSearch(search: string): void {
    this._filters.update((f) => ({ ...f, search }));
  }

  setStageFilter(stage: ProductionStage | 'all'): void {
    this._filters.update((f) => ({ ...f, stage }));
  }

  resetFilters(): void {
    this._filters.set(EMPTY_FILTERS);
  }

  /**
   * Déplace une commande vers une nouvelle étape et journalise le changement.
   * No-op si l'étape est inchangée (évite les doublons d'historique).
   */
  moveToStage(orderId: string, stage: ProductionStage, byUserId: string): void {
    this._orders.update((orders) =>
      orders.map((o) => {
        if (o.id !== orderId || o.stage === stage) {
          return o;
        }
        const entry: OrderHistoryEntry = {
          stage,
          at: new Date().toISOString(),
          byUserId,
        };
        return { ...o, stage, history: [...o.history, entry] };
      })
    );
  }

  /** Supprime définitivement une commande (action réservée à l'admin côté UI). */
  deleteOrder(orderId: string): void {
    this._orders.update((orders) => orders.filter((o) => o.id !== orderId));
  }
}
