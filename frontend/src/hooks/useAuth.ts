// import { useEffect, useState } from 'react'
// import { useRouter, usePathname } from 'next/navigation'
// import { userApi } from '@/lib/api'

// export const useAuth = (requireAuth: boolean = true) => {
//   const router = useRouter()
//   const pathname = usePathname()
//   const [user, setUser] = useState<any>(null)
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     const token = localStorage.getItem('token')
//     const userStr = localStorage.getItem('user')
//     const rolesStr = localStorage.getItem('roles')
//     const permissionsStr = localStorage.getItem('permissions')

//     if (!token || !userStr) {
//       if (requireAuth && !pathname.startsWith('/auth/login')) {
//         router.push('/auth/login')
//       }
//       setLoading(false)
//       return
//     }

//     try {
//       const parsedUser = JSON.parse(userStr)
//       const roles = rolesStr ? JSON.parse(rolesStr) : []
//       const permissions = permissionsStr ? JSON.parse(permissionsStr) : []

//       const normalizedRoles = roles.map((r: any) =>
//         r?.role?.name || r?.name || r
//       )

//       const normalizedPermissions = permissions.map((p: any) =>
//         p?.name || p
//       )

//       setUser({
//         ...parsedUser,
//         roles: normalizedRoles,
//         permissions: normalizedPermissions
//       })
//     } catch {
//       localStorage.clear()
//       router.push('/auth/login')
//     }

//     setLoading(false)
//   }, [pathname])

//   const refreshUser = async () => {
//     try {
//       const userStr = localStorage.getItem('user')
//       if (!userStr) return

//       const parsedUser = JSON.parse(userStr)
//       const response = await userApi.getOne(parsedUser.id)
      
//       const updatedUser = response.data
//       localStorage.setItem('user', JSON.stringify(updatedUser))

//       const rolesStr = localStorage.getItem('roles')
//       const permissionsStr = localStorage.getItem('permissions')
//       const roles = rolesStr ? JSON.parse(rolesStr) : []
//       const permissions = permissionsStr ? JSON.parse(permissionsStr) : []

//       const normalizedRoles = roles.map((r: any) =>
//         r?.role?.name || r?.name || r
//       )

//       const normalizedPermissions = permissions.map((p: any) =>
//         p?.name || p
//       )

//       setUser({
//         ...updatedUser,
//         roles: normalizedRoles,
//         permissions: normalizedPermissions
//       })
//     } catch (error) {
//       console.error('Failed to refresh user:', error)
//     }
//   }

//   return {
//     user,
//     loading,
//     isAuthenticated: !!user,
//     hasRole: (role: string) => (user?.roles || []).includes(role),
//     hasAnyRole: (roles: string[]) =>
//       roles.some(r => (user?.roles || []).includes(r)),
//     hasPermission: (perm: string) =>
//       (user?.permissions || []).includes(perm),
//     hasAnyPermission: (perms: string[]) =>
//       perms.some(p => (user?.permissions || []).includes(p)),
//     refreshUser,
//     logout: () => {
//       localStorage.clear()
//       setUser(null)
//       router.push('/auth/login')
//     }
//   }
// }


'use client'

import { useContext } from 'react'
import { AuthContext } from '@/components/contexts/AuthContext'

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}