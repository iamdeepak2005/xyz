// ============================================================================
// Defect Model — aligned with backend response
// ============================================================================

export type DefectSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type DefectStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface Defect {
  id: number;
  defectNumber: string;        // e.g. "BUG-20260613001"
  title: string;
  description?: string;
  severity: DefectSeverity;
  status: DefectStatus;
  createdBy?: string;
  testExecutionId?: number;    // linked execution
  createdAt: string;
  updatedAt?: string;
}

export interface CreateDefectDto {
  title: string;
  description?: string;
  severity: string;
  testExecutionId?: number;    // was `executionId` — renamed per swagger
}

export interface UpdateDefectDto {
  title?: string;
  description?: string;
  severity?: string;
  status?: string;
}
