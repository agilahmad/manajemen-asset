'use client'

import React from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Dropdown, DropdownHeader, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

const ProfileDropdown = () => {
  const router = useRouter()
  const { user, roles, logout } = useAuth()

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
          <div className={`avatar avatar-sm rounded-circle ${getAvatarColor(user?.namaLengkap)} me-lg-2 d-inline-flex align-items-center justify-content-center`}>
            <span className="avatar-title rounded-circle text-white fw-semibold">
              {getInitials(user?.namaLengkap || user?.username)}
            </span>
          </div>
          <span className="d-lg-flex flex-column gap-1 d-none">
            <h5 className="my-0">{user?.namaLengkap || user?.username || 'User'}</h5>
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