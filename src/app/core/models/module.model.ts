// ============================================================================
// Module Model — aligned with backend response
// Modules are now independent entities (not tied to a single sprint).
// Sprint ↔ Module mapping is handled via SprintModules junction table.
// ============================================================================

export interface Module {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateModuleDto {
  name: string;
  description?: string;
}

export interface UpdateModuleDto {
  name?: string;
  description?: string;
}
