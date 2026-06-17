// ============================================================================
// SprintModule Model — many-to-many Sprint ↔ Module mapping
// ============================================================================

export interface SprintModule {
  id: number;
  sprintId: number;
  moduleId: number;
}

export interface CreateSprintModuleDto {
  sprintId: number;
  moduleId: number;
}
