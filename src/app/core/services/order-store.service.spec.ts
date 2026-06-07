import { TestBed } from '@angular/core/testing';
import { OrderStore } from './order-store.service';
import { ProductionStage } from '../models/production-stage.model';

describe('OrderStore', () => {
  let store: OrderStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(OrderStore);
  });

  it('seeds orders on creation', () => {
    expect(store.orders().length).toBeGreaterThan(0);
  });

  it('computes counts consistently with the seed data', () => {
    const counts = store.counts();
    expect(counts.total).toBe(store.orders().length);
    expect(counts.active + counts.done).toBe(counts.total);
    expect(counts.overdue).toBeLessThanOrEqual(counts.active);
  });

  it('filters by search term across reference, customer and product', () => {
    store.setSearch('devaux');
    const refs = store.filteredOrders().map((o) => o.customer.toLowerCase());
    expect(refs.every((c) => c.includes('devaux'))).toBe(true);
    expect(store.filteredOrders().length).toBeGreaterThan(0);
  });

  it('filters by stage', () => {
    store.setStageFilter(ProductionStage.Done);
    expect(store.filteredOrders().every((o) => o.stage === ProductionStage.Done)).toBe(true);
  });

  it('combines stage filter and "all" sentinel', () => {
    store.setStageFilter('all');
    expect(store.filteredOrders().length).toBe(store.orders().length);
  });

  it('resets filters', () => {
    store.setSearch('xyz');
    store.setStageFilter(ProductionStage.Cutting);
    store.resetFilters();
    expect(store.filters()).toEqual({ search: '', stage: 'all' });
  });

  it('returns no results for a non-matching search', () => {
    store.setSearch('zzz-not-found-zzz');
    expect(store.filteredOrders().length).toBe(0);
  });

  it('finds an order by id', () => {
    const first = store.orders()[0];
    expect(store.getById(first.id)).toEqual(first);
    expect(store.getById('does-not-exist')).toBeUndefined();
  });

  it('moves an order to a new stage and appends history', () => {
    const target = store.orders().find((o) => o.stage !== ProductionStage.Done)!;
    const before = target.history.length;
    store.moveToStage(target.id, ProductionStage.Done, 'u-op');
    const updated = store.getById(target.id)!;
    expect(updated.stage).toBe(ProductionStage.Done);
    expect(updated.history.length).toBe(before + 1);
    expect(updated.history[updated.history.length - 1].byUserId).toBe('u-op');
  });

  it('does not duplicate history when moving to the same stage', () => {
    const target = store.orders()[0];
    const before = target.history.length;
    store.moveToStage(target.id, target.stage, 'u-op');
    expect(store.getById(target.id)!.history.length).toBe(before);
  });

  it('ignores moves for unknown order ids', () => {
    const snapshot = store.orders();
    store.moveToStage('nope', ProductionStage.Done, 'u-op');
    expect(store.orders()).toEqual(snapshot);
  });

  it('deletes an order by id', () => {
    const target = store.orders()[0];
    const before = store.orders().length;
    store.deleteOrder(target.id);
    expect(store.getById(target.id)).toBeUndefined();
    expect(store.orders().length).toBe(before - 1);
  });

  it('ignores deletes for unknown order ids', () => {
    const before = store.orders().length;
    store.deleteOrder('nope');
    expect(store.orders().length).toBe(before);
  });
});
