import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '@core/services';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let auth: jest.Mocked<Pick<AuthService, 'loginAs' | 'availableUsers'>>;
  let navigate: jest.Mock;

  beforeEach(async () => {
    auth = {
      loginAs: jest.fn(),
      availableUsers: [
        { id: 'u-admin', name: 'Camille Roy', role: 'admin' },
        { id: 'u-op', name: 'Sofiane Berger', role: 'operator' },
      ],
    } as unknown as jest.Mocked<Pick<AuthService, 'loginAs' | 'availableUsers'>>;
    navigate = jest.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: { navigate } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders one button per available profile', () => {
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('.profile');
    expect(buttons.length).toBe(2);
  });

  it('navigates to the dashboard when login succeeds', () => {
    auth.loginAs.mockReturnValue(true);
    component['selectUser']({ id: 'u-admin', name: 'Camille Roy', role: 'admin' });
    expect(auth.loginAs).toHaveBeenCalledWith('u-admin');
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('does not navigate when login fails', () => {
    auth.loginAs.mockReturnValue(false);
    component['selectUser']({ id: 'ghost', name: 'Nobody', role: 'operator' });
    expect(navigate).not.toHaveBeenCalled();
  });
});
