import { Component, OnInit, ViewChild, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelectionModel } from '@angular/cdk/collections';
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
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';

import { TestCaseService } from '@core/services/test-case.service';
import { ExecutionService } from '@core/services/execution.service';
import { SprintService } from '@core/services/sprint.service';
import { ExecuteTestCaseDto, ExecutionStatus } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header/page-header';
import { SearchInputComponent } from '@shared/components/search-input/search-input';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { LoadingSkeletonComponent } from '@shared/components/loading-skeleton/loading-skeleton';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components/confirm-dialog/confirm-dialog';
import { DefectFormDialogComponent, DefectFormDialogData } from '../defect-list/defect-form-dialog';
import { DefectService } from '@core/services/defect.service';
import { ExecutionHistoryDialogComponent } from './execution-history-dialog/execution-history-dialog.component';

export interface ExecutionRow {
  testCaseId: number;      // numeric id from TestCase
  testCaseCode: string;    // string code like "TC-001"
  title: string;
  expectedResult: string;
  steps: string;
  preconditions?: string;
  executionId?: number;
  status: ExecutionStatus;
  remarks: string;
  executedBy?: string;
  executedAt?: string;
}

@Component({
  selector: 'app-execution-panel',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatTooltipModule, MatDialogModule, MatSelectModule, MatFormFieldModule,
    MatInputModule, MatCheckboxModule,
    PageHeaderComponent, SearchInputComponent, EmptyStateComponent, LoadingSkeletonComponent
  ],
  templateUrl: './execution-panel.component.html',
  styleUrls: ['./execution-panel.component.scss']
})
export class ExecutionPanelComponent implements OnInit {
  protected readonly tcService = inject(TestCaseService);
  protected readonly executionService = inject(ExecutionService);
  protected readonly sprintService = inject(SprintService);
  protected readonly defectService = inject(DefectService);
  private readonly dialog = inject(MatDialog);

  protected displayedColumns = ['select', 'testCaseCode', 'title', 'status', 'remarks', 'executedBy', 'executedAt', 'actions'];
  protected dataSource = new MatTableDataSource<ExecutionRow>([]);
  protected selection = new SelectionModel<ExecutionRow>(true, []);

  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { if (p) this.dataSource.paginator = p; }
  @ViewChild(MatSort) set sort(s: MatSort) { if (s) this.dataSource.sort = s; }

  constructor() {
    effect(() => {
      this.syncRows();
    });
  }

  ngOnInit(): void {
    this.sprintService.loadSprints();
    this.tcService.loadTestCases();
    this.executionService.loadExecutions();
  }

  private syncRows(): void {
    const tcs = this.tcService.testCases();
    const execs = this.executionService.executions();

    const rows: ExecutionRow[] = tcs.map(tc => {
      const exec = execs.find(e => e.testCaseId === tc.id);
      return {
        testCaseId: tc.id,
        testCaseCode: tc.testCaseId,   // string code like "TC-001"
        title: tc.title,
        expectedResult: tc.expectedResult,
        steps: tc.steps,
        preconditions: tc.preconditions,
        executionId: exec?.id,
        status: exec?.status || 'Not Executed',
        remarks: exec?.remarks || '',
        executedBy: exec?.executedBy,
        executedAt: exec?.executedAt
      };
    });

    this.dataSource.data = rows;
  }

  protected isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  protected toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource.data);
  }

  protected onSearchChange(q: string): void {
    this.dataSource.filter = q.trim().toLowerCase();
  }

  protected onStatusChange(row: ExecutionRow, status: ExecutionStatus): void {
    const dto: ExecuteTestCaseDto = {
      testCaseId: row.testCaseId,
      status: status,
      remarks: row.remarks || '',
    };

    this.executionService.executeTestCase(dto, () => {
      this.executionService.loadExecutions();
      if (status === 'Failed') {
        this.promptDefectCreation(row);
      }
    });
  }

  protected onRemarksBlur(row: ExecutionRow): void {
    if (row.status === 'Not Executed') return;

    const dto: ExecuteTestCaseDto = {
      testCaseId: row.testCaseId,
      status: row.status,
      remarks: row.remarks,
    };

    this.executionService.executeTestCase(dto, () => {
      this.executionService.loadExecutions();
    });
  }

  protected promptDefectCreation(row: ExecutionRow): void {
    const confirmRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Log Defect?',
        message: `Test Case "${row.testCaseCode}: ${row.title}" failed. Would you like to log a defect for this failure?`,
        confirmText: 'Log Defect',
        cancelText: 'Skip',
        type: 'warn'
      } as ConfirmDialogData
    });

    confirmRef.afterClosed().subscribe(confirm => {
      if (confirm) {
        this.dialog.open(DefectFormDialogComponent, {
          width: '550px',
          disableClose: true,
          data: {
            testExecutionId: row.executionId,
            title: `Failed Test: ${row.title}`,
            description: `Test Case failed during execution.\n\nPreconditions:\n${row.preconditions || 'None'}\n\nSteps:\n${row.steps}\n\nExpected Result:\n${row.expectedResult}\n\nRemarks:\n${row.remarks || 'None'}`
          } as DefectFormDialogData
        }).afterClosed().subscribe(res => {
          if (res) {
            this.defectService.createDefect(res);
          }
        });
      }
    });
  }

  protected bulkUpdateStatus(status: ExecutionStatus): void {
    const selected = this.selection.selected;
    if (selected.length === 0) return;

    let processedCount = 0;
    const total = selected.length;

    selected.forEach(row => {
      const dto: ExecuteTestCaseDto = {
        testCaseId: row.testCaseId,
        status: status,
        remarks: row.remarks || `Bulk executed as ${status}`,
      };

      this.executionService.executeTestCase(dto, () => {
        processedCount++;
        if (processedCount === total) {
          this.selection.clear();
          this.executionService.loadExecutions();
        }
      });
    });
  }

  protected viewHistory(row: ExecutionRow): void {
    this.dialog.open(ExecutionHistoryDialogComponent, {
      width: '500px',
      data: { testCaseId: row.testCaseId }
    });
  }
}