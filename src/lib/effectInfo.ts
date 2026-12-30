/** The facts shown on an effect's docs page. */
export interface EffectInfo {
  description: string;
  /** Tags for "Where it applies". */
  appliesTo: string[];
  /** Tags for "Needs". */
  needs: string[];
  notes: string;
}
