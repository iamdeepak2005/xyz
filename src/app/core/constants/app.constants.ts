// ============================================================================
// Application Constants
// ============================================================================

export const APP_CONSTANTS = {
  APP_NAME: 'QA Automation Platform',
  APP_SHORT_NAME: 'QA Platform',
  APP_VERSION: '1.0.0',

  // Storage Keys
  STORAGE: {
    TOKEN: 'qa_auth_token',
    USER: 'qa_current_user',
    WORKSPACE_ID: 'qa_workspace_id',
    WORKSPACE_ROLE: 'qa_workspace_role',
    REMEMBER_ME: 'qa_remember_me',
    THEME: 'qa_theme_preference',
    SIDEBAR_COLLAPSED: 'qa_sidebar_collapsed',
    SELECTED_SPRINT: 'qa_selected_sprint',
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [5, 10, 25, 50],
  },

  // Debounce
  DEBOUNCE: {
    SEARCH: 300,
    FILTER: 500,
    AUTO_SAVE: 1000,
  },

  // Auto Refresh
  REFRESH_INTERVAL: 60000, // 60 seconds

  // Snackbar
  SNACKBAR_DURATION: 3000,
  SNACKBAR_DURATION_LONG: 5000,

  // Animation Durations
  ANIMATION: {
    FAST: 150,
    BASE: 250,
    SLOW: 400,
  },

  // Priorities
  PRIORITIES: ['Critical', 'High', 'Medium', 'Low'] as const,

  // Severities
  SEVERITIES: ['Critical', 'High', 'Medium', 'Low'] as const,

  // Sprint Statuses
  SPRINT_STATUSES: ['Active', 'Planned', 'Closed'] as const,

  // Test Case Statuses
  TEST_CASE_STATUSES: ['Active', 'Draft', 'Deprecated'] as const,

  // Execution Statuses
  EXECUTION_STATUSES: ['Pass', 'Fail', 'Blocked', 'Not Executed'] as const,

  // Defect Statuses
  DEFECT_STATUSES: ['Open', 'In Progress', 'Resolved', 'Closed'] as const,
} as const;
