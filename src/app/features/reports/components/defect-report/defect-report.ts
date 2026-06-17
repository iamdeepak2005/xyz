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
import { DefectReportData, Defect } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';
import { SeverityChipComponent } from '@shared/components/severity-chip/severity-chip';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-defect-report',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatSelectModule, MatFormFieldModule, MatTableModule,
    StatusBadgeComponent, SeverityChipComponent, LoadingSkeletonComponent
  ],
  templateUrl: './defect-report.component.html',
  styleUrls: ['./defect-report.component.scss']
})
export class DefectReportComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  protected readonly reportService = inject(ReportService);

  protected selectedSprintId = signal<number | undefined>(undefined);
  protected selectedSeverity = signal<string | undefined>(undefined);
  protected reportData?: DefectReportData;
  protected dataSource = new MatTableDataSource<Defect>([]);
  protected displayedColumns = ['defectNumber', 'title', 'severity', 'status', 'createdAt'];

  constructor() {
    effect(() => {
      const sprints = this.sprintService.sprints();
      const active = this.sprintService.activeSprint();
      if (sprints.length > 0 && !this.selectedSprintId()) {
        const id = active?.id || sprints[0].id;
        this.selectedSprintId.set(id);
        this.loadReport();
      }
    });
  }

  ngOnInit(): void {
    this.sprintService.loadSprints();
  }

  protected onSprintChange(id: number | undefined): void {
    this.selectedSprintId.set(id);
    this.loadReport();
  }

  protected onSeverityChange(sev: string | undefined): void {
    this.selectedSeverity.set(sev);
    this.loadReport();
  }

  private loadReport(): void {
    const filters = {
      sprintId: this.selectedSprintId(),
      severity: this.selectedSeverity() ? [this.selectedSeverity()!] : undefined
    };

    this.reportService.getDefectReport(filters).subscribe(res => {
      this.reportData = res;
      this.dataSource.data = res.defects || [];
    });
  }

  protected printReport(): void {
    window.print();
  }

  protected exportCSV(): void {
    if (!this.reportData || !this.reportData.defects) return;

    let csv = 'Defect Number,Title,Severity,Status,Logged Date\n';
    this.reportData.defects.forEach(d => {
      csv += `${d.defectNumber},"${d.title.replace(/"/g, '""')}",${d.severity},${d.status},${d.createdAt}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Defects_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
