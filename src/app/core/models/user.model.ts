/** Rôles disponibles. L'admin peut tout faire ; l'opérateur fait avancer la prod. */
export type UserRole = 'admin' | 'operator';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrateur',
  operator: 'Opérateur',
};
