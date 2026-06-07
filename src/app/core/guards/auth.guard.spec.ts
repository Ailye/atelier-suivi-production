import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

function runGuard(): boolean | UrlTree {
  return TestBed.runInInjectionContext(() => authGuard({} as never, {} as never)) as
    | boolean
    | UrlTree;
}

describe('authGuard', () => {
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Router,
          useValue: { createUrlTree: (c: unknown[]) => ({ tree: c }) as unknown as UrlTree },
        },
      ],
    });
    auth = TestBed.inject(AuthService);
  });

  it('allows access when authenticated', () => {
    auth.loginAs('u-admin');
    expect(runGuard()).toBe(true);
  });

  it('redirects to /login when not authenticated', () => {
    const result = runGuard();
    expect(result).not.toBe(true);
  });
});
