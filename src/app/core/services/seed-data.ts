import { Order } from '../models/order.model';
import { ProductionStage } from '../models/production-stage.model';
import { User } from '../models/user.model';

/**
 * Jeu de données de démonstration. Les échéances sont calculées par rapport à
 * "maintenant" pour que le tableau de bord et les alertes de risque soient
 * vivants quelle que soit la date d'ouverture de la démo.
 */
function daysFromNow(days: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export const SEED_USERS: readonly User[] = [
  { id: 'u-admin', name: 'Camille Roy', role: 'admin' },
  { id: 'u-op', name: 'Sofiane Berger', role: 'operator' },
];

export function buildSeedOrders(): Order[] {
  return [
    {
      id: 'o-1',
      reference: 'CMD-2026-0142',
      customer: 'Menuiserie Devaux',
      product: 'Plan de travail chêne massif',
      quantity: 12,
      priority: 'high',
      stage: ProductionStage.Assembly,
      createdAt: daysFromNow(-9),
      dueDate: daysFromNow(2),
      history: [
        { stage: ProductionStage.Todo, at: daysFromNow(-9), byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: daysFromNow(-6), byUserId: 'u-op' },
        { stage: ProductionStage.Assembly, at: daysFromNow(-2), byUserId: 'u-op' },
      ],
    },
    {
      id: 'o-2',
      reference: 'CMD-2026-0143',
      customer: 'Atelier Lumen',
      product: 'Luminaires laiton (série)',
      quantity: 40,
      priority: 'standard',
      stage: ProductionStage.Cutting,
      createdAt: daysFromNow(-5),
      dueDate: daysFromNow(1),
      history: [
        { stage: ProductionStage.Todo, at: daysFromNow(-5), byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: daysFromNow(-1), byUserId: 'u-op' },
      ],
    },
    {
      id: 'o-3',
      reference: 'CMD-2026-0144',
      customer: 'Constructions Pareto',
      product: 'Garde-corps acier thermolaqué',
      quantity: 8,
      priority: 'high',
      stage: ProductionStage.Todo,
      createdAt: daysFromNow(-2),
      dueDate: daysFromNow(3),
      history: [{ stage: ProductionStage.Todo, at: daysFromNow(-2), byUserId: 'u-admin' }],
    },
    {
      id: 'o-4',
      reference: 'CMD-2026-0145',
      customer: 'Menuiserie Devaux',
      product: 'Portes intérieures sur mesure',
      quantity: 6,
      priority: 'standard',
      stage: ProductionStage.QualityControl,
      createdAt: daysFromNow(-14),
      dueDate: daysFromNow(5),
      history: [
        { stage: ProductionStage.Todo, at: daysFromNow(-14), byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: daysFromNow(-10), byUserId: 'u-op' },
        { stage: ProductionStage.Assembly, at: daysFromNow(-5), byUserId: 'u-op' },
        { stage: ProductionStage.QualityControl, at: daysFromNow(-1), byUserId: 'u-op' },
      ],
    },
    {
      id: 'o-5',
      reference: 'CMD-2026-0146',
      customer: 'Hôtel Belrive',
      product: 'Mobilier de réception (lot)',
      quantity: 1,
      priority: 'standard',
      stage: ProductionStage.Done,
      createdAt: daysFromNow(-20),
      dueDate: daysFromNow(-3),
      history: [
        { stage: ProductionStage.Todo, at: daysFromNow(-20), byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: daysFromNow(-16), byUserId: 'u-op' },
        { stage: ProductionStage.Assembly, at: daysFromNow(-10), byUserId: 'u-op' },
        { stage: ProductionStage.QualityControl, at: daysFromNow(-6), byUserId: 'u-op' },
        { stage: ProductionStage.Done, at: daysFromNow(-4), byUserId: 'u-op' },
      ],
    },
    {
      id: 'o-6',
      reference: 'CMD-2026-0147',
      customer: 'Studio Faÿ',
      product: 'Étagères modulaires noyer',
      quantity: 24,
      priority: 'standard',
      stage: ProductionStage.Assembly,
      createdAt: daysFromNow(-7),
      dueDate: daysFromNow(9),
      history: [
        { stage: ProductionStage.Todo, at: daysFromNow(-7), byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: daysFromNow(-4), byUserId: 'u-op' },
        { stage: ProductionStage.Assembly, at: daysFromNow(-1), byUserId: 'u-op' },
      ],
    },
  ];
}
