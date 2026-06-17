// ============================================================================
// Test Case Model — aligned with backend response
// ============================================================================

export type TestCasePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface TestCase {
  id: number;             // numeric primary key from backend
  testCaseId: string;     // string code like "TC-001"
  title: string;
  preconditions?: string;
  steps: string;
  expectedResult: string;
  priority: string;
  featureId: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTestCaseDto {
  testCaseId?: string;     // optional string code like "TC-001"
  title: string;
  preconditions?: string;
  steps: string;
  expectedResult: string;
  priority: string;
  featureId: number;
}

export interface UpdateTestCaseDto {
  title?: string;
  preconditions?: string;
  steps?: string;
  expectedResult?: string;
  priority?: string;
}
