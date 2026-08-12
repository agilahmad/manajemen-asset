'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardFooter, CardHeader, Modal, Form, Nav } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { userApi, activityLogApi, rolePermissionApi, unitKerjaApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

type ViewMode = 'list' | 'permissions' | 'activity'

interface Role {
    id: string
    name: string
    description?: string
}

interface User {
    id: string
    username: string
    email: string
    status: string
    nip: string
    namaLengkap: string
    jabatan?: string
    unitKerjaId: string
    unitKerja?: {
        id: string
        nama: string
    }
    noTelepon?: string
    lastLogin?: string
    createdAt: string
    roles?: {
        role: Role
    }[]
}

interface Permission {
    id: string
    code: string
    resource: string
    action: string
    description?: string
}

interface RolePermission {
    id: string
    roleId: string
    permissionId: string
    role: Role
    permission: Permission
}

interface ActivityLog {
    id: string
    action: string
    resource: string
    resourceId?: string
    description?: string
    ipAddress?: string
    createdAt: string
    user?: User
}

interface UnitKerja {
    id: string
    nama: string
}

const USERS_PER_PAGE = 10
const LOGS_PER_PAGE = 15

const UsersManagementCard = () => {
    const { showAlert } = useAlert()
    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [users, setUsers] = useState<User[]>([])
    const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([])
    const [availableRoles, setAvailableRoles] = useState<Role[]>([])
    const [unitKerjaList, setUnitKerjaList] = useState<UnitKerja[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterRole, setFilterRole] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<User | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [activitySearchTerm, setActivitySearchTerm] = useState('')
    const [filterAction, setFilterAction] = useState('')
    const [filterResource, setFilterResource] = useState('')

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        roleId: '',
        status: 'active',
        nip: '',
        namaLengkap: '',
        jabatan: '',
        unitKerjaId: '',
        noTelepon: '',
    })

    useEffect(() => {
        loadData()
        loadUnitKerja()
    }, [viewMode])

    const loadUnitKerja = async () => {
        try {
            const response = await unitKerjaApi.getAll()
            const rawData = response.data.data || response.data || response || []
            const units = Array.isArray(rawData) ? rawData : []
            setUnitKerjaList(units)
        } catch (error) {
            console.error('Error loading unit kerja:', error)
            setUnitKerjaList([])
        }
    }

    const loadData = async () => {
        await loadUsers()
        await loadRoles()
        if (viewMode === 'activity') {
            await loadActivityLogs()
        }
    }

    const loadUsers = async () => {
        setLoading(true)
        try {
            const res = await userApi.getAll()
            const rawData = res.data.data || res.data || res || []
            setUsers(Array.isArray(rawData) ? rawData : [])
        } catch (error) {
            console.error('Error loading users:', error)
            showAlert('error', 'Gagal memuat data pengguna')
            setUsers([])
        } finally {
            setLoading(false)
        }
    }

    const loadRoles = async () => {
        try {
            const res = await rolePermissionApi.getRoles()
            const rawData = res.data.data || res.data || res || []
            setAvailableRoles(Array.isArray(rawData) ? rawData : [])
        } catch (error) {
            console.error('Error loading roles:', error)
            setAvailableRoles([])
        }
    }

    const loadActivityLogs = async () => {
        setLoading(true)
        try {
            const res = await activityLogApi.getAll()
            const rawData = res.data.data || res.data || res || []
            setActivityLogs(Array.isArray(rawData) ? rawData : [])
        } catch (error) {
            console.error('Error loading activity logs:', error)
            showAlert('error', 'Gagal memuat log aktivitas')
            setActivityLogs([])
        } finally {
            setLoading(false)
        }
    }

    const loadRolePermissions = async (roleId: string) => {
        if (!roleId) {
            showAlert('warning', 'Role tidak valid')
            return
        }

        setLoading(true)
        try {
            console.log('Loading permissions for roleId:', roleId)
            const res = await rolePermissionApi.getByRole(roleId)
            const rawData = res.data.data || res.data || res || []
            console.log('Permissions response:', rawData)
            setRolePermissions(Array.isArray(rawData) ? rawData : [])
        } catch (error) {
            console.error('Error loading role permissions:', error)
            showAlert('error', 'Gagal memuat hak akses role')
            setRolePermissions([])
        } finally {
            setLoading(false)
        }
    }

    const getUserRoleId = (user: User): string => {
        return user.roles?.[0]?.role?.id || ''
    }

    const getRoleLabel = (user: User): string => {
        return user.roles?.[0]?.role?.name || 'No Role'
    }

    const handleOpenModal = (user?: User) => {
        if (user) {
            setEditMode(true)
            setSelectedUser(user)
            setFormData({
                username: user.username,
                email: user.email,
                password: '',
                roleId: user.roles?.[0]?.role?.id || '',
                status: user.status,
                nip: user.nip,
                namaLengkap: user.namaLengkap,
                jabatan: user.jabatan || '',
                unitKerjaId: user.unitKerjaId?.toString() || '',
                noTelepon: user.noTelepon || '',
            })
        } else {
            setEditMode(false)
            setSelectedUser(null)
            setFormData({
                username: '',
                email: '',
                password: '',
                roleId: '',
                status: 'active',
                nip: '',
                namaLengkap: '',
                jabatan: '',
                unitKerjaId: '',
                noTelepon: '',
            })
        }
        setModalOpen(true)
    }

    const handleCloseModal = () => {
        setModalOpen(false)
        setEditMode(false)
        setSelectedUser(null)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const payload: any = {
                username: formData.username,
                email: formData.email,
                roleId: formData.roleId,
                status: formData.status,
                nip: formData.nip,
                namaLengkap: formData.namaLengkap,
            }

            if (formData.jabatan) payload.jabatan = formData.jabatan
            if (formData.unitKerjaId) payload.unitKerjaId = formData.unitKerjaId
            if (formData.noTelepon) payload.noTelepon = formData.noTelepon

            if (editMode && selectedUser) {
                if (formData.password) payload.password = formData.password
                await userApi.update(selectedUser.id, payload)
                showAlert('success', 'Pengguna berhasil diperbarui')
            } else {
                payload.password = formData.password
                await userApi.create(payload)
                showAlert('success', 'Pengguna berhasil ditambahkan')
            }

            handleCloseModal()
            loadData()
        } catch (error: any) {
            const message = error.response?.data?.message || 'Gagal menyimpan data'
            showAlert('error', message)
        }
    }

    const handleDelete = async () => {
        if (!userToDelete) return

        try {
            await userApi.delete(userToDelete.id)
            showAlert('success', 'Pengguna berhasil dihapus')
            setDeleteConfirmOpen(false)
            setUserToDelete(null)
            loadData()
        } catch (error: any) {
            const message = error.response?.data?.message || 'Gagal menghapus pengguna'
            showAlert('error', message)
        }
    }

    const handleViewPermissions = async (user: User) => {
        setSelectedUser(user)
        setViewMode('permissions')
        const roleId = getUserRoleId(user)
        console.log('User:', user.namaLengkap, 'RoleId:', roleId)
        if (roleId) {
            await loadRolePermissions(roleId)
        } else {
            showAlert('warning', 'User tidak memiliki role')
        }
    }

    const getFilteredUsers = () => {
        let filtered = [...users]

        if (searchTerm) {
            const term = searchTerm.toLowerCase()
            filtered = filtered.filter(user =>
                user.username.toLowerCase().includes(term) ||
                user.email.toLowerCase().includes(term) ||
                user.namaLengkap.toLowerCase().includes(term) ||
                user.nip.toLowerCase().includes(term)
            )
        }

        if (filterRole) {
            filtered = filtered.filter(user => getUserRoleId(user) === filterRole)
        }

        if (filterStatus) {
            filtered = filtered.filter(user => user.status === filterStatus)
        }

        return filtered
    }

    const getFilteredLogs = () => {
        let filtered = [...activityLogs]

        if (activitySearchTerm) {
            const term = activitySearchTerm.toLowerCase()
            filtered = filtered.filter(log =>
                log.user?.namaLengkap.toLowerCase().includes(term) ||
                log.user?.username.toLowerCase().includes(term) ||
                log.description?.toLowerCase().includes(term) ||
                log.ipAddress?.toLowerCase().includes(term)
            )
        }

        if (filterAction) {
            filtered = filtered.filter(log => log.action === filterAction)
        }

        if (filterResource) {
            filtered = filtered.filter(log => log.resource === filterResource)
        }

        return filtered
    }

    const getActionBadgeClass = (action: string) => {
        const classes: Record<string, string> = {
            'CREATE': 'success',
            'UPDATE': 'primary',
            'DELETE': 'danger',
            'READ': 'info',
            'LOGIN': 'secondary',
            'LOGOUT': 'warning',
        }
        return classes[action] || 'secondary'
    }

    const organizePermissionsByResource = () => {
        const resourceMap: Record<string, {
            canCreate: boolean
            canRead: boolean
            canUpdate: boolean
            canDelete: boolean
            canExport: boolean
        }> = {}

        rolePermissions.forEach(rp => {
            const resource = rp.permission.resource
            const action = rp.permission.action.toUpperCase()

            if (!resourceMap[resource]) {
                resourceMap[resource] = {
                    canCreate: false,
                    canRead: false,
                    canUpdate: false,
                    canDelete: false,
                    canExport: false,
                }
            }

            if (action === 'CREATE') resourceMap[resource].canCreate = true
            if (action === 'READ') resourceMap[resource].canRead = true
            if (action === 'UPDATE') resourceMap[resource].canUpdate = true
            if (action === 'DELETE') resourceMap[resource].canDelete = true
            if (action === 'EXPORT') resourceMap[resource].canExport = true
        })

        return resourceMap
    }

    const filteredUsers = getFilteredUsers()
    const filteredLogs = getFilteredLogs()

    const usersPerPage = USERS_PER_PAGE
    const logsPerPage = LOGS_PER_PAGE

    const totalUsersPages = Math.ceil(filteredUsers.length / usersPerPage)
    const totalLogsPages = Math.ceil(filteredLogs.length / logsPerPage)

    const usersStartIndex = (currentPage - 1) * usersPerPage
    const usersEndIndex = usersStartIndex + usersPerPage
    const paginatedUsers = filteredUsers.slice(usersStartIndex, usersEndIndex)

    const logsStartIndex = (currentPage - 1) * logsPerPage
    const logsEndIndex = logsStartIndex + logsPerPage
    const paginatedLogs = filteredLogs.slice(logsStartIndex, logsEndIndex)

    const handlePageChange = (page: number) => {
        const maxPages = viewMode === 'activity' ? totalLogsPages : totalUsersPages
        if (page >= 1 && page <= maxPages) {
            setCurrentPage(page)
        }
    }

    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, filterRole, filterStatus, activitySearchTerm, filterAction, filterResource, viewMode])

    const getPageNumbers = (totalPages: number) => {
        const pages = []
        const maxVisible = 5

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pages.push(i)
                }
                pages.push('...')
                pages.push(totalPages)
            } else if (currentPage >= totalPages - 2) {
                pages.push(1)
                pages.push('...')
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pages.push(i)
                }
            } else {
                pages.push(1)
                pages.push('...')
                pages.push(currentPage - 1)
                pages.push(currentPage)
                pages.push(currentPage + 1)
                pages.push('...')
                pages.push(totalPages)
            }
        }

        return pages
    }

    const uniqueActions = Array.from(new Set(activityLogs.map(log => log.action)))
    const uniqueResources = Array.from(new Set(activityLogs.map(log => log.resource)))

    const permissionsByResource = organizePermissionsByResource()

    return (
        <>
            <Card>
                <CardHeader className="border-bottom card-tabs d-flex flex-wrap align-items-center gap-2">
                    <div className="flex-grow-1">
                        <Nav variant="tabs" className="nav-bordered">
                            <Nav.Item>
                                <Nav.Link
                                    active={viewMode === 'list'}
                                    onClick={() => setViewMode('list')}
                                    className="cursor-pointer"
                                >
                                    <IconifyIcon icon="tabler:users" className="me-1" />
                                    Daftar Pengguna
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link
                                    active={viewMode === 'activity'}
                                    onClick={() => setViewMode('activity')}
                                    className="cursor-pointer"
                                >
                                    <IconifyIcon icon="tabler:activity" className="me-1" />
                                    Log Aktivitas
                                </Nav.Link>
                            </Nav.Item>
                            {viewMode === 'permissions' && selectedUser && (
                                <Nav.Item>
                                    <Nav.Link active>
                                        <IconifyIcon icon="tabler:shield" className="me-1" />
                                        Hak Akses: {selectedUser.namaLengkap}
                                    </Nav.Link>
                                </Nav.Item>
                            )}
                        </Nav>
                    </div>
                    <div className="d-flex flex-wrap flex-lg-nowrap gap-2">
                        {viewMode === 'list' && (
                            <>
                                <div className="flex-shrink-0 d-flex align-items-center gap-2">
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            className="form-control ps-4"
                                            placeholder="Cari pengguna..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
                                    </div>
                                    <select
                                        className="form-select"
                                        value={filterRole}
                                        onChange={(e) => setFilterRole(e.target.value)}
                                    >
                                        <option value="">Semua Role</option>
                                        {availableRoles.map(role => (
                                            <option key={role.id} value={role.id}>{role.name}</option>
                                        ))}
                                    </select>
                                    <select
                                        className="form-select"
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </div>
                                <Button variant="primary" onClick={() => handleOpenModal()}>
                                    <IconifyIcon icon="tabler:plus" className="me-1" />
                                    Tambah Pengguna
                                </Button>
                            </>
                        )}
                        {viewMode === 'activity' && (
                            <div className="d-flex flex-wrap flex-lg-nowrap gap-2">
                                <div className="position-relative">
                                    <input
                                        type="text"
                                        className="form-control ps-4"
                                        placeholder="Cari aktivitas..."
                                        value={activitySearchTerm}
                                        onChange={(e) => setActivitySearchTerm(e.target.value)}
                                    />
                                    <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
                                </div>
                                <select
                                    className="form-select"
                                    value={filterAction}
                                    onChange={(e) => setFilterAction(e.target.value)}
                                >
                                    <option value="">Semua Aksi</option>
                                    {uniqueActions.map(action => (
                                        <option key={action} value={action}>{action}</option>
                                    ))}
                                </select>
                                <select
                                    className="form-select"
                                    value={filterResource}
                                    onChange={(e) => setFilterResource(e.target.value)}
                                >
                                    <option value="">Semua Resource</option>
                                    {uniqueResources.map(resource => (
                                        <option key={resource} value={resource}>{resource}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        {viewMode === 'permissions' && (
                            <Button variant="secondary" onClick={() => setViewMode('list')}>
                                <IconifyIcon icon="tabler:arrow-left" className="me-1" />
                                Kembali
                            </Button>
                        )}
                    </div>
                </CardHeader>

                {viewMode === 'list' && (
                    <div className="table-responsive">
                        <table className="table table-hover text-nowrap mb-0">
                            <thead className="bg-light-subtle">
                                <tr>
                                    <th className="ps-3 text-center" style={{ width: 60 }}>No</th>
                                    <th className="fs-12 text-uppercase text-muted">NIP</th>
                                    <th className="fs-12 text-uppercase text-muted">Nama Lengkap</th>
                                    <th className="fs-12 text-uppercase text-muted">Username</th>
                                    <th className="fs-12 text-uppercase text-muted">Email</th>
                                    <th className="fs-12 text-uppercase text-muted">Role</th>
                                    <th className="fs-12 text-uppercase text-muted">Status</th>
                                    <th className="text-center fs-12 text-uppercase text-muted" style={{ width: 150 }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-4">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginatedUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-4">
                                            <div className="text-muted">
                                                <IconifyIcon icon="tabler:users" className="fs-1 mb-2" />
                                                <p>Tidak ada data pengguna</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedUsers.map((user, index) => (
                                        <tr key={user.id}>
                                            <td className="ps-3 text-center text-muted">
                                                {usersStartIndex + index + 1}
                                            </td>
                                            <td><span className="text-muted fw-semibold">{user.nip}</span></td>
                                            <td><h6 className="fs-14 mb-0">{user.namaLengkap}</h6></td>
                                            <td><span className="text-primary">{user.username}</span></td>
                                            <td><span className="text-muted">{user.email}</span></td>
                                            <td>
                                                <span className="badge bg-primary-subtle text-primary fs-12 p-1">
                                                    {getRoleLabel(user)}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge bg-${user.status === 'active' ? 'success' : user.status === 'inactive' ? 'warning' : 'danger'}-subtle text-${user.status === 'active' ? 'success' : user.status === 'inactive' ? 'warning' : 'danger'} fs-12 p-1`}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td className="pe-3">
                                                <div className="hstack gap-1 justify-content-end">
                                                    <Button
                                                        variant="soft-info"
                                                        size="sm"
                                                        className="btn-icon rounded-circle"
                                                        onClick={() => handleViewPermissions(user)}
                                                        title="Lihat Hak Akses"
                                                    >
                                                        <IconifyIcon icon="tabler:shield" />
                                                    </Button>
                                                    <Button
                                                        variant="soft-success"
                                                        size="sm"
                                                        className="btn-icon rounded-circle"
                                                        onClick={() => handleOpenModal(user)}
                                                    >
                                                        <IconifyIcon icon="tabler:edit" />
                                                    </Button>
                                                    <Button
                                                        variant="soft-danger"
                                                        size="sm"
                                                        className="btn-icon rounded-circle"
                                                        onClick={() => { setUserToDelete(user); setDeleteConfirmOpen(true) }}
                                                    >
                                                        <IconifyIcon icon="tabler:trash" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {viewMode === 'activity' && (
                    <div className="table-responsive">
                        <table className="table table-hover text-nowrap mb-0">
                            <thead className="bg-light-subtle">
                                <tr>
                                    <th className="ps-3 text-center" style={{ width: 60 }}>No</th>
                                    <th className="fs-12 text-uppercase text-muted">Waktu</th>
                                    <th className="fs-12 text-uppercase text-muted">Pengguna</th>
                                    <th className="fs-12 text-uppercase text-muted">Aksi</th>
                                    <th className="fs-12 text-uppercase text-muted">Resource</th>
                                    <th className="fs-12 text-uppercase text-muted">Deskripsi</th>
                                    <th className="fs-12 text-uppercase text-muted">IP Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-4">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginatedLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-4">
                                            <div className="text-muted">
                                                <IconifyIcon icon="tabler:activity" className="fs-1 mb-2" />
                                                <p>Belum ada aktivitas</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedLogs.map((log, index) => (
                                        <tr key={log.id}>
                                            <td className="ps-3 text-center text-muted">
                                                {logsStartIndex + index + 1}
                                            </td>
                                            <td className="text-muted">
                                                {new Date(log.createdAt).toLocaleString('id-ID', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </td>
                                            <td>
                                                <div>
                                                    <h6 className="fs-14 mb-0">{log.user?.namaLengkap || '-'}</h6>
                                                    <small className="text-muted">{log.user?.username || '-'}</small>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge bg-${getActionBadgeClass(log.action)}-subtle text-${getActionBadgeClass(log.action)} fs-12 p-1`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td><span className="text-primary fw-semibold">{log.resource}</span></td>
                                            <td className="text-muted">{log.description || '-'}</td>
                                            <td className="text-muted font-monospace">{log.ipAddress || '-'}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {viewMode === 'permissions' && selectedUser && (
                    <div className="p-3">
                        <div className="mb-3">
                            <div className="d-flex align-items-center gap-3">
                                <div>
                                    <span className="text-muted">Pengguna:</span>
                                    <h5 className="mb-0">{selectedUser.namaLengkap}</h5>
                                </div>
                                <div>
                                    <span className="text-muted">Role:</span>
                                    <div>
                                        <span className="badge bg-primary-subtle text-primary fs-13 p-2">
                                            {getRoleLabel(selectedUser)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-bordered table-sm mb-0">
                                <thead className="bg-light-subtle">
                                    <tr>
                                        <th className="fs-12 text-uppercase text-muted">Resource</th>
                                        <th className="text-center fs-12 text-uppercase text-muted">Create</th>
                                        <th className="text-center fs-12 text-uppercase text-muted">Read</th>
                                        <th className="text-center fs-12 text-uppercase text-muted">Update</th>
                                        <th className="text-center fs-12 text-uppercase text-muted">Delete</th>
                                        <th className="text-center fs-12 text-uppercase text-muted">Export</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-4">
                                                <div className="spinner-border text-primary" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : Object.keys(permissionsByResource).length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-4">
                                                <div className="text-muted">
                                                    <IconifyIcon icon="tabler:shield-off" className="fs-1 mb-2" />
                                                    <p>Tidak ada hak akses untuk role ini</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        Object.entries(permissionsByResource).map(([resource, perms]) => (
                                            <tr key={resource}>
                                                <td className="fw-semibold">{resource}</td>
                                                <td className="text-center">
                                                    {perms.canCreate ? (
                                                        <IconifyIcon icon="tabler:check" className="text-success fs-5" />
                                                    ) : (
                                                        <IconifyIcon icon="tabler:x" className="text-danger fs-5" />
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {perms.canRead ? (
                                                        <IconifyIcon icon="tabler:check" className="text-success fs-5" />
                                                    ) : (
                                                        <IconifyIcon icon="tabler:x" className="text-danger fs-5" />
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {perms.canUpdate ? (
                                                        <IconifyIcon icon="tabler:check" className="text-success fs-5" />
                                                    ) : (
                                                        <IconifyIcon icon="tabler:x" className="text-danger fs-5" />
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {perms.canDelete ? (
                                                        <IconifyIcon icon="tabler:check" className="text-success fs-5" />
                                                    ) : (
                                                        <IconifyIcon icon="tabler:x" className="text-danger fs-5" />
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {perms.canExport ? (
                                                        <IconifyIcon icon="tabler:check" className="text-success fs-5" />
                                                    ) : (
                                                        <IconifyIcon icon="tabler:x" className="text-danger fs-5" />
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {!loading && (
                    (viewMode === 'list' && filteredUsers.length > 0) ||
                    (viewMode === 'activity' && filteredLogs.length > 0)
                ) && (
                        <CardFooter>
                            <div className="d-flex justify-content-between align-items-center">
                                <div className="text-muted">
                                    {viewMode === 'list' ? (
                                        <>Menampilkan {usersStartIndex + 1} - {Math.min(usersEndIndex, filteredUsers.length)} dari {filteredUsers.length} data</>
                                    ) : (
                                        <>Menampilkan {logsStartIndex + 1} - {Math.min(logsEndIndex, filteredLogs.length)} dari {filteredLogs.length} data</>
                                    )}
                                </div>
                                <ul className="pagination mb-0">
                                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                        >
                                            <IconifyIcon icon="tabler:chevron-left" />
                                        </button>
                                    </li>
                                    {getPageNumbers(viewMode === 'activity' ? totalLogsPages : totalUsersPages).map((page, index) => (
                                        typeof page === 'number' ? (
                                            <li key={index} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        ) : (
                                            <li key={index} className="page-item disabled">
                                                <span className="page-link">...</span>
                                            </li>
                                        )
                                    ))}
                                    <li className={`page-item ${currentPage === (viewMode === 'activity' ? totalLogsPages : totalUsersPages) ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === (viewMode === 'activity' ? totalLogsPages : totalUsersPages)}
                                        >
                                            <IconifyIcon icon="tabler:chevron-right" />
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </CardFooter>
                    )}
            </Card>

            <Modal show={modalOpen} onHide={handleCloseModal} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{editMode ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>NIP</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formData.nip}
                                        onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                                        required
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Nama Lengkap</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formData.namaLengkap}
                                        onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                                        required
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Username</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        disabled={editMode}
                                        required
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        placeholder={editMode ? 'Kosongkan jika tidak diubah' : 'Masukkan password'}
                                        required={!editMode}
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Role</Form.Label>
                                    <Form.Select
                                        value={formData.roleId}
                                        onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                                        required
                                    >
                                        <option value="">Pilih Role</option>
                                        {availableRoles.map(role => (
                                            <option key={role.id} value={role.id}>{role.name}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Status</Form.Label>
                                    <Form.Select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        required
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="suspended">Suspended</option>
                                    </Form.Select>
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Jabatan</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formData.jabatan}
                                        onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>Unit Kerja</Form.Label>
                                    <Form.Select
                                        value={formData.unitKerjaId}
                                        onChange={(e) => setFormData({ ...formData, unitKerjaId: e.target.value })}
                                        required
                                    >
                                        <option value="">Pilih Unit Kerja</option>
                                        {unitKerjaList.map(unit => (
                                            <option key={unit.id} value={unit.id}>{unit.nama}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </div>
                            <div className="col-md-6">
                                <Form.Group>
                                    <Form.Label>No. Telepon</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formData.noTelepon}
                                        onChange={(e) => setFormData({ ...formData, noTelepon: e.target.value })}
                                    />
                                </Form.Group>
                            </div>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                        Batal
                    </Button>
                    <Button variant="primary" onClick={handleSubmit}>
                        {editMode ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={deleteConfirmOpen} onHide={() => { setDeleteConfirmOpen(false); setUserToDelete(null) }} size="sm">
                <Modal.Header closeButton>
                    <Modal.Title>Konfirmasi Hapus</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="text-center py-3">
                        <IconifyIcon icon="tabler:alert-circle" className="text-danger" style={{ fontSize: '48px' }} />
                        <h5 className="mt-3">Hapus Pengguna Ini?</h5>
                        <p className="text-muted">
                            Anda akan menghapus <strong>{userToDelete?.namaLengkap}</strong>
                        </p>
                        <p className="text-danger small">
                            Semua data dan hak akses pengguna akan dihapus
                        </p>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => { setDeleteConfirmOpen(false); setUserToDelete(null) }}>
                        Batal
                    </Button>
                    <Button variant="danger" onClick={handleDelete}>
                        Ya, Hapus Pengguna
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default UsersManagementCard