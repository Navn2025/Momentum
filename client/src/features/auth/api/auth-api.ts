import { apiClient } from "@/shared/lib/api-client"

import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  TokenResponse,
  UpdateProfilePayload,
  User,
} from "../types/auth.types"

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse>("/auth/register", payload).then((res) => res.data),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>("/auth/login", payload).then((res) => res.data),

  refresh: (refreshToken: string) =>
    apiClient
      .post<TokenResponse>("/auth/refresh", { refresh_token: refreshToken })
      .then((res) => res.data),

  logout: (refreshToken: string) => apiClient.post("/auth/logout", { refresh_token: refreshToken }),

  me: () => apiClient.get<User>("/users/me").then((res) => res.data),

  updateProfile: (payload: UpdateProfilePayload) =>
    apiClient.patch<User>("/users/me", payload).then((res) => res.data),

  forgotPassword: (email: string) => apiClient.post("/auth/forgot-password", { email }),

  resetPassword: (token: string, newPassword: string) =>
    apiClient.post("/auth/reset-password", { token, new_password: newPassword }),
}
