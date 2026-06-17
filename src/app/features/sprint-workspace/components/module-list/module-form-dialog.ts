import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { SprintService } from '@core/services/sprint.service';
import { Module } from '@core/models';

export interface ModuleFormDialogData {
  module?: Module;
  sprintId?: number; // Preselected sprint context if any
}

@Component({
  selector: 'app-module-form-dialog',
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
  templateUrl: './module-form-dialog.component.html',
  styleUrls: ['./module-form-dialog.component.scss']
})
export class ModuleFormDialogComponent implements OnInit {
  protected readonly sprintService = inject(SprintService);
  protected moduleForm!: FormGroup;
  protected isEditMode = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<ModuleFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ModuleFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.module;
    this.initForm();

    // Ensure sprints are loaded for the selector
    if (this.sprintService.sprints().length === 0) {
      this.sprintService.loadSprints();
    }
  }

  private initForm(): void {
    const module = this.data?.module;
    const initialSprintId = module?.sprintId || this.data?.sprintId || '';

    this.moduleForm = this.fb.group({
      sprintId: [initialSprintId, Validators.required],
      name: [module?.name || '', [Validators.required, Validators.minLength(2)]],
      description: [module?.description || '']
    });
  }

  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onSave(): void {
    if (this.moduleForm.invalid) return;
    this.dialogRef.close(this.moduleForm.value);
  }
}
