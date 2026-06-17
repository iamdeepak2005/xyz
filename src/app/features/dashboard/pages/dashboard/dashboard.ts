import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { DashboardService } from '@core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  protected readonly dashboardService = inject(DashboardService);

  // Derive KPI cards from the summary signal
  protected readonly kpis = computed(() => {
    const s = this.dashboardService.summary();
    if (!s) return [];
    return [
      { icon: 'sprint', label: 'Total Sprints', value: String(s.totalSprints), bgColor: '#F3E5FF', iconColor: '#A100FF' },
      { icon: 'flash_on', label: 'Active Sprints', value: String(s.activeSprints), bgColor: '#D1FAE5', iconColor: '#059669' },
      { icon: 'view_module', label: 'Modules', value: String(s.totalModules), bgColor: '#DBEAFE', iconColor: '#2563EB' },
      { icon: 'featured_play_list', label: 'Features', value: String(s.totalFeatures), bgColor: '#FEF3C7', iconColor: '#D97706' },
      { icon: 'fact_check', label: 'Total Test Cases', value: String(s.totalTestCases), bgColor: '#F3E5FF', iconColor: '#7B00C9' },
      { icon: 'play_circle', label: 'Executed Tests', value: String(s.executedTests), bgColor: '#D1FAE5', iconColor: '#059669' },
      { icon: 'pie_chart', label: 'Pass Rate', value: `${s.passRate.toFixed(1)}%`, bgColor: '#D1FAE5', iconColor: '#059669' },
      { icon: 'bug_report', label: 'Open Defects', value: String(s.openDefects), bgColor: '#FEE2E2', iconColor: '#DC2626' },
    ];
  });

  // Derive severity bars from defect distribution signal
  protected readonly severityBars = computed(() => {
    const d = this.dashboardService.defectDistribution();
    if (!d) return [];
    const total = d.critical + d.high + d.medium + d.low || 1;
    return [
      { label: 'Critical', count: d.critical, percent: Math.round((d.critical / total) * 100), color: '#EF4444' },
      { label: 'High', count: d.high, percent: Math.round((d.high / total) * 100), color: '#F59E0B' },
      { label: 'Medium', count: d.medium, percent: Math.round((d.medium / total) * 100), color: '#3B82F6' },
      { label: 'Low', count: d.low, percent: Math.round((d.low / total) * 100), color: '#10B981' },
    ];
  });

  // Recent defects from API
  protected readonly recentDefects = computed(() => {
    return this.dashboardService.recentDefects().map(d => ({
      id: d.defectNumber,
      title: d.title,
      severity: d.severity,
      status: d.status,
    }));
  });

  // Pass/fail data from API
  protected readonly passFailData = computed(() => this.dashboardService.passFail());

  ngOnInit(): void {
    this.dashboardService.loadAll();
  }
}
