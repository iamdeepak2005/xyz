import { Component, Inject, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FeatureService } from '@core/services/feature.service';
import { ModuleService } from '@core/services/module.service';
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
  protected readonly moduleService = inject(ModuleService);
  protected tcForm!: FormGroup;
  protected isEditMode = false;

  // Track the selected feature's ID and parent module name reactively
  protected readonly selectedFeatureId = signal<number | null>(null);

  protected readonly selectedModuleName = computed(() => {
    const featureId = this.selectedFeatureId();
    if (!featureId) return '';
    const feature = this.featureService.features().find(f => f.id === featureId);
    if (!feature) return '';
    const mod = this.moduleService.modules().find(m => m.id === feature.moduleId);
    return mod ? mod.name : `Module ${feature.moduleId}`;
  });

  constructor(
    private readonly fb: FormBuilder,
    public readonly dialogRef: MatDialogRef<TestCaseFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TestCaseFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.testCase;
    if (this.featureService.features().length === 0) this.featureService.loadFeatures();
    if (this.moduleService.modules().length === 0) this.moduleService.loadModules();

    const tc = this.data?.testCase;
    this.tcForm = this.fb.group({
      featureId: [tc?.featureId || this.data?.featureId || '', Validators.required],
      title: [tc?.title || '', [Validators.required, Validators.minLength(3)]],
      preconditions: [tc?.preconditions || ''],
      steps: [tc?.steps || '', Validators.required],
      expectedResult: [tc?.expectedResult || '', Validators.required],
      priority: [tc?.priority || 'Medium' as TestCasePriority]
    });

    // Set initial feature ID if pre-selected
    const initialFeatureId = tc?.featureId || this.data?.featureId;
    if (initialFeatureId) {
      this.selectedFeatureId.set(initialFeatureId);
    }
  }

  protected onFeatureChange(featureId: number): void {
    this.selectedFeatureId.set(featureId);
  }

  protected onSave(): void {
    if (this.tcForm.invalid) return;
    this.dialogRef.close(this.tcForm.value);
  }
}
