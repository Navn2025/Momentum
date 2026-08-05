import axios from "axios"

import { tokenStorage } from "@/features/auth/lib/token-storage"

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
  withCredentials: false,
})

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// Single in-flight refresh shared across concurrently-failing requests, so a
// burst of 401s doesn't fire a burst of refresh calls (each of which would
// rotate the refresh token and invalidate the others).
let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) return null

  try {
    const { data } = await axios.post<{ access_token: string; refresh_token: string }>(
      `${apiClient.defaults.baseURL}/auth/refresh`,
      { refresh_token: refreshToken }
    )
    tokenStorage.setTokens(data.access_token, data.refresh_token)
    return data.access_token
  } catch {
    return null
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isAuthEndpoint = Boolean(originalRequest?.url?.includes("/auth/"))

    if (error.response?.status !== 401 || isAuthEndpoint || !originalRequest || originalRequest._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null
    })
    const newAccessToken = await refreshPromise

    if (!newAccessToken) {
      tokenStorage.clear()
      window.location.assign("/login")
      return Promise.reject(error)
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
    return apiClient(originalRequest)
  }
)
