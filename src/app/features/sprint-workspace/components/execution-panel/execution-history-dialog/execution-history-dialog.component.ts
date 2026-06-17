import { Component, OnInit, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { ExecutionService } from '@core/services/execution.service';
import { Execution } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge';

@Component({
  selector: 'app-execution-history-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, StatusBadgeComponent],
  templateUrl: './execution-history-dialog.component.html',
  styleUrls: ['./execution-history-dialog.component.scss']
})
export class ExecutionHistoryDialogComponent implements OnInit {
  private readonly executionService = inject(ExecutionService);
  protected history: Execution[] = [];
  protected isLoading = true;

  constructor(@Inject(MAT_DIALOG_DATA) public data: { testCaseId: number }) {}

  ngOnInit(): void {
    this.executionService.loadExecutionsByTestCase(this.data.testCaseId).subscribe(res => {
      this.history = res || [];
      this.isLoading = false;
    });
  }
}
