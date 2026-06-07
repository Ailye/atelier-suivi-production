import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProductionStage, STAGE_LABELS } from '@core/models';

/** Pastille colorée affichant l'étape de production d'une commande. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [attr.data-stage]="stage()">{{ label() }}</span>`,
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly stage = input.required<ProductionStage>();
  readonly label = computed(() => STAGE_LABELS[this.stage()]);
}
