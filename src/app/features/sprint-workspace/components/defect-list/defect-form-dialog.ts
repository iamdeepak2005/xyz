import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Defect, DefectSeverity, DefectStatus } from '@core/models';
import { DefectService } from '@core/services/defect.service';
import { WorkspaceService } from '@core/services/workspace.service';

export interface DefectFormDialogData {
  defect?: Defect;
  testExecutionId?: number;    // linked execution
  title?: string;
  description?: string;
}

@Component({
  selector: 'app-defect-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './defect-form-dialog.component.html',
  styleUrls: ['./defect-form-dialog.component.scss']
})
export class DefectFormDialogComponent implements OnInit {
  protected readonly workspaceService = inject(WorkspaceService);
  private readonly defectService = inject(DefectService);

  protected defectForm!: FormGroup;
  protected isEditMode = false;
  protected isPreloading = signal(false);

  constructor(
    private readonly fb: FormBuilder,
    public readonly dialogRef: MatDialogRef<DefectFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DefectFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.defect;

    const d = this.data?.defect;
    this.defectForm = this.fb.group({
      title: [d?.title || this.data?.title || '', [Validators.required, Validators.minLength(5)]],
      description: [d?.description || this.data?.description || ''],
      severity: [d?.severity || 'Medium' as DefectSeverity],
      assignedToUserId: [d?.assignedToUserId || null],
      testExecutionId: [d?.testExecutionId || this.data?.testExecutionId || null]
    });

    if (this.isEditMode) {
      this.defectForm.addControl('status', this.fb.control(d?.status || 'Open' as DefectStatus, Validators.required));
    }

    // Load workspace members for developer dropdown
    this.workspaceService.loadMembers();

    // In edit mode, preload full defect data
    if (this.isEditMode && d) {
      this.isPreloading.set(true);
      this.defectService.loadDefectById(d.id).subscribe({
        next: (defect: Defect) => {
          this.defectForm.patchValue({
            title: defect.title,
            description: defect.description || '',
            severity: defect.severity,
            assignedToUserId: defect.assignedToUserId || null
          });
          if (this.defectForm.get('status')) {
            this.defectForm.get('status')?.setValue(defect.status);
          }
          this.isPreloading.set(false);
        },
        error: () => {
          this.isPreloading.set(false);
        }
      });
    }
  }

  protected onSave(): void {
    if (this.defectForm.invalid) return;
    this.dialogRef.close(this.defectForm.value);
  }
}
