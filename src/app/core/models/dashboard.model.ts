// ============================================================================
// Dashboard Models — aligned with backend response shapes
// ============================================================================

// GET /api/Dashboard/summary
export interface DashboardSummary {
  totalSprints: number;
  activeSprints: number;
  totalModules: number;
  totalFeatures: number;
  totalTestCases: number;
  executedTests: number;
  openDefects: number;
  passRate: number;
}

// GET /api/Dashboard/pass-fail
export interface PassFailData {
  passed: number;
  failed: number;
  blocked: number;
}

// GET /api/Dashboard/defect-distribution
export interface DefectDistributionData {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

// GET /api/Dashboard/recent-defects
export interface RecentDefect {
  defectNumber: string;
  title: string;
  severity: string;
  status: string;
}
