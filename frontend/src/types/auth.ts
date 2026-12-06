export interface UserRead {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

/** Safe fields from GET /api/v1/users?q=… (no password_hash). */
export interface UserSearchResult {
  id: string;
  email: string;
  name: string | null;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
