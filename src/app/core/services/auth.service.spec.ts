import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    auth = new AuthService();
  });

  it('starts unauthenticated', () => {
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.currentUser()).toBeNull();
    expect(auth.role()).toBeNull();
    expect(auth.isAdmin()).toBe(false);
  });

  it('logs in as a known admin user', () => {
    const ok = auth.loginAs('u-admin');
    expect(ok).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
    expect(auth.canDeleteOrders()).toBe(true);
  });

  it('logs in as an operator without delete rights', () => {
    auth.loginAs('u-op');
    expect(auth.role()).toBe('operator');
    expect(auth.isAdmin()).toBe(false);
    expect(auth.canDeleteOrders()).toBe(false);
  });

  it('rejects an unknown user id', () => {
    const ok = auth.loginAs('ghost');
    expect(ok).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('logs out', () => {
    auth.loginAs('u-admin');
    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
  });
});
