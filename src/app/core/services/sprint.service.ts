import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Sprint, SprintEditData, CreateSprintDto, UpdateSprintDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from '@core/auth/auth.service';
import { WorkspaceService } from '@core/services/workspace.service';

@Injectable({ providedIn: 'root' })
export class SprintService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);

  // State signals
  private readonly _rawSprints = signal<Sprint[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly sprints = computed(() => {
    const raw = this._rawSprints();
    const allMembers = this.workspaceService.members();
    
    return raw.map(s => {
      const leadIdStr = localStorage.getItem(`sprint_lead_${s.id}`);
      const membersStr = localStorage.getItem(`sprint_members_${s.id}`);
      
      const leadId = leadIdStr ? Number(leadIdStr) : undefined;
      const memberIds: number[] = membersStr ? JSON.parse(membersStr) : [];
      
      const lead = allMembers.find(member => member.userId === leadId);
      const leadName = lead ? lead.name : (leadId ? `User ${leadId}` : undefined);
      
      const mappedMembers = memberIds.map(mId => {
        const found = allMembers.find(member => member.userId === mId);
        return {
          userId: mId,
          name: found ? found.name : `User ${mId}`
        };
      });
      
      return {
        ...s,
        leadId,
        leadName,
        members: mappedMembers
      };
    });
  });

  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly activeSprint = computed(() =>
    this.sprints().find(s => !s.isClosed) || null
  );

  private getWorkspaceId(): number {
    return this.auth.workspaceId() || 0;
  }

  loadSprints(): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    this.http.get<Sprint[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BASE(wsId)}`).pipe(
      tap(sprints => {
        this._rawSprints.set(sprints);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load sprints';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Load single sprint for edit preload */
  loadSprintById(id: number): Observable<SprintEditData> {
    const wsId = this.getWorkspaceId();
    return this.http.get<SprintEditData>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BY_ID(id, wsId)}`
    ).pipe(
      tap(editData => {
        // Overlay local fields
        const leadIdStr = localStorage.getItem(`sprint_lead_${id}`);
        const membersStr = localStorage.getItem(`sprint_members_${id}`);
        if (leadIdStr) editData.leadId = Number(leadIdStr);
        if (membersStr) editData.memberIds = JSON.parse(membersStr);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load sprint details';
        this.notification.error(msg);
        throw error;
      })
    );
  }

  createSprint(dto: CreateSprintDto, callback?: (newSprint: Sprint) => void): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    // Exclude leadId and memberIds from backend payload
    const backendPayload = {
      name: dto.name,
      goal: dto.goal,
      startDate: dto.startDate,
      endDate: dto.endDate
    };

    this.http.post<Sprint>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BASE(wsId)}`, backendPayload).pipe(
      tap(newSprint => {
        // Save leadId and memberIds locally using the newly created sprint's ID
        if (dto.leadId) {
          localStorage.setItem(`sprint_lead_${newSprint.id}`, dto.leadId.toString());
        }
        if (dto.memberIds) {
          localStorage.setItem(`sprint_members_${newSprint.id}`, JSON.stringify(dto.memberIds));
        }

        this._rawSprints.update(sprints => [...sprints, newSprint]);
        this.notification.success('Sprint created successfully');
        if (callback) callback(newSprint);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateSprint(id: number, dto: UpdateSprintDto, callback?: () => void): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    // Exclude leadId and memberIds from backend payload
    const backendPayload = {
      name: dto.name,
      goal: dto.goal,
      startDate: dto.startDate,
      endDate: dto.endDate,
      isClosed: dto.isClosed
    };

    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BY_ID(id, wsId)}`, backendPayload).pipe(
      tap(() => {
        // Save leadId and memberIds locally
        if (dto.leadId !== undefined) {
          if (dto.leadId === null) {
            localStorage.removeItem(`sprint_lead_${id}`);
          } else {
            localStorage.setItem(`sprint_lead_${id}`, dto.leadId.toString());
          }
        }
        if (dto.memberIds !== undefined) {
          if (dto.memberIds === null) {
            localStorage.removeItem(`sprint_members_${id}`);
          } else {
            localStorage.setItem(`sprint_members_${id}`, JSON.stringify(dto.memberIds));
          }
        }

        this.notification.success('Sprint updated successfully');
        this.loadSprints(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteSprint(id: number): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BY_ID(id, wsId)}`).pipe(
      tap(() => {
        // Clean up local storage on delete
        localStorage.removeItem(`sprint_lead_${id}`);
        localStorage.removeItem(`sprint_members_${id}`);

        this._rawSprints.update(sprints => sprints.filter(s => s.id !== id));
        this.notification.success('Sprint deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
