// ============================================================================
// Sprint Model — aligned with backend response
// ============================================================================

export interface Sprint {
  id: number;
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  isClosed: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateSprintDto {
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
}

export interface UpdateSprintDto {
  name?: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  isClosed?: boolean;
}
