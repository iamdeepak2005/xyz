import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Module, ModuleEditData, WorkspaceMember } from '@core/models';
import { ModuleService } from '@core/services/module.service';
import { WorkspaceService } from '@core/services/workspace.service';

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
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './module-form-dialog.component.html',
  styleUrls: ['./module-form-dialog.component.scss']
})
export class ModuleFormDialogComponent implements OnInit {
  protected readonly workspaceService = inject(WorkspaceService);
  private readonly moduleService = inject(ModuleService);

  protected moduleForm!: FormGroup;
  protected isEditMode = false;
  protected isPreloading = signal(false);

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<ModuleFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ModuleFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.module;
    this.initForm();

    // Load workspace members for dropdowns
    this.workspaceService.loadMembers();

    // In edit mode, fetch full module data for preload
    if (this.isEditMode && this.data.module) {
      this.isPreloading.set(true);
      this.moduleService.loadModuleById(this.data.module.id).subscribe({
        next: (editData: ModuleEditData) => {
          this.moduleForm.patchValue({
            name: editData.name,
            description: editData.description || '',
            ownerId: editData.ownerId,
            memberIds: editData.memberIds || []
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
    const module = this.data?.module;

    this.moduleForm = this.fb.group({
      name: [module?.name || '', [Validators.required, Validators.minLength(2)]],
      description: [module?.description || ''],
      ownerId: [module?.ownerId || '', Validators.required],
      memberIds: [[] as number[]]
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
