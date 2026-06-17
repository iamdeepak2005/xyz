// ============================================================================
// Report Models
// ============================================================================

export interface SprintReportData {
  totalTestCases: number;
  passed: number;
  failed: number;
  blocked: number;
  notExecuted: number;
  passRate: number;
  modules: ModuleBreakdown[];
}

export interface ModuleBreakdown {
  moduleId: number;
  moduleName: string;
  totalTestCases: number;
  passed: number;
  failed: number;
  coveragePercent: number;
}

export interface DefectReportData {
  totalDefects: number;
  bySeverity: { critical: number; high: number; medium: number; low: number };
  byStatus: { open: number; inProgress: number; resolved: number; closed: number };
  trend: TrendPoint[];
  defects: import('./defect.model').Defect[];
}

export interface ExecutionReportData {
  totalExecutions: number;
  passed: number;
  failed: number;
  blocked: number;
  passRate: number;
  trend: TrendPoint[];
  executions: import('./execution.model').Execution[];
}

export interface ModuleReportData {
  modules: ModuleHealth[];
}

export interface ModuleHealth {
  moduleId: number;
  moduleName: string;
  totalTestCases: number;
  executedCount: number;
  passCount: number;
  failCount: number;
  defectCount: number;
  coveragePercent: number;
  healthScore: number;
}

export interface TrendPoint {
  date: string;
  value: number;
  label?: string;
}

export interface ReportFilters {
  sprintId?: number;
  moduleId?: number;
  fromDate?: string;
  toDate?: string;
  severity?: string[];
  status?: string[];
}
