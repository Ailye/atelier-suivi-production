import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { BoardComponent } from './board.component';
import { OrderStore, RiskService, AuthService } from '@core/services';
import { Order, ProductionStage, STAGE_ORDER } from '@core/models';

describe('BoardComponent', () => {
  let fixture: ComponentFixture<BoardComponent>;
  let component: BoardComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardComponent],
      providers: [
        OrderStore,
        RiskService,
        { provide: AuthService, useValue: { currentUser: () => ({ id: 'u-op' }) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BoardComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
    fixture.detectChanges();
  });

  it('renders one column per production stage', () => {
    const columns = (fixture.nativeElement as HTMLElement).querySelectorAll('.column');
    expect(columns.length).toBe(STAGE_ORDER.length);
  });

  it('distributes every order across the columns', () => {
    const total = component['columns']().reduce((sum, c) => sum + c.cards.length, 0);
    expect(total).toBe(store.orders().length);
  });

  it('builds stable drop-list ids from the stage', () => {
    expect(component['dropListId'](ProductionStage.Cutting)).toBe('col-cutting');
  });

  it('moves an order to the target stage on a cross-column drop', () => {
    const order = store.orders().find((o) => o.stage === ProductionStage.Todo) as Order;
    const card = { order, riskLevel: 'low' as const, riskReason: '' };
    const event = {
      previousContainer: { id: 'col-todo' },
      container: { id: 'col-cutting' },
      item: { data: card },
    } as unknown as CdkDragDrop<unknown[]>;

    component['onDrop'](event, ProductionStage.Cutting);

    expect(store.getById(order.id)?.stage).toBe(ProductionStage.Cutting);
  });

  it('ignores a drop within the same column', () => {
    const order = store.orders()[0];
    const before = order.stage;
    const sameContainer = { id: 'col-x' };
    const event = {
      previousContainer: sameContainer,
      container: sameContainer,
      item: { data: { order } },
    } as unknown as CdkDragDrop<unknown[]>;

    component['onDrop'](event, before);

    expect(store.getById(order.id)?.stage).toBe(before);
  });
});

describe('BoardComponent (no authenticated user)', () => {
  let fixture: ComponentFixture<BoardComponent>;
  let component: BoardComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardComponent],
      providers: [
        OrderStore,
        RiskService,
        { provide: AuthService, useValue: { currentUser: () => null } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BoardComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
    fixture.detectChanges();
  });

  it('attributes the move to "unknown" when no user is authenticated', () => {
    const order = store.orders().find((o) => o.stage === ProductionStage.Todo) as Order;
    const card = { order, riskLevel: 'low' as const, riskReason: '' };
    const event = {
      previousContainer: { id: 'col-todo' },
      container: { id: 'col-cutting' },
      item: { data: card },
    } as unknown as CdkDragDrop<unknown[]>;

    component['onDrop'](event, ProductionStage.Cutting);

    const moved = store.getById(order.id);
    expect(moved?.stage).toBe(ProductionStage.Cutting);
    expect(moved?.history.at(-1)?.byUserId).toBe('unknown');
  });
});
