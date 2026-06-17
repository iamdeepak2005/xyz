// ============================================================================
// User Model
// ============================================================================

export interface User {
  id?: number;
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
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}
