import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { OrderDetailComponent } from './order-detail.component';
import { OrderStore, RiskService, AuthService } from '@core/services';
import { ProductionStage, STAGE_ORDER } from '@core/models';

describe('OrderDetailComponent', () => {
  let fixture: ComponentFixture<OrderDetailComponent>;
  let component: OrderDetailComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetailComponent],
      providers: [
        provideRouter([]),
        OrderStore,
        RiskService,
        {
          provide: AuthService,
          useValue: { currentUser: () => ({ id: 'u-op' }), canDeleteOrders: () => false },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDetailComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
  });

  function withId(id: string): void {
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
  }

  it('resolves the order matching the route id', () => {
    const target = store.orders()[0];
    withId(target.id);
    expect(component['order']()?.id).toBe(target.id);
    expect(component['assessment']()).not.toBeNull();
  });

  it('renders a not-found message for an unknown id', () => {
    withId('does-not-exist');
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('introuvable');
    expect(component['assessment']()).toBeNull();
  });

  it('advances the order to the next stage', () => {
    const target = store.orders().find((o) => o.stage === ProductionStage.Todo)!;
    withId(target.id);
    const expected = STAGE_ORDER[STAGE_ORDER.indexOf(ProductionStage.Todo) + 1];

    component['advance']();

    expect(store.getById(target.id)?.stage).toBe(expected);
  });

  it('exposes no next stage once the order is done', () => {
    const done = store.orders().find((o) => o.stage === ProductionStage.Done)!;
    withId(done.id);
    expect(component['nextStage']()).toBeNull();
    // advance() must be a safe no-op when there is no next stage
    component['advance']();
    expect(store.getById(done.id)?.stage).toBe(ProductionStage.Done);
  });

  it('exposes no next stage for an unknown order', () => {
    withId('does-not-exist');
    expect(component['nextStage']()).toBeNull();
  });

  it('falls back to "Inconnu" for an unknown history author', () => {
    expect(component['userName']('ghost-user')).toBe('Inconnu');
  });

  it('does nothing when advancing an unknown order', () => {
    const before = store.orders().map((o) => o.stage);
    withId('does-not-exist');
    component['advance']();
    expect(store.orders().map((o) => o.stage)).toEqual(before);
  });

  it('hides the delete action from an operator', () => {
    withId(store.orders()[0].id);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).not.toContain('Supprimer');
  });

  it('does not delete when the user lacks permission', () => {
    const target = store.orders()[0];
    withId(target.id);
    component['confirmDelete']();
    expect(store.getById(target.id)).toBeDefined();
  });
});

describe('OrderDetailComponent (no authenticated user)', () => {
  let fixture: ComponentFixture<OrderDetailComponent>;
  let component: OrderDetailComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetailComponent],
      providers: [
        provideRouter([]),
        OrderStore,
        RiskService,
        {
          provide: AuthService,
          useValue: { currentUser: () => null, canDeleteOrders: () => false },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDetailComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
  });

  it('attributes the advance to "unknown" when no user is authenticated', () => {
    const target = store.orders().find((o) => o.stage === ProductionStage.Todo)!;
    fixture.componentRef.setInput('id', target.id);
    fixture.detectChanges();

    component['advance']();

    expect(store.getById(target.id)?.history.at(-1)?.byUserId).toBe('unknown');
  });
});

describe('OrderDetailComponent (administrator)', () => {
  let fixture: ComponentFixture<OrderDetailComponent>;
  let component: OrderDetailComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetailComponent],
      providers: [
        provideRouter([]),
        OrderStore,
        RiskService,
        {
          provide: AuthService,
          useValue: { currentUser: () => ({ id: 'u-admin' }), canDeleteOrders: () => true },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDetailComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
  });

  function withId(id: string): void {
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
  }

  it('shows the delete action to an administrator', () => {
    withId(store.orders()[0].id);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Supprimer');
  });

  it('asks for confirmation before deleting', () => {
    const target = store.orders()[0];
    withId(target.id);

    component['askDelete']();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Confirmer');
    expect(text).toContain('Annuler');
    expect(store.getById(target.id)).toBeDefined(); // not deleted yet
  });

  it('cancels the deletion and keeps the order', () => {
    const target = store.orders()[0];
    withId(target.id);

    component['askDelete']();
    component['cancelDelete']();

    expect(component['confirmingDelete']()).toBe(false);
    expect(store.getById(target.id)).toBeDefined();
  });

  it('deletes the order after confirmation and returns to the list', () => {
    const router = TestBed.inject(Router);
    const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const target = store.orders()[0];
    withId(target.id);

    component['askDelete']();
    component['confirmDelete']();

    expect(store.getById(target.id)).toBeUndefined();
    expect(navigate).toHaveBeenCalledWith(['/orders']);
  });

  it('does nothing when confirming deletion of an unknown order', () => {
    const before = store.orders().length;
    withId('does-not-exist');
    component['confirmDelete']();
    expect(store.orders().length).toBe(before);
  });
});
