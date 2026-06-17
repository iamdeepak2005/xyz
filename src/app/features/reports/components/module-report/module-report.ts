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
import { ModuleReportData, ModuleHealth } from '@core/models';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-module-report',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatFormFieldModule, MatTableModule,
    LoadingSkeletonComponent
  ],
  templateUrl: './module-report.component.html',
  styleUrls: ['./module-report.component.scss']
})
export class ModuleReportComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  protected readonly reportService = inject(ReportService);

  protected selectedSprintId = signal<number | undefined>(undefined);
  protected reportData?: ModuleReportData;
  protected dataSource = new MatTableDataSource<ModuleHealth>([]);
  protected displayedColumns = [
    'moduleName', 'totalTestCases', 'executedCount', 'passCount', 'failCount', 'defectCount', 'coveragePercent', 'healthScore'
  ];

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

  protected onSprintChange(id: number | undefined): void {
    this.selectedSprintId.set(id);
    this.loadReport(id);
  }

  private loadReport(id?: number): void {
    this.reportService.getModuleReport(id).subscribe(res => {
      this.reportData = res;
      this.dataSource.data = res.modules || [];
    });
  }

  protected getHealthClass(score: number): string {
    if (score >= 80) return 'good';
    if (score >= 50) return 'fair';
    return 'poor';
  }

  protected printReport(): void {
    window.print();
  }

  protected exportCSV(): void {
    if (!this.reportData || !this.reportData.modules) return;

    let csv = 'Module Name,Total Tests,Executed,Passed,Failed,Defects,Coverage,Health Score\n';
    this.reportData.modules.forEach(m => {
      csv += `"${m.moduleName}",${m.totalTestCases},${m.executedCount},${m.passCount},${m.failCount},${m.defectCount},${m.coveragePercent}%,${m.healthScore}%\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Module_Health_Report_Sprint_${this.selectedSprintId()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
