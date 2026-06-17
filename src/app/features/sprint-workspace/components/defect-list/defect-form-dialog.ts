import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { Defect, DefectSeverity, DefectStatus } from '@core/models';

export interface DefectFormDialogData {
  defect?: Defect;
  testExecutionId?: number;    // linked execution (was `executionId`)
  title?: string;
  description?: string;
}

@Component({
  selector: 'app-defect-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule
  ],
  templateUrl: './defect-form-dialog.component.html',
  styleUrls: ['./defect-form-dialog.component.scss']
})
export class DefectFormDialogComponent implements OnInit {
  protected defectForm!: FormGroup;
  protected isEditMode = false;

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
      testExecutionId: [d?.testExecutionId || this.data?.testExecutionId || null]
    });

    if (this.isEditMode) {
      this.defectForm.addControl('status', this.fb.control(d?.status || 'Open' as DefectStatus, Validators.required));
    }
  }

  protected onSave(): void {
    if (this.defectForm.invalid) return;
    this.dialogRef.close(this.defectForm.value);
  }
}
