'use client'

import { useAuth } from '@/components/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface PermissionGuardProps {
  children: React.ReactNode
  permissions?: string[]
  roles?: string[]
  requireAll?: boolean
  fallback?: React.ReactNode
  bypassForSuperadmin?: boolean
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
  fallback = null,
  bypassForSuperadmin = true,
}) => {
  const auth = useAuth()
  const { hasAnyPermission, hasAnyRole, hasPermission, hasRole, isAuthenticated, isLoading, user } = auth
  
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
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
    if (fallback) {
      return <>{fallback}</>
    }
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <h3 className="text-danger mb-3">Access Denied</h3>
          <p className="text-muted">You don't have permission to access this page.</p>
          <button 
            className="btn btn-primary mt-3"
            onClick={() => router.push('/dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default PermissionGuard