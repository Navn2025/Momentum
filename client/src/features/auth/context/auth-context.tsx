import { createContext, useContext, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { authApi } from "../api/auth-api"
import { tokenStorage } from "../lib/token-storage"
import type { LoginPayload, RegisterPayload, UpdateProfilePayload, User } from "../types/auth.types"

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const queryClient = useQueryClient()

  useEffect(() => {
    async function hydrate() {
      if (!tokenStorage.getAccessToken()) {
        setIsLoading(false)
        return
      }
      try {
        setUser(await authApi.me())
      } catch {
        tokenStorage.clear()
      } finally {
        setIsLoading(false)
      }
    }
    void hydrate()
  }, [])

  const login = async (payload: LoginPayload) => {
    const response = await authApi.login(payload)
    tokenStorage.setTokens(response.tokens.access_token, response.tokens.refresh_token)
    setUser(response.user)
  }

  const register = async (payload: RegisterPayload) => {
    const response = await authApi.register(payload)
    tokenStorage.setTokens(response.tokens.access_token, response.tokens.refresh_token)
    setUser(response.user)
  }

  const logout = async () => {
    const refreshToken = tokenStorage.getRefreshToken()
    tokenStorage.clear()
    setUser(null)
    queryClient.clear()
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => {})
    }
  }

  const updateProfile = async (payload: UpdateProfilePayload) => {
    setUser(await authApi.updateProfile(payload))
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: user !== null, isLoading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
