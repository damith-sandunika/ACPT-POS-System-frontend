import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '@/lib/constants'
import { queryClient } from '@/lib/queryClient'
import { authService } from '@/services/authService'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.TOKEN))
  const [user, setUser] = useState(readStoredUser)
  const [isInitializing, setIsInitializing] = useState(() => Boolean(localStorage.getItem(STORAGE_KEYS.TOKEN)))

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
    setToken(null)
    setUser(null)
    setIsInitializing(false)
    queryClient.clear()
  }, [])

  useEffect(() => {
    const onUnauthorized = () => clearSession()
    window.addEventListener('pos:unauthorized', onUnauthorized)
    return () => window.removeEventListener('pos:unauthorized', onUnauthorized)
  }, [clearSession])

  useEffect(() => {
    if (!token) {
      return
    }
    let cancelled = false
    authService
      .me()
      .then((me) => {
        if (!cancelled) {
          setUser(me)
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(me))
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession()
        }
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, clearSession])

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials)
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token)
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const hasRole = useCallback(
    (roles) => {
      if (!user?.role) return false
      if (Array.isArray(roles)) return roles.includes(user.role)
      return user.role === roles
    },
    [user]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isInitializing,
      login,
      logout,
      hasRole,
    }),
    [user, token, isInitializing, login, logout, hasRole]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
