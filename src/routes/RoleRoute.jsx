import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function RoleRoute({ roles, children }) {
  const { hasRole } = useAuth()

  if (!hasRole(roles)) {
    return <Navigate to="/403" replace />
  }

  return children ?? <Outlet />
}
