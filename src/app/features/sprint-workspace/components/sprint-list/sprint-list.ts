import { Component, OnInit, ViewChild, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';

import { SprintService } from '@core/services/sprint.service';
import { Sprint } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components/confirm-dialog/confirm-dialog';
import { SprintFormDialogComponent, SprintFormDialogData } from './sprint-form-dialog';

@Component({
  selector: 'app-sprint-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
    PageHeaderComponent,
    SearchInputComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    LoadingSkeletonComponent
  ],
  templateUrl: './sprint-list.component.html',
  styleUrls: ['./sprint-list.component.scss']
})
export class SprintListComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns: string[] = ['name', 'startDate', 'endDate', 'status', 'actions'];
  protected dataSource = new MatTableDataSource<Sprint>([]);

  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  @ViewChild(MatSort) set sort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  constructor() {
    // React to signal data changes and update data source
    effect(() => {
      this.dataSource.data = this.sprintService.sprints();
    });
  }

  ngOnInit(): void {
    this.sprintService.loadSprints();
  }

  protected onSearchChange(query: string): void {
    this.dataSource.filter = query.trim().toLowerCase();
  }

  protected openCreateDialog(): void {
    const dialogRef = this.dialog.open<SprintFormDialogComponent, SprintFormDialogData, any>(
      SprintFormDialogComponent,
      {
        width: '500px',
        disableClose: true
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.sprintService.createSprint(result);
      }
    });
  }

  protected openEditDialog(sprint: Sprint): void {
    const dialogRef = this.dialog.open<SprintFormDialogComponent, SprintFormDialogData, any>(
      SprintFormDialogComponent,
      {
        width: '500px',
        disableClose: true,
        data: { sprint }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.sprintService.updateSprint(sprint.id, result);
      }
    });
  }

  protected deleteSprint(sprint: Sprint): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '420px',
        data: {
          title: 'Delete Sprint',
          message: `Are you sure you want to delete "${sprint.name}"? All associated modules, features, and test cases will be affected. This action cannot be undone.`,
          confirmText: 'Delete',
          cancelText: 'Cancel',
          type: 'warn'
        }
      }
    );

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.sprintService.deleteSprint(sprint.id);
      }
    });
  }
}
