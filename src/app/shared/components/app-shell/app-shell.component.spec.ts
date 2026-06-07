import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { AuthService } from '@core/services';
import { User } from '@core/models';

describe('AppShellComponent', () => {
  let fixture: ComponentFixture<AppShellComponent>;
  let component: AppShellComponent;
  let currentUser: ReturnType<typeof signal<User | null>>;
  let logout: jest.Mock;

  beforeEach(async () => {
    currentUser = signal<User | null>({ id: 'u-admin', name: 'Camille Roy', role: 'admin' });
    logout = jest.fn();

    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { currentUser: currentUser.asReadonly(), logout },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('displays the authenticated user name and role', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Camille Roy');
    expect(text).toContain('Administrateur');
  });

  it('renders the three navigation links', () => {
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('.nav__link');
    expect(links.length).toBe(3);
  });

  it('logs out and redirects to the login screen', () => {
    const router = TestBed.inject(Router);
    const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    component['logout']();
    expect(logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('hides the user block when no one is authenticated', () => {
    currentUser.set(null);
    fixture.detectChanges();
    const userBlock = (fixture.nativeElement as HTMLElement).querySelector('.user');
    expect(userBlock).toBeNull();
  });
});
