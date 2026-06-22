import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ModuleService } from '@core/services/module.service';
import { FeatureService } from '@core/services/feature.service';
import { Feature } from '@core/models';

export interface FeatureFormDialogData {
  feature?: Feature;
  moduleId?: number;
}

@Component({
  selector: 'app-feature-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './feature-form-dialog.component.html',
  styleUrls: ['./feature-form-dialog.component.scss']
})
export class FeatureFormDialogComponent implements OnInit {
  protected readonly moduleService = inject(ModuleService);
  private readonly featureService = inject(FeatureService);

  protected featureForm!: FormGroup;
  protected isEditMode = false;
  protected isPreloading = signal(false);

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<FeatureFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FeatureFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.feature;
    this.initForm();
    if (this.moduleService.modules().length === 0) {
      this.moduleService.loadModules();
    }

    // In edit mode, fetch full feature data for preload
    if (this.isEditMode && this.data.feature) {
      this.isPreloading.set(true);
      this.featureService.loadFeatureById(this.data.feature.id).subscribe({
        next: (feature: Feature) => {
          this.featureForm.patchValue({
            moduleId: feature.moduleId,
            name: feature.name,
            description: feature.description || ''
          });
          this.isPreloading.set(false);
        },
        error: () => {
          this.isPreloading.set(false);
        }
      });
    }
  }

  private initForm(): void {
    const feature = this.data?.feature;
    this.featureForm = this.fb.group({
      moduleId: [feature?.moduleId || this.data?.moduleId || '', Validators.required],
      name: [feature?.name || '', [Validators.required, Validators.minLength(2)]],
      description: [feature?.description || '']
    });
  }

  protected onCancel(): void { this.dialogRef.close(); }

  protected onSave(): void {
    if (this.featureForm.invalid) return;
    this.dialogRef.close(this.featureForm.value);
  }
}
