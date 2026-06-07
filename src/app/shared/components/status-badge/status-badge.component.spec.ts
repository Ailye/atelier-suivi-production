import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';
import { ProductionStage } from '@core/models';

describe('StatusBadgeComponent', () => {
  let fixture: ComponentFixture<StatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatusBadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(StatusBadgeComponent);
  });

  it('renders the French label for the given stage', () => {
    fixture.componentRef.setInput('stage', ProductionStage.Cutting);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent?.trim();
    expect(text).toBe('Découpe');
  });

  it('exposes the stage on a data attribute for styling', () => {
    fixture.componentRef.setInput('stage', ProductionStage.Done);
    fixture.detectChanges();
    const span = (fixture.nativeElement as HTMLElement).querySelector('span');
    expect(span?.getAttribute('data-stage')).toBe('done');
  });
});
