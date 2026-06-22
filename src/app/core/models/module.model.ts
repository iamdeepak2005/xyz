// ============================================================================
// Module Model — aligned with workspace-based backend response
// ============================================================================

export interface Module {
  id: number;
  name: string;
  description?: string;
  ownerId?: number;
  ownerName?: string;
  members?: { userId: number; name: string }[];
  createdAt?: string;
  updatedAt?: string;
}

// Edit preload response (GET /api/modules/{id}/workspace/{workspaceId})
export interface ModuleEditData {
  id: number;
  name: string;
  description?: string;
  ownerId: number;
  memberIds: number[];
}

export interface CreateModuleDto {
  name: string;
  description?: string;
  ownerId: number;
  memberIds: number[];
}

export interface UpdateModuleDto {
  name?: string;
  description?: string;
  ownerId?: number;
  memberIds?: number[];
}
