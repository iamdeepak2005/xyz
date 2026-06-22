// ============================================================================
// User Model
// ============================================================================

export interface User {
  id?: number;
  userId?: number;
  fullName: string;
  email: string;
  role?: string;
  createdAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Backend returns a flat response: { token, email, fullName }
export interface LoginResponse {
  token: string;
  email: string;
  fullName: string;
  userId?: number;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// ============================================================================
// Workspace Models
// ============================================================================

export interface Workspace {
  id: number;
  name: string;
  description?: string;
}

export interface WorkspaceMember {
  id: number;
  userId: number;
  name: string;
  email: string;
  role: string;
}

export type WorkspaceRole = 'Admin' | 'Tester' | 'Developer' | 'Viewer';

export interface AddWorkspaceMemberDto {
  email: string;
  role: string;
}

export interface CreateWorkspaceDto {
  name: string;
  description?: string;
}
