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

import { FeatureService } from '@core/services/feature.service';
import { ModuleService } from '@core/services/module.service';
import { Feature } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components/confirm-dialog/confirm-dialog';
import { FeatureFormDialogComponent, FeatureFormDialogData } from './feature-form-dialog';

@Component({
  selector: 'app-feature-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatTooltipModule, MatDialogModule, MatSelectModule, MatFormFieldModule,
    PageHeaderComponent, SearchInputComponent, EmptyStateComponent, LoadingSkeletonComponent
  ],
  templateUrl: './feature-list.component.html',
  styleUrls: ['./feature-list.component.scss']
})
export class FeatureListComponent implements OnInit {
  protected readonly featureService = inject(FeatureService);
  protected readonly moduleService = inject(ModuleService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns = ['name', 'description', 'moduleName', 'actions'];
  protected dataSource = new MatTableDataSource<Feature>([]);
  protected selectedModuleId = signal<number | undefined>(undefined);

  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { if (p) this.dataSource.paginator = p; }
  @ViewChild(MatSort) set sort(s: MatSort) { if (s) this.dataSource.sort = s; }

  constructor() {
    effect(() => { this.dataSource.data = this.featureService.features(); });
  }

  ngOnInit(): void {
    this.moduleService.loadModules();
    this.featureService.loadFeatures();
  }

  protected onSearchChange(q: string): void {
    this.dataSource.filter = q.trim().toLowerCase();
  }

  protected onModuleFilterChange(moduleId: number | undefined): void {
    this.selectedModuleId.set(moduleId);
    this.featureService.loadFeatures(moduleId);
  }

  protected openCreateDialog(): void {
    const ref = this.dialog.open(FeatureFormDialogComponent, {
      width: '500px', disableClose: true,
      data: { moduleId: this.selectedModuleId() } as FeatureFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) this.featureService.createFeature(r, () => this.featureService.loadFeatures(this.selectedModuleId()));
    });
  }

  protected openEditDialog(feature: Feature): void {
    const ref = this.dialog.open(FeatureFormDialogComponent, {
      width: '500px', disableClose: true,
      data: { feature } as FeatureFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) this.featureService.updateFeature(feature.id, r, () => this.featureService.loadFeatures(this.selectedModuleId()));
    });
  }

  protected deleteFeature(feature: Feature): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: { title: 'Delete Feature', message: `Delete "${feature.name}"? Associated test cases will be affected.`, confirmText: 'Delete', type: 'warn' } as ConfirmDialogData
    });
    ref.afterClosed().subscribe(ok => { if (ok) this.featureService.deleteFeature(feature.id); });
  }
}