import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { Sprint } from '@core/models';

export interface SprintFormDialogData {
  sprint?: Sprint;
}

@Component({
  selector: 'app-sprint-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatCheckboxModule,
    MatButtonModule
  ],
  templateUrl: './sprint-form-dialog.component.html',
  styleUrls: ['./sprint-form-dialog.component.scss']
})
export class SprintFormDialogComponent implements OnInit {
  protected sprintForm!: FormGroup;
  protected isEditMode = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<SprintFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SprintFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.sprint;
    this.initForm();
  }

  private initForm(): void {
    const sprint = this.data?.sprint;
    this.sprintForm = this.fb.group({
      name: [sprint?.name || '', [Validators.required, Validators.minLength(2)]],
      goal: [sprint?.goal || ''],
      startDate: [sprint?.startDate ? new Date(sprint.startDate) : '', Validators.required],
      endDate: [sprint?.endDate ? new Date(sprint.endDate) : '', Validators.required],
      isClosed: [sprint?.isClosed || false]
    }, {
      validators: this.dateRangeValidator
    });
  }

  private dateRangeValidator(g: FormGroup) {
    const start = g.get('startDate')?.value;
    const end = g.get('endDate')?.value;
    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      return endDate >= startDate ? null : { dateRangeInvalid: true };
    }
    return null;
  }

  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onSave(): void {
    if (this.sprintForm.invalid) return;

    const formVal = this.sprintForm.value;

    // Format dates to ISO String (YYYY-MM-DDTHH:mm:ss)
    const formatDate = (date: any) => {
      if (!date) return '';
      const d = new Date(date);
      return d.toISOString();
    };

    const payload: any = {
      name: formVal.name,
      goal: formVal.goal || null,
      startDate: formatDate(formVal.startDate),
      endDate: formatDate(formVal.endDate),
    };

    // Include isClosed only for updates
    if (this.isEditMode) {
      payload.isClosed = formVal.isClosed;
    }

    this.dialogRef.close(payload);
  }
}
