// ============================================================================
// API Endpoints — Central registry (aligned with backend Swagger spec)
// ============================================================================

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/api/Auth/login',
    REGISTER: '/api/Auth/register',       // TODO: Not yet in backend Swagger — kept for future
    ME: '/api/Auth/me',                   // TODO: Not yet in backend Swagger — kept for future
  },

  // Dashboard
  DASHBOARD: {
    SUMMARY: '/api/Dashboard/summary',
    PASS_FAIL: '/api/Dashboard/pass-fail',
    DEFECT_DISTRIBUTION: '/api/Dashboard/defect-distribution',
    RECENT_DEFECTS: '/api/Dashboard/recent-defects',
  },

  // Sprints
  SPRINTS: {
    BASE: '/api/Sprints',
    BY_ID: (id: number) => `/api/Sprints/${id}`,
  },

  // SprintModules — many-to-many Sprint ↔ Module mapping
  SPRINT_MODULES: {
    BASE: '/api/SprintModules',
    BY_SPRINT: (sprintId: number) => `/api/SprintModules/sprint/${sprintId}`,
    BY_ID: (id: number) => `/api/SprintModules/${id}`,
  },

  // SprintFeatures — many-to-many Sprint ↔ Feature mapping
  SPRINT_FEATURES: {
    BASE: '/api/SprintFeatures',
    BY_SPRINT: (sprintId: number) => `/api/SprintFeatures/sprint/${sprintId}`,
    BY_ID: (id: number) => `/api/SprintFeatures/${id}`,
  },

  // Modules (now independent entities, not tied to a sprint)
  MODULES: {
    BASE: '/api/Modules',
    BY_ID: (id: number) => `/api/Modules/${id}`,
  },

  // Features
  FEATURES: {
    BASE: '/api/Features',
    BY_ID: (id: number) => `/api/Features/${id}`,
    BY_MODULE: (moduleId: number) => `/api/Features/module/${moduleId}`,
  },

  // Test Cases
  TEST_CASES: {
    BASE: '/api/TestCases',
    BY_ID: (id: number) => `/api/TestCases/${id}`,
    BY_FEATURE: (featureId: number) => `/api/TestCases/feature/${featureId}`,
  },

  // Test Executions (was /api/Executions — fixed to match backend)
  TEST_EXECUTIONS: {
    BASE: '/api/TestExecutions',
    BY_ID: (id: number) => `/api/TestExecutions/${id}`,
    BY_TEST_CASE: (testCaseId: number) => `/api/TestExecutions/testcase/${testCaseId}`,
  },

  // Defects
  DEFECTS: {
    BASE: '/api/Defects',
    BY_ID: (id: number) => `/api/Defects/${id}`,
    OPEN: '/api/Defects/open',
    BY_SEVERITY: (severity: string) => `/api/Defects/severity/${severity}`,
  },

  // Reports — TODO: Not yet in backend Swagger
  // REPORTS: {
  //   SPRINT: '/api/Reports/sprint',
  //   DEFECT: '/api/Reports/defect',
  //   EXECUTION: '/api/Reports/execution',
  //   MODULE: '/api/Reports/module',
  // },
} as const;
