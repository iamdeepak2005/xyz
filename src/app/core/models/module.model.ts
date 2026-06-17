// ============================================================================
// Module Model — aligned with backend response
// ============================================================================

export interface Module {
  id: number;
  name: string;
  description?: string;
  sprintId: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateModuleDto {
  name: string;
  description?: string;
  sprintId: number;
}

export interface UpdateModuleDto {
  name?: string;
  description?: string;
}
