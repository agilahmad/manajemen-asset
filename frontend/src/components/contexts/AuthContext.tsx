'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface User {
  id: string
  username: string
  email?: string
  namaLengkap?: string
  nip?: string
  jabatan?: string
  unitKerjaId?: string
  unitKerja?: any
  status?: string
  roles?: any[]
  permissions: string[]
}

interface AuthContextType {
  user: User | null
  permissions: string[]
  roles: string[]
  isAuthenticated: boolean
  loading: boolean
  hasPermission: (permission: string) => boolean
  hasRole: (role: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
  hasAnyRole: (roles: string[]) => boolean
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export { AuthContext }

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [permissions, setPermissions] = useState<string[]>([])
  const [roles, setRoles] = useState<string[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  const router = useRouter()
  const pathname = usePathname()

  const loadUserData = () => {
    if (typeof window === 'undefined') return

    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    const storedRoles = localStorage.getItem('roles')
    const storedPermissions = localStorage.getItem('permissions')

    if (!token || !storedUser) {
      setLoading(false)
      return
    }

    try {
      const parsedUser = JSON.parse(storedUser)
      
      let finalRoles: string[] = []
      let finalPermissions: string[] = []

      if (storedRoles && storedRoles !== 'null') {
        const rawRoles = JSON.parse(storedRoles)
        finalRoles = (Array.isArray(rawRoles) ? rawRoles : []).map((r: any) => {
          const roleName = r?.role?.name || r?.name || (typeof r === 'string' ? r : '')
          return roleName
        }).filter(Boolean)
      } else if (parsedUser.roles) {
        finalRoles = Array.isArray(parsedUser.roles) 
          ? parsedUser.roles.map((r: any) => {
              const roleName = r?.role?.name || r?.name || (typeof r === 'string' ? r : '')
              return roleName
            }).filter(Boolean)
          : []
      }

      if (storedPermissions && storedPermissions !== 'null') {
        const rawPermissions = JSON.parse(storedPermissions)
        finalPermissions = (Array.isArray(rawPermissions) ? rawPermissions : []).map((p: any) =>
          typeof p === 'string' ? p : p.code || p.name || p
        )
      } else if (parsedUser.permissions) {
        finalPermissions = Array.isArray(parsedUser.permissions)
          ? parsedUser.permissions.map((p: any) => typeof p === 'string' ? p : p.code || p.name || p)
          : []
      }

      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          if (payload.roles && Array.isArray(payload.roles) && finalRoles.length === 0) {
            finalRoles = payload.roles
          }
          if (payload.permissions && Array.isArray(payload.permissions) && finalPermissions.length === 0) {
            finalPermissions = payload.permissions
          }
        } catch (e) {
          console.warn('Could not parse JWT token')
        }
      }

      const finalUser: User = {
        ...parsedUser,
        permissions: finalPermissions
      }

      setUser(finalUser)
      setRoles(finalRoles)
      setPermissions(finalPermissions)
      setIsAuthenticated(true)
    } catch (error) {
      console.error('Auth loading error:', error)
      clearAuth()
      router.push('/auth/login')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadUserData()
  }, [pathname])

  useEffect(() => {
    if (loading) return

    const publicPaths = ['/auth/login', '/auth/register', '/auth/recover-password']

    if (!isAuthenticated && !publicPaths.includes(pathname)) {
      router.push('/auth/login')
    }
  }, [loading, isAuthenticated, pathname, router])

  const clearAuth = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('permissions')
    localStorage.removeItem('roles')

    setUser(null)
    setPermissions([])
    setRoles([])
    setIsAuthenticated(false)
  }

  const logout = () => {
    clearAuth()
    router.push('/auth/login')
  }

  const refreshUser = async () => {
    loadUserData()
  }

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission)
  }

  const hasRole = (role: string): boolean => {
    return roles.includes(role)
  }

  const hasAnyPermission = (perms: string[]): boolean => {
    return perms.some(p => permissions.includes(p))
  }

  const hasAnyRole = (roleList: string[]): boolean => {
    return roleList.some(r => roles.includes(r))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        roles,
        isAuthenticated,
        loading,
        hasPermission,
        hasRole,
        hasAnyPermission,
        hasAnyRole,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}