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
import { MatChipsModule } from '@angular/material/chips';

import { ModuleService } from '@core/services/module.service';
import { SprintService } from '@core/services/sprint.service';
import { SprintModuleService } from '@core/services/sprint-module.service';
import { WorkspaceService } from '@core/services/workspace.service';
import { Module, CreateSprintModuleDto } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components/confirm-dialog/confirm-dialog';
import { ModuleFormDialogComponent, ModuleFormDialogData } from './module-form-dialog';
import { AssignSprintDialogComponent, AssignSprintDialogData } from './assign-sprint-dialog';

@Component({
  selector: 'app-module-list',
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
    MatSelectModule,
    MatFormFieldModule,
    MatChipsModule,
    PageHeaderComponent,
    SearchInputComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent
  ],
  templateUrl: './module-list.component.html',
  styleUrls: ['./module-list.component.scss']
})
export class ModuleListComponent implements OnInit {
  protected readonly moduleService = inject(ModuleService);
  protected readonly sprintService = inject(SprintService);
  protected readonly sprintModuleService = inject(SprintModuleService);
  protected readonly workspaceService = inject(WorkspaceService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns: string[] = ['name', 'description', 'ownerName', 'members', 'actions'];
  protected dataSource = new MatTableDataSource<Module>([]);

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
    // React to modules signal state change
    effect(() => {
      this.dataSource.data = this.moduleService.modules();
    });
  }

  ngOnInit(): void {
    // Load workspace members
    this.workspaceService.loadMembers();
    // Load sprints for assignment dialog
    this.sprintService.loadSprints();
    // Load all modules (workspace-scoped on backend)
    this.moduleService.loadModules();
  }

  protected onSearchChange(query: string): void {
    this.dataSource.filter = query.trim().toLowerCase();
  }

  protected openCreateDialog(): void {
    const dialogRef = this.dialog.open<ModuleFormDialogComponent, ModuleFormDialogData, any>(
      ModuleFormDialogComponent,
      {
        width: '500px',
        disableClose: true,
        data: {}
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.moduleService.createModule(result, () => {
          this.moduleService.loadModules();
        });
      }
    });
  }

  protected openEditDialog(module: Module): void {
    const dialogRef = this.dialog.open<ModuleFormDialogComponent, ModuleFormDialogData, any>(
      ModuleFormDialogComponent,
      {
        width: '500px',
        disableClose: true,
        data: { module }
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.moduleService.updateModule(module.id, result, () => {
          this.moduleService.loadModules();
        });
      }
    });
  }

  protected assignToSprint(module: Module): void {
    const dialogRef = this.dialog.open<AssignSprintDialogComponent, AssignSprintDialogData, number>(
      AssignSprintDialogComponent,
      {
        width: '420px',
        data: { moduleName: module.name }
      }
    );

    dialogRef.afterClosed().subscribe(sprintId => {
      if (sprintId) {
        const dto: CreateSprintModuleDto = {
          sprintId,
          moduleId: module.id
        };
        this.sprintModuleService.assign(dto);
      }
    });
  }

  protected deleteModule(module: Module): void {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '420px',
        data: {
          title: 'Delete Module',
          message: `Are you sure you want to delete the module "${module.name}"? All associated features and test cases will be affected. This action cannot be undone.`,
          confirmText: 'Delete',
          cancelText: 'Cancel',
          type: 'warn'
        }
      }
    );

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.moduleService.deleteModule(module.id);
      }
    });
  }

  protected getMemberNames(module: Module): string {
    if (!module.members || module.members.length === 0) return '—';
    return module.members.map(m => m.name).join(', ');
  }
}