import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrderListComponent } from './order-list.component';
import { OrderStore, RiskService } from '@core/services';
import { ProductionStage } from '@core/models';

describe('OrderListComponent', () => {
  let fixture: ComponentFixture<OrderListComponent>;
  let component: OrderListComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderListComponent],
      providers: [provideRouter([]), OrderStore, RiskService],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
    fixture.detectChanges();
  });

  it('offers an "all" option plus one per stage', () => {
    expect(component['stageOptions'].length).toBe(STAGE_COUNT + 1);
    expect(component['stageOptions'][0].value).toBe('all');
  });

  it('lists every order when no filter is applied', () => {
    expect(component['rows']().length).toBe(store.orders().length);
  });

  it('narrows the rows when searching by customer', () => {
    component['onSearch']('Devaux');
    fixture.detectChanges();
    const rows = component['rows']();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.order.customer.includes('Devaux'))).toBe(true);
  });

  it('filters the rows by stage', () => {
    component['onStage'](ProductionStage.Assembly);
    fixture.detectChanges();
    const rows = component['rows']();
    expect(rows.every((r) => r.order.stage === ProductionStage.Assembly)).toBe(true);
  });
});

const STAGE_COUNT = 5;
