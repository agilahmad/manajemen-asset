'use client'

import { useAuth } from '@/components/contexts/AuthContext'

interface CanProps {
  children: React.ReactNode
  permissions?: string[]
  roles?: string[]
  requireAll?: boolean
  fallback?: React.ReactNode
  bypassForSuperadmin?: boolean
}

const Can: React.FC<CanProps> = ({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
  fallback = null,
  bypassForSuperadmin = true,
}) => {
  const { hasAnyPermission, hasAnyRole, hasPermission, hasRole, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return fallback ? <>{fallback}</> : null
  }

  if (bypassForSuperadmin && hasRole('superadmin')) {
    return <>{children}</>
  }

  let hasAccess = true

  if (permissions.length > 0 && roles.length === 0) {
    if (requireAll) {
      hasAccess = permissions.every(p => hasPermission(p))
    } else {
      hasAccess = hasAnyPermission(permissions)
    }
  } else if (roles.length > 0 && permissions.length === 0) {
    if (requireAll) {
      hasAccess = roles.every(r => hasRole(r))
    } else {
      hasAccess = hasAnyRole(roles)
    }
  } else if (permissions.length > 0 && roles.length > 0) {
    const hasPermissionAccess = requireAll
      ? permissions.every(p => hasPermission(p))
      : hasAnyPermission(permissions)

    const hasRoleAccess = requireAll
      ? roles.every(r => hasRole(r))
      : hasAnyRole(roles)

    hasAccess = hasPermissionAccess || hasRoleAccess
  }

  if (!hasAccess) {
    return fallback ? <>{fallback}</> : null
  }

  return <>{children}</>
}

export default Can
