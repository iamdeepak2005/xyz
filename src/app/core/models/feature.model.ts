// ============================================================================
// Feature Model — aligned with backend response
// ============================================================================

export interface Feature {
  id: number;
  name: string;
  description?: string;
  moduleId: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateFeatureDto {
  name: string;
  description?: string;
  moduleId: number;
}

export interface UpdateFeatureDto {
  name?: string;
  description?: string;
}
