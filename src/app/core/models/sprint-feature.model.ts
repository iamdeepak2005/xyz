// ============================================================================
// SprintFeature Model — many-to-many Sprint ↔ Feature mapping
// ============================================================================

export interface SprintFeature {
  id: number;
  sprintId: number;
  featureId: number;
}

export interface CreateSprintFeatureDto {
  sprintId: number;
  featureId: number;
}
