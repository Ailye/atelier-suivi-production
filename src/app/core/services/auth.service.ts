import { computed, Injectable, signal } from '@angular/core';
import { SEED_USERS } from './seed-data';
import { User, UserRole } from '../models/user.model';

/**
 * Authentification de démonstration. Pas de mot de passe ni de backend : on
 * sélectionne un profil pour illustrer la gestion des rôles et la protection
 * des routes. À remplacer par un vrai fournisseur (Firebase Auth, OIDC...)
 * sans impacter les composants, qui ne dépendent que de la surface publique.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly role = computed<UserRole | null>(() => this._currentUser()?.role ?? null);
  readonly isAdmin = computed(() => this.role() === 'admin');

  /** Profils sélectionnables sur l'écran de connexion. */
  readonly availableUsers: readonly User[] = SEED_USERS;

  loginAs(userId: string): boolean {
    const user = this.availableUsers.find((u) => u.id === userId) ?? null;
    this._currentUser.set(user);
    return user !== null;
  }

  logout(): void {
    this._currentUser.set(null);
  }

  /** Un opérateur peut faire avancer la production ; seul l'admin peut supprimer. */
  canDeleteOrders(): boolean {
    return this.isAdmin();
  }
}
