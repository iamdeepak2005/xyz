import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FeatureService } from '@core/services/feature.service';
import { TestCase, TestCasePriority } from '@core/models';

export interface TestCaseFormDialogData {
  testCase?: TestCase;
  featureId?: number;
}

@Component({
  selector: 'app-test-case-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule
  ],
  templateUrl: './test-case-form-dialog.component.html',
  styleUrls: ['./test-case-form-dialog.component.scss']
})
export class TestCaseFormDialogComponent implements OnInit {
  protected readonly featureService = inject(FeatureService);
  protected tcForm!: FormGroup;
  protected isEditMode = false;

  constructor(
    private readonly fb: FormBuilder,
    public readonly dialogRef: MatDialogRef<TestCaseFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TestCaseFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.testCase;
    if (this.featureService.features().length === 0) this.featureService.loadFeatures();
    const tc = this.data?.testCase;
    this.tcForm = this.fb.group({
      featureId: [tc?.featureId || this.data?.featureId || '', Validators.required],
      title: [tc?.title || '', [Validators.required, Validators.minLength(3)]],
      preconditions: [tc?.preconditions || ''],
      steps: [tc?.steps || '', Validators.required],
      expectedResult: [tc?.expectedResult || '', Validators.required],
      priority: [tc?.priority || 'Medium' as TestCasePriority]
    });
  }

  protected onSave(): void {
    if (this.tcForm.invalid) return;
    this.dialogRef.close(this.tcForm.value);
  }
}
