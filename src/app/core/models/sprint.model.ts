// ============================================================================
// Sprint Model — aligned with workspace-based backend response
// ============================================================================

export interface Sprint {
  id: number;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  isClosed?: boolean;
  leadId?: number;
  leadName?: string;
  members?: { userId: number; name: string }[];
  createdAt?: string;
  updatedAt?: string;
}

// Edit preload response (GET /api/sprints/{id}/workspace/{workspaceId})
export interface SprintEditData {
  id: number;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  leadId: number;
  memberIds: number[];
}

export interface CreateSprintDto {
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  leadId: number;
  memberIds: number[];
}

export interface UpdateSprintDto {
  name?: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  isClosed?: boolean;
  leadId?: number;
  memberIds?: number[];
}
