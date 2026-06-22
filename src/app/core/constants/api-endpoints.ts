// ============================================================================
// API Endpoints — Central registry (aligned with workspace-based backend)
// ============================================================================

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/api/Auth/login',
    REGISTER: '/api/Auth/register',
    ME: '/api/Auth/me',
  },

  // Workspaces
  WORKSPACES: {
    BASE: '/api/workspaces',
    MEMBERS: (workspaceId: number) => `/api/workspaces/${workspaceId}/members`,
    ADD_MEMBER: (workspaceId: number) => `/api/workspaces/${workspaceId}/members`,
  },

  // Dashboard
  DASHBOARD: {
    SUMMARY: '/api/Dashboard/summary',
    PASS_FAIL: '/api/Dashboard/pass-fail',
    DEFECT_DISTRIBUTION: '/api/Dashboard/defect-distribution',
    RECENT_DEFECTS: '/api/Dashboard/recent-defects',
  },

  // Sprints (workspace-scoped)
  SPRINTS: {
    BASE: (workspaceId: number) => `/api/sprints/workspace/${workspaceId}`,
    BY_ID: (id: number, workspaceId: number) => `/api/sprints/${id}/workspace/${workspaceId}`,
  },

  // SprintModules — many-to-many Sprint ↔ Module mapping (legacy)
  SPRINT_MODULES: {
    BASE: '/api/SprintModules',
    BY_SPRINT: (sprintId: number) => `/api/SprintModules/sprint/${sprintId}`,
    BY_ID: (id: number) => `/api/SprintModules/${id}`,
  },

  // SprintFeatures — many-to-many Sprint ↔ Feature mapping (legacy)
  SPRINT_FEATURES: {
    BASE: '/api/SprintFeatures',
    BY_SPRINT: (sprintId: number) => `/api/SprintFeatures/sprint/${sprintId}`,
    BY_ID: (id: number) => `/api/SprintFeatures/${id}`,
  },

  // Modules (workspace-scoped)
  MODULES: {
    BASE: (workspaceId: number) => `/api/modules/workspace/${workspaceId}`,
    BY_ID: (id: number, workspaceId: number) => `/api/modules/${id}/workspace/${workspaceId}`,
  },

  // Features
  FEATURES: {
    BASE: '/api/Features',
    BY_ID: (id: number) => `/api/Features/${id}`,
    BY_MODULE: (moduleId: number) => `/api/Features/module/${moduleId}`,
    BY_ID_WORKSPACE: (id: number, workspaceId: number) => `/api/features/${id}/workspace/${workspaceId}`,
  },

  // Test Cases
  TEST_CASES: {
    BASE: '/api/TestCases',
    BY_ID: (id: number) => `/api/TestCases/${id}`,
    BY_FEATURE: (featureId: number) => `/api/TestCases/feature/${featureId}`,
  },

  // Test Executions
  TEST_EXECUTIONS: {
    BASE: '/api/TestExecutions',
    BY_ID: (id: number) => `/api/TestExecutions/${id}`,
    BY_TEST_CASE: (testCaseId: number) => `/api/TestExecutions/testcase/${testCaseId}`,
  },

  // Defects
  DEFECTS: {
    BASE: '/api/defects',
    BY_ID: (id: number) => `/api/defects/${id}`,
    OPEN: '/api/Defects/open',
    BY_SEVERITY: (severity: string) => `/api/Defects/severity/${severity}`,
  },
} as const;
