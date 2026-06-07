import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services';
import { ROLE_LABELS, User } from '@core/models';

/** Écran de connexion : choix d'un profil de démonstration (admin ou opérateur). */
@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly users = this.auth.availableUsers;
  protected readonly roleLabels = ROLE_LABELS;

  protected selectUser(user: User): void {
    if (this.auth.loginAs(user.id)) {
      void this.router.navigate(['/dashboard']);
    }
  }
}
