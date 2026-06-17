import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Module } from '@core/models';

export interface ModuleFormDialogData {
  module?: Module;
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
    MatButtonModule
  ],
  templateUrl: './module-form-dialog.component.html',
  styleUrls: ['./module-form-dialog.component.scss']
})
export class ModuleFormDialogComponent implements OnInit {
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
  }

  private initForm(): void {
    const module = this.data?.module;

    this.moduleForm = this.fb.group({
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
