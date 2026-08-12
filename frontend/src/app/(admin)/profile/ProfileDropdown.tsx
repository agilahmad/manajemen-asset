'use client'

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Dropdown, DropdownHeader, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { userApi } from '@/lib/api'

const ProfileDropdown = () => {
  const router = useRouter()
  const { user, roles, logout } = useAuth()
  const [currentUserData, setCurrentUserData] = useState<any>(null)

  useEffect(() => {
    if (user?.id) {
      loadCurrentUser()
    }
  }, [user?.id])

  const loadCurrentUser = async () => {
    if (!user?.id) return
    
    try {
      const response = await userApi.getOne(user.id)
      const userData = response.data.data || response.data || response
      setCurrentUserData(userData)
    } catch (error) {
      console.error('Error loading current user:', error)
    }
  }

  const handleLogout = () => {
    logout()
  }

  const getInitials = (name?: string) => {
    if (!name) return 'U'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const getAvatarColor = (name?: string) => {
    return 'bg-secondary'
  }

  const getUserRoleName = () => {
    return roles.join(', ') || 'User'
  }

  const displayUser = currentUserData || user

  return (
    <div className="topbar-item nav-user">
      <Dropdown>
        <DropdownToggle
          as={'a'}
          className="topbar-link drop-arrow-none px-2 cursor-pointer"
          data-bs-toggle="dropdown"
          data-bs-offset="0,19"
          type="button"
          aria-haspopup="false"
          aria-expanded="false"
        >
          <div className={`avatar avatar-sm rounded-circle ${getAvatarColor(displayUser?.namaLengkap)} me-lg-2 d-inline-flex align-items-center justify-content-center`}>
            <span className="avatar-title rounded-circle text-white fw-semibold">
              {getInitials(displayUser?.namaLengkap || displayUser?.username)}
            </span>
          </div>
          <span className="d-lg-flex flex-column gap-1 d-none">
            <h5 className="my-0">{displayUser?.namaLengkap || displayUser?.username || 'User'}</h5>
            <h6 className="my-0 fw-normal">{getUserRoleName()}</h6>
          </span>
          <IconifyIcon
            icon='tabler:chevron-down'
            className="d-none d-lg-block align-middle ms-2"
          />
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          <DropdownHeader className="noti-title">
            <h6 className="text-overflow m-0">Selamat Datang!</h6>
          </DropdownHeader>

          <DropdownItem as={Link} href="/profile">
            <IconifyIcon icon='tabler:user-hexagon' className="me-1 fs-17 align-middle" />
            <span className="align-middle">Profil Saya</span>
          </DropdownItem>

          <div className="dropdown-divider" />

          <DropdownItem onClick={handleLogout} className="text-danger">
            <IconifyIcon icon='tabler:logout' className="me-1 fs-17 align-middle" />
            <span className="align-middle">Keluar</span>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </div>
  )
}

export default ProfileDropdown