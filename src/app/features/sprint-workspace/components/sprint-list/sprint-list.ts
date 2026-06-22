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
import { MatChipsModule } from '@angular/material/chips';

import { SprintService } from '@core/services/sprint.service';
import { WorkspaceService } from '@core/services/workspace.service';
import { SprintModuleService } from '@core/services/sprint-module.service';
import { SprintFeatureService } from '@core/services/sprint-feature.service';
import { Sprint, CreateSprintModuleDto, CreateSprintFeatureDto } from '@core/models';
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
    MatChipsModule,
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
  protected readonly workspaceService = inject(WorkspaceService);
  private readonly sprintModuleService = inject(SprintModuleService);
  private readonly sprintFeatureService = inject(SprintFeatureService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns: string[] = ['name', 'leadName', 'members', 'startDate', 'endDate', 'status', 'actions'];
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
    this.workspaceService.loadMembers();
    this.sprintService.loadSprints();
  }

  protected onSearchChange(query: string): void {
    this.dataSource.filter = query.trim().toLowerCase();
  }

  protected openCreateDialog(): void {
    const dialogRef = this.dialog.open<SprintFormDialogComponent, SprintFormDialogData, any>(
      SprintFormDialogComponent,
      {
        width: '550px',
        disableClose: true
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const moduleIds: number[] = result._moduleIds || [];
        const featureIds: number[] = result._featureIds || [];

        // Clean up internal keys before sending to API
        delete result._moduleIds;
        delete result._featureIds;
        delete result._initialModuleIds;
        delete result._initialFeatureIds;

        this.sprintService.createSprint(result, (newSprint) => {
          if (newSprint) {
            this.assignModulesAndFeatures(newSprint.id, moduleIds, featureIds);
          }
          this.sprintService.loadSprints();
        });
      }
    });
  }

  protected openEditDialog(sprint: Sprint): void {
    const dialogRef = this.dialog.open<SprintFormDialogComponent, SprintFormDialogData, any>(
      SprintFormDialogComponent,
      {
        width: '550px',
        disableClose: true,
        data: { sprint }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const newModuleIds: number[] = result._moduleIds || [];
        const newFeatureIds: number[] = result._featureIds || [];
        const initialModuleIds: number[] = result._initialModuleIds || [];
        const initialFeatureIds: number[] = result._initialFeatureIds || [];

        // Clean up internal keys
        delete result._moduleIds;
        delete result._featureIds;
        delete result._initialModuleIds;
        delete result._initialFeatureIds;

        this.sprintService.updateSprint(sprint.id, result, () => {
          // Process assignment diffs
          this.processAssignmentDiffs(
            sprint.id,
            initialModuleIds, newModuleIds,
            initialFeatureIds, newFeatureIds
          );
          this.sprintService.loadSprints();
        });
      }
    });
  }

  private assignModulesAndFeatures(sprintId: number, moduleIds: number[], featureIds: number[]): void {
    // Assign modules
    moduleIds.forEach(moduleId => {
      const dto: CreateSprintModuleDto = { sprintId, moduleId };
      this.sprintModuleService.assign(dto);
    });

    // Assign features
    featureIds.forEach(featureId => {
      const dto: CreateSprintFeatureDto = { sprintId, featureId };
      this.sprintFeatureService.assign(dto);
    });
  }

  private processAssignmentDiffs(
    sprintId: number,
    oldModuleIds: number[], newModuleIds: number[],
    oldFeatureIds: number[], newFeatureIds: number[]
  ): void {
    // Modules to add
    const modulesToAdd = newModuleIds.filter(id => !oldModuleIds.includes(id));
    // Modules to remove
    const modulesToRemove = oldModuleIds.filter(id => !newModuleIds.includes(id));
    // Features to add
    const featuresToAdd = newFeatureIds.filter(id => !oldFeatureIds.includes(id));
    // Features to remove
    const featuresToRemove = oldFeatureIds.filter(id => !newFeatureIds.includes(id));

    // Add new modules
    modulesToAdd.forEach(moduleId => {
      this.sprintModuleService.assign({ sprintId, moduleId });
    });

    // Remove unselected modules
    const currentSprintModules = this.sprintModuleService.sprintModules();
    modulesToRemove.forEach(moduleId => {
      const mapping = currentSprintModules.find(sm => sm.moduleId === moduleId);
      if (mapping) {
        this.sprintModuleService.remove(mapping.id);
      }
    });

    // Add new features
    featuresToAdd.forEach(featureId => {
      this.sprintFeatureService.assign({ sprintId, featureId });
    });

    // Remove unselected features
    const currentSprintFeatures = this.sprintFeatureService.sprintFeatures();
    featuresToRemove.forEach(featureId => {
      const mapping = currentSprintFeatures.find(sf => sf.featureId === featureId);
      if (mapping) {
        this.sprintFeatureService.remove(mapping.id);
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
