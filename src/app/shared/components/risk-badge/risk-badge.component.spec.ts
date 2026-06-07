import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiskBadgeComponent } from './risk-badge.component';

describe('RiskBadgeComponent', () => {
  let fixture: ComponentFixture<RiskBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RiskBadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(RiskBadgeComponent);
  });

  it('renders the high-risk label', () => {
    fixture.componentRef.setInput('level', 'high');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('À risque');
  });

  it('renders the low-risk label and exposes the level', () => {
    fixture.componentRef.setInput('level', 'low');
    fixture.detectChanges();
    const span = (fixture.nativeElement as HTMLElement).querySelector('.risk');
    expect(span?.getAttribute('data-level')).toBe('low');
    expect(span?.textContent).toContain('Sous contrôle');
  });

  it('passes the reason through to the title attribute', () => {
    fixture.componentRef.setInput('level', 'medium');
    fixture.componentRef.setInput('reason', 'Marge serrée');
    fixture.detectChanges();
    const span = (fixture.nativeElement as HTMLElement).querySelector('.risk');
    expect(span?.getAttribute('title')).toBe('Marge serrée');
  });
});
