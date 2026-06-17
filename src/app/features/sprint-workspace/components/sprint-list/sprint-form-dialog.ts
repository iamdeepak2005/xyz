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
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Sprint } from '@core/models';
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
    MatChipsModule,
    MatIconModule,
    MatDividerModule
  ],
  templateUrl: './sprint-form-dialog.component.html',
  styleUrls: ['./sprint-form-dialog.component.scss']
})
export class SprintFormDialogComponent implements OnInit {
  protected readonly moduleService = inject(ModuleService);
  protected readonly featureService = inject(FeatureService);
  private readonly sprintModuleService = inject(SprintModuleService);
  private readonly sprintFeatureService = inject(SprintFeatureService);

  protected sprintForm!: FormGroup;
  protected isEditMode = false;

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

    // Load all modules and features for the selector
    this.moduleService.loadModules();
    this.featureService.loadFeatures();

    // In edit mode, load existing assignments
    if (this.isEditMode && this.data.sprint) {
      const sprintId = this.data.sprint.id;

      this.sprintModuleService.loadBySprintId(sprintId);
      this.sprintFeatureService.loadBySprintId(sprintId);

      // Wait a tick for data to load, then seed selections
      setTimeout(() => {
        const assignedModuleIds = this.sprintModuleService.sprintModules().map(sm => sm.moduleId);
        const assignedFeatureIds = this.sprintFeatureService.sprintFeatures().map(sf => sf.featureId);
        this.selectedModuleIds.set([...assignedModuleIds]);
        this.selectedFeatureIds.set([...assignedFeatureIds]);
        this.initialModuleIds = [...assignedModuleIds];
        this.initialFeatureIds = [...assignedFeatureIds];
      }, 800);
    }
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

  protected onModuleSelectionChange(moduleIds: number[]): void {
    this.selectedModuleIds.set(moduleIds);
    // Remove any selected features whose module is no longer selected
    const currentFeatures = this.selectedFeatureIds();
    const validFeatures = currentFeatures.filter(fId => {
      const feature = this.featureService.features().find(f => f.id === fId);
      return feature && moduleIds.includes(feature.moduleId);
    });
    this.selectedFeatureIds.set(validFeatures);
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
