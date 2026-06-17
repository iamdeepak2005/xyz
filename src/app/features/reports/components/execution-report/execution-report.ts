import { Component, OnInit, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';

import { SprintService } from '@core/services/sprint.service';
import { ReportService } from '@core/services/report.service';
import { TestCaseService } from '@core/services/test-case.service';
import { ExecutionReportData, Execution } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-execution-report',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatFormFieldModule, MatTableModule,
    StatusBadgeComponent, LoadingSkeletonComponent
  ],
  templateUrl: './execution-report.component.html',
  styleUrls: ['./execution-report.component.scss']
})
export class ExecutionReportComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  protected readonly reportService = inject(ReportService);
  protected readonly tcService = inject(TestCaseService);

  protected selectedSprintId = signal<number | undefined>(undefined);
  protected reportData?: ExecutionReportData;
  protected dataSource = new MatTableDataSource<Execution>([]);
  protected displayedColumns = ['testCaseTitle', 'status', 'remarks', 'executedBy', 'executedAt'];

  constructor() {
    effect(() => {
      const sprints = this.sprintService.sprints();
      const active = this.sprintService.activeSprint();
      if (sprints.length > 0 && !this.selectedSprintId()) {
        const id = active?.id || sprints[0].id;
        this.selectedSprintId.set(id);
        this.loadReport(id);
      }
    });
  }

  ngOnInit(): void {
    this.sprintService.loadSprints();
    this.tcService.loadTestCases();
  }

  protected onSprintChange(id: number | undefined): void {
    this.selectedSprintId.set(id);
    this.loadReport(id);
  }

  protected getTestCaseTitle(testCaseId: number): string {
    const tc = this.tcService.testCases().find(t => t.id === testCaseId);
    return tc ? tc.title : `TC-${testCaseId}`;
  }

  private loadReport(id?: number): void {
    this.reportService.getExecutionReport({ sprintId: id }).subscribe(res => {
      this.reportData = res;
      this.dataSource.data = res.executions || [];
    });
  }

  protected printReport(): void {
    window.print();
  }

  protected exportCSV(): void {
    if (!this.reportData || !this.reportData.executions) return;

    let csv = 'Test Case Title,Run Status,Remarks,Executed By,Executed At\n';
    this.reportData.executions.forEach(e => {
      csv += `"${this.getTestCaseTitle(e.testCaseId).replace(/"/g, '""')}",${e.status},"${(e.remarks || '').replace(/"/g, '""')}",${e.executedBy || 'System'},${e.executedAt || ''}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Execution_Report_Sprint_${this.selectedSprintId()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
