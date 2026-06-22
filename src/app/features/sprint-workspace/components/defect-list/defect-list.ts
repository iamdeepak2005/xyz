import { Component, OnInit, ViewChild, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatMenuModule } from '@angular/material/menu';

import { DefectService } from '@core/services/defect.service';
import { WorkspaceService } from '@core/services/workspace.service';
import { Defect, DefectStatus } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';
import { SeverityChipComponent } from '@shared/components/severity-chip/severity-chip';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { DefectFormDialogComponent, DefectFormDialogData } from './defect-form-dialog';

@Component({
  selector: 'app-defect-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatTooltipModule, MatDialogModule, MatSelectModule, MatFormFieldModule, MatMenuModule,
    PageHeaderComponent, SearchInputComponent, EmptyStateComponent,
    StatusBadgeComponent, SeverityChipComponent, LoadingSkeletonComponent
  ],
  templateUrl: './defect-list.component.html',
  styleUrls: ['./defect-list.component.scss']
})
export class DefectListComponent implements OnInit {
  protected readonly defectService = inject(DefectService);
  protected readonly workspaceService = inject(WorkspaceService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns = ['defectNumber', 'title', 'severity', 'status', 'assignedToName', 'createdBy', 'createdAt', 'actions'];
  protected dataSource = new MatTableDataSource<Defect>([]);

  protected selectedSeverity = signal<string | undefined>(undefined);
  protected selectedStatus = signal<string | undefined>(undefined);

  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { if (p) this.dataSource.paginator = p; }
  @ViewChild(MatSort) set sort(s: MatSort) { if (s) this.dataSource.sort = s; }

  constructor() {
    effect(() => { this.dataSource.data = this.defectService.defects(); });
  }

  ngOnInit(): void {
    this.workspaceService.loadMembers();
    this.loadFilteredDefects();
  }

  private loadFilteredDefects(): void {
    const severity = this.selectedSeverity();
    const status = this.selectedStatus();

    if (status === 'Open') {
      // Use dedicated open defects endpoint
      this.defectService.loadOpenDefects();
    } else if (severity) {
      // Use dedicated severity endpoint
      this.defectService.loadDefectsBySeverity(severity);
    } else {
      // Load all defects
      this.defectService.loadDefects();
    }
  }

  protected onSearchChange(q: string): void {
    this.dataSource.filter = q.trim().toLowerCase();
  }

  protected onSeverityChange(severity: string | undefined): void {
    this.selectedSeverity.set(severity);
    this.loadFilteredDefects();
  }

  protected onStatusChange(status: string | undefined): void {
    this.selectedStatus.set(status);
    this.loadFilteredDefects();
  }

  protected openCreateDialog(): void {
    const ref = this.dialog.open(DefectFormDialogComponent, {
      width: '550px', disableClose: true,
      data: {} as DefectFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) {
        this.defectService.createDefect(r, () => this.loadFilteredDefects());
      }
    });
  }

  protected openEditDialog(defect: Defect): void {
    const ref = this.dialog.open(DefectFormDialogComponent, {
      width: '550px', disableClose: true,
      data: { defect } as DefectFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) {
        this.defectService.updateDefect(defect.id, r, () => this.loadFilteredDefects());
      }
    });
  }

  protected updateStatus(defect: Defect, status: DefectStatus): void {
    this.defectService.updateDefectStatus(defect.id, status, () => this.loadFilteredDefects());
  }
}