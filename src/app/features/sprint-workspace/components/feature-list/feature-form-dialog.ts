import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { ModuleService } from '@core/services/module.service';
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
    MatButtonModule
  ],
  templateUrl: './feature-form-dialog.component.html',
  styleUrls: ['./feature-form-dialog.component.scss']
})
export class FeatureFormDialogComponent implements OnInit {
  protected readonly moduleService = inject(ModuleService);
  protected featureForm!: FormGroup;
  protected isEditMode = false;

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
