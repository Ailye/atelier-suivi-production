import { Injectable } from '@angular/core';
import { Order } from '../models/order.model';
import { ProductionStage, STAGE_ORDER } from '../models/production-stage.model';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskAssessment {
  readonly level: RiskLevel;
  /** Marge en jours entre l'échéance et la fin de production estimée. Négatif = retard projeté. */
  readonly slackDays: number;
  /** Explication lisible par un humain — montrée dans l'UI. */
  readonly reason: string;
}

/** Durée moyenne par défaut d'une étape, en jours, si l'historique ne permet pas d'estimer. */
const DEFAULT_DAYS_PER_STAGE = 3;
/** Tampon (jours) en deçà duquel une commande passe en risque "moyen". */
const STANDARD_BUFFER_DAYS = 2;
const HIGH_PRIORITY_BUFFER_DAYS = 4;

/**
 * Évalue le risque de retard d'une commande.
 *
 * Approche : heuristique transparente plutôt que boîte noire. On estime le
 * temps restant (étapes restantes × cadence observée) et on le compare à
 * l'échéance. Volontairement explicable — un atelier doit comprendre POURQUOI
 * une commande est signalée. Le point d'entrée `assess()` peut être remplacé
 * par un modèle ML sans toucher au reste de l'application.
 */
@Injectable({ providedIn: 'root' })
export class RiskService {
  assess(order: Order, now: Date = new Date()): RiskAssessment {
    if (order.stage === ProductionStage.Done) {
      return { level: 'low', slackDays: 0, reason: 'Commande terminée.' };
    }

    const remainingStages = this.countRemainingStages(order.stage);
    const cadence = this.estimateDaysPerStage(order);
    const estimatedDaysToFinish = remainingStages * cadence;
    const daysUntilDue = this.daysBetween(now, new Date(order.dueDate));
    const slackDays = Math.round((daysUntilDue - estimatedDaysToFinish) * 10) / 10;

    const buffer =
      order.priority === 'high' ? HIGH_PRIORITY_BUFFER_DAYS : STANDARD_BUFFER_DAYS;

    if (daysUntilDue < 0) {
      return {
        level: 'high',
        slackDays,
        reason: `Échéance dépassée de ${Math.abs(Math.round(daysUntilDue))} j, production non terminée.`,
      };
    }
    if (slackDays < 0) {
      return {
        level: 'high',
        slackDays,
        reason: `Fin estimée après l'échéance (~${Math.abs(slackDays)} j de retard projeté).`,
      };
    }
    if (slackDays < buffer) {
      return {
        level: 'medium',
        slackDays,
        reason: `Marge serrée : ~${slackDays} j d'avance pour ${remainingStages} étape(s) restante(s).`,
      };
    }
    return {
      level: 'low',
      slackDays,
      reason: `Marge confortable (~${slackDays} j).`,
    };
  }

  private countRemainingStages(stage: ProductionStage): number {
    const idx = STAGE_ORDER.indexOf(stage);
    const doneIdx = STAGE_ORDER.indexOf(ProductionStage.Done);
    return doneIdx - idx;
  }

  /** Estime la cadence réelle (jours/étape) à partir de l'historique, sinon défaut. */
  private estimateDaysPerStage(order: Order): number {
    if (order.history.length < 2) {
      return DEFAULT_DAYS_PER_STAGE;
    }
    const first = new Date(order.history[0].at).getTime();
    const last = new Date(order.history[order.history.length - 1].at).getTime();
    const elapsedDays = (last - first) / (1000 * 60 * 60 * 24);
    const transitions = order.history.length - 1;
    const observed = elapsedDays / transitions;
    return observed > 0 ? observed : DEFAULT_DAYS_PER_STAGE;
  }

  private daysBetween(from: Date, to: Date): number {
    return (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
  }
}
