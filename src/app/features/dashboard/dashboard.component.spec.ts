import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { OrderStore, RiskService } from '@core/services';
import { ProductionStage } from '@core/models';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let store: OrderStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([]), OrderStore, RiskService],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(OrderStore);
    fixture.detectChanges();
  });

  it('renders the four KPI cards', () => {
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-kpi-card');
    expect(cards.length).toBe(4);
  });

  it('reports totals consistent with the store', () => {
    const counts = component['counts']();
    expect(counts.total).toBe(store.orders().length);
    expect(counts.active + counts.done).toBe(counts.total);
  });

  it('never lists completed orders in the attention list', () => {
    const flagged = component['attention']();
    const hasDone = flagged.some((r) => r.order.stage === ProductionStage.Done);
    expect(hasDone).toBe(false);
  });

  it('sorts the attention list by descending criticality', () => {
    const weight = { high: 0, medium: 1, low: 2 } as const;
    const levels = component['attention']().map((r) => weight[r.level]);
    const sorted = [...levels].sort((a, b) => a - b);
    expect(levels).toEqual(sorted);
  });
});
