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
import { SprintReportData, ModuleBreakdown } from '@core/models';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-sprint-report',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatFormFieldModule, MatTableModule,
    LoadingSkeletonComponent
  ],
  templateUrl: './sprint-report.component.html',
  styleUrls: ['./sprint-report.component.scss']
})
export class SprintReportComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  protected readonly reportService = inject(ReportService);

  protected selectedSprintId = signal<number | undefined>(undefined);
  protected reportData?: SprintReportData;
  protected dataSource = new MatTableDataSource<ModuleBreakdown>([]);
  protected displayedColumns = ['moduleName', 'totalTestCases', 'passed', 'failed', 'coveragePercent'];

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
  }

  protected onSprintChange(id: number): void {
    this.selectedSprintId.set(id);
    this.loadReport(id);
  }

  private loadReport(id: number): void {
    this.reportService.getSprintReport(id).subscribe(res => {
      this.reportData = res;
      this.dataSource.data = res.modules || [];
    });
  }

  protected exportPDF(): void {
    window.print();
  }

  protected exportCSV(): void {
    if (!this.reportData || !this.reportData.modules) return;
    
    let csv = 'Module Name,Total Tests,Passed,Failed,Test Coverage\n';
    this.reportData.modules.forEach(m => {
      csv += `"${m.moduleName}",${m.totalTestCases},${m.passed},${m.failed},${m.coveragePercent}%\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Sprint_Report_Sprint_${this.selectedSprintId()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
