import { Component, Inject, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Sprint, SprintEditData } from '@core/models';
import { SprintService } from '@core/services/sprint.service';
import { WorkspaceService } from '@core/services/workspace.service';
import { ModuleService } from '@core/services/module.service';
import { FeatureService } from '@core/services/feature.service';
import { SprintModuleService } from '@core/services/sprint-module.service';
import { SprintFeatureService } from '@core/services/sprint-feature.service';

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
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './sprint-form-dialog.component.html',
  styleUrls: ['./sprint-form-dialog.component.scss']
})
export class SprintFormDialogComponent implements OnInit {
  protected readonly workspaceService = inject(WorkspaceService);
  protected readonly moduleService = inject(ModuleService);
  protected readonly featureService = inject(FeatureService);
  private readonly sprintService = inject(SprintService);
  private readonly sprintModuleService = inject(SprintModuleService);
  private readonly sprintFeatureService = inject(SprintFeatureService);

  protected sprintForm!: FormGroup;
  protected isEditMode = false;
  protected isPreloading = signal(false);

  // Assignment state
  protected selectedModuleIds = signal<number[]>([]);
  protected selectedFeatureIds = signal<number[]>([]);

  // Already-assigned IDs for edit mode (to compute adds/removes)
  private initialModuleIds: number[] = [];
  private initialFeatureIds: number[] = [];

  // Features available = only those belonging to selected modules
  protected readonly availableFeatures = computed(() => {
    const moduleIds = this.selectedModuleIds();
    return this.featureService.features().filter(f => moduleIds.includes(f.moduleId));
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<SprintFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SprintFormDialogData
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.sprint;
    this.initForm();

    // Load workspace members for dropdowns
    this.workspaceService.loadMembers();
    // Load all modules and features for the selector
    this.moduleService.loadModules();
    this.featureService.loadFeatures();

    // In edit mode, fetch full sprint data for preload and load existing assignments
    if (this.isEditMode && this.data.sprint) {
      const sprintId = this.data.sprint.id;
      this.isPreloading.set(true);

      // Load sprint modules/features
      this.sprintModuleService.loadBySprintId(sprintId);
      this.sprintFeatureService.loadBySprintId(sprintId);

      this.sprintService.loadSprintById(sprintId).subscribe({
        next: (editData: SprintEditData) => {
          this.sprintForm.patchValue({
            name: editData.name,
            goal: editData.goal || '',
            leadId: editData.leadId,
            memberIds: editData.memberIds || []
          });

          // Wait a tick for assignments to be fetched, then seed selections
          setTimeout(() => {
            const assignedModuleIds = this.sprintModuleService.sprintModules().map(sm => sm.moduleId);
            const assignedFeatureIds = this.sprintFeatureService.sprintFeatures().map(sf => sf.featureId);
            this.selectedModuleIds.set([...assignedModuleIds]);
            this.selectedFeatureIds.set([...assignedFeatureIds]);
            this.initialModuleIds = [...assignedModuleIds];
            this.initialFeatureIds = [...assignedFeatureIds];
            this.isPreloading.set(false);
          }, 400);
        },
        error: () => {
          this.isPreloading.set(false);
        }
      });
    }
  }

  private initForm(): void {
    const sprint = this.data?.sprint;
    this.sprintForm = this.fb.group({
      name: [sprint?.name || '', [Validators.required, Validators.minLength(2)]],
      goal: [sprint?.goal || ''],
      startDate: [sprint?.startDate ? new Date(sprint.startDate) : '', Validators.required],
      endDate: [sprint?.endDate ? new Date(sprint.endDate) : '', Validators.required],
      isClosed: [sprint?.isClosed || false],
      leadId: [sprint?.leadId || '', Validators.required],
      memberIds: [[] as number[]]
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

  protected onModuleSelectionChange(moduleIds: number[]): void {
    this.selectedModuleIds.set(moduleIds);
    // Remove any selected features whose module is no longer selected
    const currentFeatures = this.selectedFeatureIds();
    const validFeatures = currentFeatures.filter(fId => {
      const feature = this.featureService.features().find(f => f.id === fId);
      return feature && moduleIds.includes(feature.moduleId);
    });
    this.selectedFeatureIds.set(validFeatures);

    // Automatically map/select memberIds from these modules
    const currentMemberIds: number[] = this.sprintForm.get('memberIds')?.value || [];
    const allModuleMemberIds = new Set<number>();
    moduleIds.forEach(mId => {
      const membersStr = localStorage.getItem(`module_members_${mId}`);
      if (membersStr) {
        const mIds: number[] = JSON.parse(membersStr);
        mIds.forEach(id => allModuleMemberIds.add(id));
      }
    });

    const mergedMemberIds = Array.from(new Set([...currentMemberIds, ...allModuleMemberIds]));
    this.sprintForm.patchValue({ memberIds: mergedMemberIds });
  }

  protected onFeatureSelectionChange(featureIds: number[]): void {
    this.selectedFeatureIds.set(featureIds);
  }

  protected getModuleName(moduleId: number): string {
    const mod = this.moduleService.modules().find(m => m.id === moduleId);
    return mod ? mod.name : `Module ${moduleId}`;
  }

  protected getFeatureModuleName(featureId: number): string {
    const feature = this.featureService.features().find(f => f.id === featureId);
    if (!feature) return '';
    const mod = this.moduleService.modules().find(m => m.id === feature.moduleId);
    return mod ? mod.name : '';
  }

  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onSave(): void {
    if (this.sprintForm.invalid) return;

    const formVal = this.sprintForm.value;

    // Format dates to ISO String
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
      leadId: formVal.leadId,
      memberIds: formVal.memberIds || [],
    };

    // Include isClosed only for updates
    if (this.isEditMode) {
      payload.isClosed = formVal.isClosed;
    }

    // Attach assignment data for the parent component to process
    payload._moduleIds = this.selectedModuleIds();
    payload._featureIds = this.selectedFeatureIds();
    payload._initialModuleIds = this.initialModuleIds;
    payload._initialFeatureIds = this.initialFeatureIds;

    this.dialogRef.close(payload);
  }
}
