// ============================================================================
// Defect Model — aligned with workspace-based backend response
// ============================================================================

export type DefectSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type DefectStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface Defect {
  id: number;
  defectNumber: string;        // e.g. "BUG-1001"
  title: string;
  description?: string;
  severity: DefectSeverity;
  status: DefectStatus;
  createdBy?: string;
  assignedToUserId?: number;
  assignedToName?: string;
  testExecutionId?: number;    // linked execution
  createdAt: string;
  updatedAt?: string;
}

export interface CreateDefectDto {
  title: string;
  description?: string;
  severity: string;
  assignedToUserId?: number;
  testExecutionId?: number;
}

export interface UpdateDefectDto {
  title?: string;
  description?: string;
  severity?: string;
  status?: string;
  assignedToUserId?: number;
}
