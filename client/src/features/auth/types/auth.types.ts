export interface User {
  id: string
  email: string
  full_name: string
  timezone: string
  avatar_url: string | null
  role: string
  is_verified: boolean
  created_at: string
}

export interface UpdateProfilePayload {
  full_name?: string
  timezone?: string
  avatar_url?: string | null
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface AuthResponse {
  user: User
  tokens: TokenResponse
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  full_name: string
}
