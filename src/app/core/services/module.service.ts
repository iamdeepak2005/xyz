import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Module, ModuleEditData, CreateModuleDto, UpdateModuleDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from '@core/auth/auth.service';
import { WorkspaceService } from '@core/services/workspace.service';

@Injectable({ providedIn: 'root' })
export class ModuleService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);

  // State signals
  private readonly _rawModules = signal<Module[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly modules = computed(() => {
    const raw = this._rawModules();
    const allMembers = this.workspaceService.members();
    
    return raw.map(m => {
      const ownerIdStr = localStorage.getItem(`module_owner_${m.id}`);
      const membersStr = localStorage.getItem(`module_members_${m.id}`);
      
      const ownerId = ownerIdStr ? Number(ownerIdStr) : undefined;
      const memberIds: number[] = membersStr ? JSON.parse(membersStr) : [];
      
      const owner = allMembers.find(member => member.userId === ownerId);
      const ownerName = owner ? owner.name : (ownerId ? `User ${ownerId}` : undefined);
      
      const mappedMembers = memberIds.map(mId => {
        const found = allMembers.find(member => member.userId === mId);
        return {
          userId: mId,
          name: found ? found.name : `User ${mId}`
        };
      });
      
      return {
        ...m,
        ownerId,
        ownerName,
        members: mappedMembers
      };
    });
  });

  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  private getWorkspaceId(): number {
    return this.auth.workspaceId() || 0;
  }

  loadModules(): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    const url = `${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BASE(wsId)}`;

    this.http.get<Module[]>(url).pipe(
      tap(modules => {
        this._rawModules.set(modules);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load modules';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Load single module for edit preload */
  loadModuleById(id: number): Observable<ModuleEditData> {
    const wsId = this.getWorkspaceId();
    return this.http.get<ModuleEditData>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_ID(id, wsId)}`
    ).pipe(
      tap(editData => {
        // Overlay local fields
        const ownerIdStr = localStorage.getItem(`module_owner_${id}`);
        const membersStr = localStorage.getItem(`module_members_${id}`);
        if (ownerIdStr) editData.ownerId = Number(ownerIdStr);
        if (membersStr) editData.memberIds = JSON.parse(membersStr);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load module details';
        this.notification.error(msg);
        throw error;
      })
    );
  }

  createModule(dto: CreateModuleDto, callback?: () => void): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    // Only send name and description to backend to avoid binding/unknown field issues
    const backendPayload = { name: dto.name, description: dto.description };

    this.http.post<Module>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BASE(wsId)}`, backendPayload).pipe(
      tap(newModule => {
        // Save ownerId and memberIds locally using the newly created module's ID
        if (dto.ownerId) {
          localStorage.setItem(`module_owner_${newModule.id}`, dto.ownerId.toString());
        }
        if (dto.memberIds) {
          localStorage.setItem(`module_members_${newModule.id}`, JSON.stringify(dto.memberIds));
        }

        this._rawModules.update(modules => [...modules, newModule]);
        this.notification.success('Module created successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateModule(id: number, dto: UpdateModuleDto, callback?: () => void): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    // Only send name and description to backend
    const backendPayload = { name: dto.name, description: dto.description };

    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_ID(id, wsId)}`, backendPayload).pipe(
      tap(() => {
        // Save ownerId and memberIds locally
        if (dto.ownerId !== undefined) {
          if (dto.ownerId === null) {
            localStorage.removeItem(`module_owner_${id}`);
          } else {
            localStorage.setItem(`module_owner_${id}`, dto.ownerId.toString());
          }
        }
        if (dto.memberIds !== undefined) {
          if (dto.memberIds === null) {
            localStorage.removeItem(`module_members_${id}`);
          } else {
            localStorage.setItem(`module_members_${id}`, JSON.stringify(dto.memberIds));
          }
        }

        this.notification.success('Module updated successfully');
        this.loadModules(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteModule(id: number): void {
    this._isLoading.set(true);
    const wsId = this.getWorkspaceId();
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_ID(id, wsId)}`).pipe(
      tap(() => {
        // Clean up local storage on delete
        localStorage.removeItem(`module_owner_${id}`);
        localStorage.removeItem(`module_members_${id}`);

        this._rawModules.update(modules => modules.filter(m => m.id !== id));
        this.notification.success('Module deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
