import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Workspace } from '@core/models';

export interface WorkspaceSelectorDialogData {
  workspaces: Workspace[];
}

@Component({
  selector: 'app-workspace-selector-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  templateUrl: './workspace-selector-dialog.component.html',
  styleUrls: ['./workspace-selector-dialog.component.scss']
})
export class WorkspaceSelectorDialogComponent {
  constructor(
    private readonly dialogRef: MatDialogRef<WorkspaceSelectorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WorkspaceSelectorDialogData
  ) {}

  protected selectWorkspace(workspace: Workspace): void {
    this.dialogRef.close(workspace);
  }
}
