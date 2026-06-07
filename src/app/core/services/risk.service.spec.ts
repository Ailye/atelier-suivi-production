import { RiskService } from './risk.service';
import { Order, OrderHistoryEntry } from '../models/order.model';
import { ProductionStage } from '../models/production-stage.model';

const NOW = new Date('2026-06-01T12:00:00.000Z');

function iso(daysFromNow: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

function makeOrder(partial: Partial<Order>): Order {
  const history: OrderHistoryEntry[] = partial.history
    ? [...partial.history]
    : [{ stage: ProductionStage.Todo, at: iso(-3), byUserId: 'u-admin' }];
  return {
    id: 'o-test',
    reference: 'CMD-TEST',
    customer: 'Client',
    product: 'Produit',
    quantity: 1,
    priority: 'standard',
    stage: ProductionStage.Cutting,
    createdAt: iso(-3),
    dueDate: iso(10),
    history,
    ...partial,
  };
}

describe('RiskService', () => {
  let service: RiskService;

  beforeEach(() => {
    service = new RiskService();
  });

  it('returns low risk for a completed order', () => {
    const order = makeOrder({ stage: ProductionStage.Done, dueDate: iso(-5) });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('low');
    expect(result.reason).toContain('terminée');
  });

  it('flags high risk when the due date is already past', () => {
    const order = makeOrder({ stage: ProductionStage.Assembly, dueDate: iso(-2) });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('high');
    expect(result.reason).toContain('dépassée');
  });

  it('flags high risk when estimated finish is after the due date', () => {
    // 4 stages remaining from Todo, due in 2 days, default cadence 3 j/étape.
    const order = makeOrder({
      stage: ProductionStage.Todo,
      dueDate: iso(2),
      history: [{ stage: ProductionStage.Todo, at: iso(-1), byUserId: 'u-admin' }],
    });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('high');
    expect(result.slackDays).toBeLessThan(0);
  });

  it('flags medium risk when the slack is positive but tight', () => {
    // 1 stage remaining (QC -> Done), cadence ~2j, due in 3 days => slack ~1 < buffer 2.
    const history: OrderHistoryEntry[] = [
      { stage: ProductionStage.Todo, at: iso(-6), byUserId: 'u-admin' },
      { stage: ProductionStage.Cutting, at: iso(-4), byUserId: 'u-op' },
      { stage: ProductionStage.Assembly, at: iso(-2), byUserId: 'u-op' },
      { stage: ProductionStage.QualityControl, at: iso(0), byUserId: 'u-op' },
    ];
    const order = makeOrder({ stage: ProductionStage.QualityControl, dueDate: iso(3), history });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('medium');
    expect(result.slackDays).toBeGreaterThanOrEqual(0);
  });

  it('returns low risk when there is a comfortable margin', () => {
    const order = makeOrder({ stage: ProductionStage.QualityControl, dueDate: iso(30) });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('low');
    expect(result.reason).toContain('confortable');
  });

  it('applies a wider buffer for high-priority orders', () => {
    const base = { stage: ProductionStage.QualityControl, dueDate: iso(3) } as const;
    const standard = service.assess(makeOrder({ ...base, priority: 'standard' }), NOW);
    const high = service.assess(makeOrder({ ...base, priority: 'high' }), NOW);
    // Same slack, but the wider buffer can push a high-priority order from low to medium.
    expect(['low', 'medium']).toContain(standard.level);
    expect(high.level).toBe('medium');
  });

  it('falls back to the default cadence when history has fewer than two entries', () => {
    const order = makeOrder({
      stage: ProductionStage.Assembly,
      dueDate: iso(20),
      history: [{ stage: ProductionStage.Assembly, at: iso(-1), byUserId: 'u-op' }],
    });
    const result = service.assess(order, NOW);
    expect(result.level).toBe('low');
  });

  it('falls back to the default cadence when observed cadence is non-positive', () => {
    // All history entries share the same timestamp -> elapsed 0 -> non-positive cadence.
    const sameTime = iso(-1);
    const order = makeOrder({
      stage: ProductionStage.Assembly,
      dueDate: iso(20),
      history: [
        { stage: ProductionStage.Todo, at: sameTime, byUserId: 'u-admin' },
        { stage: ProductionStage.Cutting, at: sameTime, byUserId: 'u-op' },
      ],
    });
    const result = service.assess(order, NOW);
    expect(result.slackDays).toBeGreaterThan(0);
  });
});
