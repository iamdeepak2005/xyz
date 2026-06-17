// ============================================================================
// Execution Model — aligned with backend response
// ============================================================================

export type ExecutionStatus = 'Passed' | 'Failed' | 'Blocked' | 'Not Executed';

export interface Execution {
  id: number;
  testCaseId: number;
  status: ExecutionStatus;
  remarks?: string;
  executedBy?: string;
  executedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// Maps to Swagger's ExecuteTestCaseDto
export interface ExecuteTestCaseDto {
  testCaseId: number;
  status: string;
  remarks?: string;
}

export interface UpdateExecutionDto {
  status?: string;
  remarks?: string;
}
