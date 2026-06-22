import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';

import { AuthService } from '@core/auth/auth.service';
import { LoadingService } from '@core/services/loading.service';
import { Workspace } from '@core/models';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatMenuModule,
    MatBadgeModule,
    MatProgressBarModule,
    MatDividerModule,
    MatExpansionModule,
    MatTooltipModule,
  ],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent {
  protected readonly auth = inject(AuthService);
  protected readonly loading = inject(LoadingService);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly dialog = inject(MatDialog);

  protected readonly isMobile = signal(false);
  protected readonly sidebarCollapsed = signal(false);
  protected readonly workspaceExpanded = signal(true);

  constructor() {
    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .subscribe(result => this.isMobile.set(result.matches));
  }

  protected toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  protected switchWorkspace(): void {
    // Load workspaces and open selector
    this.auth.loadWorkspaces();
    // Small delay to allow workspaces to load
    setTimeout(() => {
      const workspaces = this.auth.workspaces();
      if (workspaces.length > 0) {
        import('@shared/components/workspace-selector-dialog/workspace-selector-dialog').then(m => {
          const dialogRef = this.dialog.open(m.WorkspaceSelectorDialogComponent, {
            width: '500px',
            data: { workspaces }
          });

          dialogRef.afterClosed().subscribe((selected: Workspace | null) => {
            if (selected) {
              this.auth.setWorkspace(selected.id, selected.name);
              // Reload the current page to reflect workspace change
              window.location.reload();
            }
          });
        });
      }
    }, 500);
  }
}
