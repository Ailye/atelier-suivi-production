/**
 * Étapes de production qu'une commande traverse.
 * L'ordre du enum reflète l'ordre de progression sur la chaîne.
 */
export enum ProductionStage {
  Todo = 'todo',
  Cutting = 'cutting',
  Assembly = 'assembly',
  QualityControl = 'quality_control',
  Done = 'done',
}

/** Ordre canonique des étapes, utilisé pour le board et les calculs de progression. */
export const STAGE_ORDER: readonly ProductionStage[] = [
  ProductionStage.Todo,
  ProductionStage.Cutting,
  ProductionStage.Assembly,
  ProductionStage.QualityControl,
  ProductionStage.Done,
] as const;

/** Libellés FR affichés à l'utilisateur (le code reste en anglais — cf. CLAUDE.md). */
export const STAGE_LABELS: Record<ProductionStage, string> = {
  [ProductionStage.Todo]: 'À planifier',
  [ProductionStage.Cutting]: 'Découpe',
  [ProductionStage.Assembly]: 'Assemblage',
  [ProductionStage.QualityControl]: 'Contrôle qualité',
  [ProductionStage.Done]: 'Terminé',
};
