import { Component, OnInit, ViewChild, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';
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

import { TestCaseService } from '@core/services/test-case.service';
import { FeatureService } from '@core/services/feature.service';
import { TestCase } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';
import { PriorityChipComponent } from '@shared/components/priority-chip/priority-chip';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components/confirm-dialog/confirm-dialog';
import { TestCaseFormDialogComponent, TestCaseFormDialogData } from './test-case-form-dialog';

@Component({
  selector: 'app-test-case-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatTooltipModule, MatDialogModule, MatSelectModule, MatFormFieldModule,
    PageHeaderComponent, SearchInputComponent, EmptyStateComponent,
    PriorityChipComponent, LoadingSkeletonComponent
  ],
  animations: [
    trigger('detailExpand', [
      state('collapsed,void', style({ height: '0px', minHeight: '0', display: 'none' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
  templateUrl: './test-case-list.html',
  styleUrls: ['./test-case-list.scss']
})
export class TestCaseListComponent implements OnInit {
  protected readonly tcService = inject(TestCaseService);
  protected readonly featureService = inject(FeatureService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns = ['expand', 'testCaseId', 'title', 'priority', 'featureName', 'actions'];
  protected dataSource = new MatTableDataSource<TestCase>([]);
  protected selectedFeatureId = signal<number | undefined>(undefined);
  protected expandedElement: TestCase | null = null;

  protected getFeatureName(featureId: number): string {
    const feature = this.featureService.features().find(f => f.id === featureId);
    return feature ? feature.name : `Feature ${featureId}`;
  }

  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { if (p) this.dataSource.paginator = p; }
  @ViewChild(MatSort) set sort(s: MatSort) { if (s) this.dataSource.sort = s; }

  constructor() {
    effect(() => { this.dataSource.data = this.tcService.testCases(); });
  }

  ngOnInit(): void {
    this.featureService.loadFeatures();
    this.tcService.loadTestCases();
  }

  protected onSearchChange(q: string): void {
    this.dataSource.filter = q.trim().toLowerCase();
  }

  protected onFeatureFilterChange(featureId: number | undefined): void {
    this.selectedFeatureId.set(featureId);
    this.tcService.loadTestCases(featureId);
  }

  protected openCreateDialog(): void {
    const ref = this.dialog.open(TestCaseFormDialogComponent, {
      width: '550px', disableClose: true,
      data: { featureId: this.selectedFeatureId() } as TestCaseFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) {
        this.tcService.createTestCase(r, () => this.tcService.loadTestCases(this.selectedFeatureId()));
      }
    });
  }

  protected openEditDialog(testCase: TestCase): void {
    const ref = this.dialog.open(TestCaseFormDialogComponent, {
      width: '550px', disableClose: true,
      data: { testCase } as TestCaseFormDialogData
    });
    ref.afterClosed().subscribe(r => {
      if (r) {
        this.tcService.updateTestCase(testCase.id, r, () => this.tcService.loadTestCases(this.selectedFeatureId()));
      }
    });
  }

  protected deleteTestCase(testCase: TestCase): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Delete Test Case',
        message: `Delete test case "${testCase.testCaseId}: ${testCase.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        type: 'warn'
      } as ConfirmDialogData
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) {
        this.tcService.deleteTestCase(testCase.id);
      }
    });
  }
}