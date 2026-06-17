import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { SprintService } from '@core/services/sprint.service';

export interface AssignSprintDialogData {
  moduleName: string;
}

@Component({
  selector: 'app-assign-sprint-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <div class="assign-sprint-dialog">
      <h2 mat-dialog-title class="dialog-title">Assign to Sprint</h2>
      <mat-dialog-content class="dialog-content">
        <p>Assign module <strong>"{{ data.moduleName }}"</strong> to a sprint:</p>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Select Sprint</mat-label>
          <mat-select [(value)]="selectedSprintId" placeholder="Choose a sprint">
            @for (sprint of sprintService.sprints(); track sprint.id) {
              <mat-option [value]="sprint.id">{{ sprint.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions class="dialog-actions">
        <button mat-stroked-button (click)="onCancel()">Cancel</button>
        <button mat-flat-button color="primary" [disabled]="!selectedSprintId" (click)="onAssign()">
          Assign
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .assign-sprint-dialog { padding: 8px; }
    .dialog-title { margin-bottom: 8px; }
    .dialog-content { min-width: 320px; }
    .dialog-content p { margin-bottom: 16px; color: var(--mat-sys-on-surface-variant, rgba(0,0,0,0.6)); }
    .full-width { width: 100%; }
    .dialog-actions { justify-content: flex-end; gap: 8px; padding: 8px 16px 16px; }
  `]
})
export class AssignSprintDialogComponent {
  protected readonly sprintService = inject(SprintService);
  protected selectedSprintId: number | null = null;

  constructor(
    private readonly dialogRef: MatDialogRef<AssignSprintDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AssignSprintDialogData
  ) {
    // Ensure sprints are loaded
    if (this.sprintService.sprints().length === 0) {
      this.sprintService.loadSprints();
    }
  }

  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onAssign(): void {
    this.dialogRef.close(this.selectedSprintId);
  }
}
