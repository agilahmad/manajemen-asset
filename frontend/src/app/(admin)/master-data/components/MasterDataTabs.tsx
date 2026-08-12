'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { Button, Card, Nav, Badge, Modal, Form, Alert, Row, Col, InputGroup } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import {
  assetTypeApi,
  locationApi,
  jenisDokumenApi,
  jenisMaintenanceApi,
  unitKerjaApi,
  rolePermissionApi
} from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

type TabType = 'asset-types' | 'locations' | 'document-types' | 'maintenance-types' | 'unit-kerja' | 'roles' | 'permissions' | 'role-permissions'

interface BaseItem {
  id: string
  kode: string
  nama: string
  createdAt?: string
}

interface AssetType extends BaseItem {
  kategori: string
  deskripsi?: string
}

interface Location extends BaseItem {
  parentId?: string
  parent?: Location
  children?: Location[]
}

interface JenisDokumen extends BaseItem { }

interface JenisMaintenance extends BaseItem {
  deskripsi?: string
}

interface UnitKerja extends BaseItem {
  parentId?: string
  parent?: UnitKerja
  children?: UnitKerja[]
}

interface Role {
  id: string
  name: string
  createdAt?: string
}

interface Permission {
  id: string
  code: string
  resource: string
  action: string
  createdAt?: string
}

interface RolePermission {
  id: string
  roleId: string
  permissionId: string
  role: Role
  permission: Permission
  createdAt?: string
}

const MasterDataTabs = () => {
  const { showAlert } = useAlert()
  const [activeTab, setActiveTab] = useState<TabType>('asset-types')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<any>(null)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())

  const [assetTypes, setAssetTypes] = useState<AssetType[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [documentTypes, setDocumentTypes] = useState<JenisDokumen[]>([])
  const [maintenanceTypes, setMaintenanceTypes] = useState<JenisMaintenance[]>([])
  const [unitKerja, setUnitKerja] = useState<UnitKerja[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([])

  const [formData, setFormData] = useState({
    kode: '',
    nama: '',
    kategori: '',
    deskripsi: '',
    parentId: '',
    name: '',
    code: '',
    resource: '',
    action: '',
    roleId: '',
    permissionId: '',
  })

  const [rolePermissionMatrix, setRolePermissionMatrix] = useState<{ [roleId: string]: Set<string> }>({})

  useEffect(() => {
    loadAllData()
  }, [])

  useEffect(() => {
    if (activeTab === 'role-permissions') {
      buildRolePermissionMatrix()
    }
  }, [rolePermissions, activeTab])

  const loadAllData = async () => {
    setLoading(true)
    try {
      const [
        assetTypesRes,
        locationsRes,
        documentTypesRes,
        maintenanceTypesRes,
        unitKerjaRes,
        rolesRes,
        permissionsRes,
        rolePermissionsRes
      ] = await Promise.all([
        assetTypeApi.getAll().catch(() => ({ data: [] })),
        locationApi.getAll().catch(() => ({ data: [] })),
        jenisDokumenApi.getAll().catch(() => ({ data: [] })),
        jenisMaintenanceApi.getAll().catch(() => ({ data: [] })),
        unitKerjaApi.getAll().catch(() => ({ data: [] })),
        rolePermissionApi.getRoles().catch(() => ({ data: [] })),
        rolePermissionApi.getPermissions().catch(() => ({ data: [] })),
        rolePermissionApi.getAll().catch(() => ({ data: [] }))
      ])

      setAssetTypes(Array.isArray(assetTypesRes.data) ? assetTypesRes.data : [])
      setLocations(Array.isArray(locationsRes.data) ? locationsRes.data : [])
      setDocumentTypes(Array.isArray(documentTypesRes.data) ? documentTypesRes.data : [])
      setMaintenanceTypes(Array.isArray(maintenanceTypesRes.data) ? maintenanceTypesRes.data : [])
      setUnitKerja(Array.isArray(unitKerjaRes.data) ? unitKerjaRes.data : [])
      setRoles(Array.isArray(rolesRes.data) ? rolesRes.data : [])
      setPermissions(Array.isArray(permissionsRes.data) ? permissionsRes.data : [])
      setRolePermissions(Array.isArray(rolePermissionsRes.data) ? rolePermissionsRes.data : [])
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  const loadTabData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case 'asset-types':
          const assetTypesRes = await assetTypeApi.getAll()
          setAssetTypes(Array.isArray(assetTypesRes.data) ? assetTypesRes.data : [])
          break
        case 'locations':
          const locationsRes = await locationApi.getAll()
          setLocations(Array.isArray(locationsRes.data) ? locationsRes.data : [])
          break
        case 'document-types':
          const documentTypesRes = await jenisDokumenApi.getAll()
          setDocumentTypes(Array.isArray(documentTypesRes.data) ? documentTypesRes.data : [])
          break
        case 'maintenance-types':
          const maintenanceTypesRes = await jenisMaintenanceApi.getAll()
          setMaintenanceTypes(Array.isArray(maintenanceTypesRes.data) ? maintenanceTypesRes.data : [])
          break
        case 'unit-kerja':
          const unitKerjaRes = await unitKerjaApi.getAll()
          setUnitKerja(Array.isArray(unitKerjaRes.data) ? unitKerjaRes.data : [])
          break
        case 'roles':
          const rolesRes = await rolePermissionApi.getRoles()
          setRoles(Array.isArray(rolesRes.data) ? rolesRes.data : [])
          break
        case 'permissions':
          const permissionsRes = await rolePermissionApi.getPermissions()
          setPermissions(Array.isArray(permissionsRes.data) ? permissionsRes.data : [])
          break
        case 'role-permissions':
          const rolePermissionsRes = await rolePermissionApi.getAll()
          setRolePermissions(Array.isArray(rolePermissionsRes.data) ? rolePermissionsRes.data : [])
          break
      }
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  const buildRolePermissionMatrix = () => {
    const matrix: { [roleId: string]: Set<string> } = {}
    rolePermissions.forEach(rp => {
      if (!matrix[rp.roleId]) {
        matrix[rp.roleId] = new Set()
      }
      matrix[rp.roleId].add(rp.permissionId)
    })
    setRolePermissionMatrix(matrix)
  }

  const handleOpenModal = (item?: any) => {
    if (item) {
      setEditMode(true)
      setSelectedItem(item)
      setFormData({
        kode: item.kode || '',
        nama: item.nama || '',
        kategori: item.kategori || '',
        deskripsi: item.deskripsi || '',
        parentId: item.parentId || '',
        name: item.name || '',
        code: item.code || '',
        resource: item.resource || '',
        action: item.action || '',
        roleId: item.roleId || '',
        permissionId: item.permissionId || '',
      })
    } else {
      setEditMode(false)
      setSelectedItem(null)
      setFormData({
        kode: '',
        nama: '',
        kategori: '',
        deskripsi: '',
        parentId: '',
        name: '',
        code: '',
        resource: '',
        action: '',
        roleId: '',
        permissionId: '',
      })
    }
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditMode(false)
    setSelectedItem(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      let payload: any = {}
      let successMessage = ''

      switch (activeTab) {
        case 'asset-types':
          payload = {
            kode: formData.kode,
            nama: formData.nama,
            kategori: formData.kategori,
          }
          if (formData.deskripsi) payload.deskripsi = formData.deskripsi

          if (editMode && selectedItem) {
            await assetTypeApi.update(selectedItem.id, payload)
            successMessage = 'Tipe aset berhasil diperbarui'
          } else {
            await assetTypeApi.create(payload)
            successMessage = 'Tipe aset berhasil ditambahkan'
          }
          break

        case 'locations':
          payload = {
            kode: formData.kode,
            nama: formData.nama,
          }
          if (formData.parentId) payload.parentId = formData.parentId

          if (editMode && selectedItem) {
            await locationApi.update(selectedItem.id, payload)
            successMessage = 'Lokasi berhasil diperbarui'
          } else {
            await locationApi.create(payload)
            successMessage = 'Lokasi berhasil ditambahkan'
          }
          break

        case 'document-types':
          payload = {
            kode: formData.kode,
            nama: formData.nama,
          }

          if (editMode && selectedItem) {
            await jenisDokumenApi.update(selectedItem.id, payload)
            successMessage = 'Jenis dokumen berhasil diperbarui'
          } else {
            await jenisDokumenApi.create(payload)
            successMessage = 'Jenis dokumen berhasil ditambahkan'
          }
          break

        case 'maintenance-types':
          payload = {
            kode: formData.kode,
            nama: formData.nama,
          }
          if (formData.deskripsi) payload.deskripsi = formData.deskripsi

          if (editMode && selectedItem) {
            await jenisMaintenanceApi.update(selectedItem.id, payload)
            successMessage = 'Jenis maintenance berhasil diperbarui'
          } else {
            await jenisMaintenanceApi.create(payload)
            successMessage = 'Jenis maintenance berhasil ditambahkan'
          }
          break

        case 'unit-kerja':
          payload = {
            kode: formData.kode,
            nama: formData.nama,
          }
          if (formData.parentId) payload.parentId = formData.parentId

          if (editMode && selectedItem) {
            await unitKerjaApi.update(selectedItem.id, payload)
            successMessage = 'Unit kerja berhasil diperbarui'
          } else {
            await unitKerjaApi.create(payload)
            successMessage = 'Unit kerja berhasil ditambahkan'
          }
          break

        case 'roles':
          payload = {
            name: formData.name,
          }

          if (editMode && selectedItem) {
            await rolePermissionApi.updateRole(selectedItem.id, payload)
            successMessage = 'Role berhasil diperbarui'
          } else {
            await rolePermissionApi.createRole(payload)
            successMessage = 'Role berhasil ditambahkan'
          }
          break

        case 'permissions':
          payload = {
            code: formData.code,
            resource: formData.resource,
            action: formData.action,
          }

          if (editMode && selectedItem) {
            await rolePermissionApi.updatePermission(selectedItem.id, payload)
            successMessage = 'Permission berhasil diperbarui'
          } else {
            await rolePermissionApi.createPermission(payload)
            successMessage = 'Permission berhasil ditambahkan'
          }
          break
      }

      showAlert('success', successMessage)
      handleCloseModal()
      loadTabData()
    } catch (error: any) {
      const message = error.response?.data?.message || 'Gagal menyimpan data'
      showAlert('error', message)
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return

    try {
      let successMessage = ''

      switch (activeTab) {
        case 'asset-types':
          await assetTypeApi.delete(itemToDelete.id)
          successMessage = 'Tipe aset berhasil dihapus'
          break
        case 'locations':
          await locationApi.delete(itemToDelete.id)
          successMessage = 'Lokasi berhasil dihapus'
          break
        case 'document-types':
          await jenisDokumenApi.delete(itemToDelete.id)
          successMessage = 'Jenis dokumen berhasil dihapus'
          break
        case 'maintenance-types':
          await jenisMaintenanceApi.delete(itemToDelete.id)
          successMessage = 'Jenis maintenance berhasil dihapus'
          break
        case 'unit-kerja':
          await unitKerjaApi.delete(itemToDelete.id)
          successMessage = 'Unit kerja berhasil dihapus'
          break
        case 'roles':
          await rolePermissionApi.deleteRole(itemToDelete.id)
          successMessage = 'Role berhasil dihapus'
          break
        case 'permissions':
          await rolePermissionApi.deletePermission(itemToDelete.id)
          successMessage = 'Permission berhasil dihapus'
          break
      }

      showAlert('success', successMessage)
      setDeleteConfirmOpen(false)
      setItemToDelete(null)
      loadTabData()
    } catch (error: any) {
      const message = error.response?.data?.message || 'Gagal menghapus data'
      showAlert('error', message)
    }
  }

  const openDeleteConfirm = (item: any) => {
    setItemToDelete(item)
    setDeleteConfirmOpen(true)
  }

  const togglePermissionForRole = async (roleId: string, permissionId: string) => {
    try {
      const hasPermission = rolePermissionMatrix[roleId]?.has(permissionId)

      if (hasPermission) {
        await rolePermissionApi.delete(roleId, permissionId)
        showAlert('success', 'Permission berhasil dihapus dari role')
      } else {
        await rolePermissionApi.create({ roleId, permissionId })
        showAlert('success', 'Permission berhasil ditambahkan ke role')
      }

      const rolePermissionsRes = await rolePermissionApi.getAll()
      setRolePermissions(Array.isArray(rolePermissionsRes.data) ? rolePermissionsRes.data : [])
    } catch (error: any) {
      const message = error.response?.data?.message || 'Gagal mengubah permission'
      showAlert(message, 'error')
    }
  }

  const toggleItemExpand = (itemId: string) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId)
    } else {
      newExpanded.add(itemId)
    }
    setExpandedItems(newExpanded)
  }

  const buildHierarchy = <T extends { id: string; parentId?: string; children?: T[] }>(items: T[]): T[] => {
    const itemMap = new Map<string, T>()
    const rootItems: T[] = []

    items.forEach(item => {
      itemMap.set(item.id, { ...item, children: [] })
    })

    items.forEach(item => {
      const currentItem = itemMap.get(item.id)!
      if (item.parentId) {
        const parent = itemMap.get(item.parentId)
        if (parent) {
          parent.children = parent.children || []
          parent.children.push(currentItem)
        } else {
          rootItems.push(currentItem)
        }
      } else {
        rootItems.push(currentItem)
      }
    })

    return rootItems
  }

  const renderHierarchicalRow = (item: any, level: number = 0, type: 'location' | 'unit-kerja') => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.has(item.id)

    return (
      <React.Fragment key={item.id}>
        <tr>
          <td style={{ paddingLeft: `${level * 32 + 16}px` }}>
            <div className="d-flex align-items-center gap-2">
              {hasChildren ? (
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 text-primary"
                  onClick={() => toggleItemExpand(item.id)}
                >
                  <IconifyIcon
                    icon={isExpanded ? 'tabler:chevron-down' : 'tabler:chevron-right'}
                    className="fs-5"
                  />
                </Button>
              ) : (
                <span style={{ width: '24px', display: 'inline-block' }}></span>
              )}
              <span className={level === 0 ? 'fw-bold text-dark' : 'text-muted'}>{item.kode}</span>
            </div>
          </td>
          <td className={level === 0 ? 'fw-semibold' : ''}>{item.nama}</td>
          <td>
            {item.parent ? (
              <Badge bg="info" pill>
                <IconifyIcon icon="tabler:hierarchy-2" className="me-1" />
                {item.parent.nama}
              </Badge>
            ) : (
              <Badge bg="success" pill>
                <IconifyIcon icon="tabler:building" className="me-1" />
                Root
              </Badge>
            )}
          </td>
          <td>
            <div className="hstack gap-1 justify-content-end">
              <Can permissions={['master.update']}>
                <Button
                  variant="soft-primary"
                  size="sm"
                  className="btn-icon"
                  onClick={() => handleOpenModal(item)}
                >
                  <IconifyIcon icon="tabler:edit" />
                </Button>
              </Can>
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={() => openDeleteConfirm(item)}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </div>
          </td>
        </tr>
        {isExpanded && hasChildren && item.children!.map((child: any) => renderHierarchicalRow(child, level + 1, type))}
      </React.Fragment>
    )
  }

  const getFilteredData = () => {
    const term = searchTerm.toLowerCase()

    switch (activeTab) {
      case 'asset-types':
        return assetTypes.filter(item =>
          item.kode.toLowerCase().includes(term) ||
          item.nama.toLowerCase().includes(term) ||
          item.kategori.toLowerCase().includes(term)
        )
      case 'locations':
        return locations.filter(item =>
          item.kode.toLowerCase().includes(term) ||
          item.nama.toLowerCase().includes(term)
        )
      case 'document-types':
        return documentTypes.filter(item =>
          item.kode.toLowerCase().includes(term) ||
          item.nama.toLowerCase().includes(term)
        )
      case 'maintenance-types':
        return maintenanceTypes.filter(item =>
          item.kode.toLowerCase().includes(term) ||
          item.nama.toLowerCase().includes(term)
        )
      case 'unit-kerja':
        return unitKerja.filter(item =>
          item.kode.toLowerCase().includes(term) ||
          item.nama.toLowerCase().includes(term)
        )
      case 'roles':
        return roles.filter(item =>
          item.name.toLowerCase().includes(term)
        )
      case 'permissions':
        return permissions.filter(item =>
          item.code.toLowerCase().includes(term) ||
          item.resource.toLowerCase().includes(term) ||
          item.action.toLowerCase().includes(term)
        )
      case 'role-permissions':
        return roles.filter(item =>
          item.name.toLowerCase().includes(term)
        )
      default:
        return []
    }
  }

  const getModalTitle = () => {
    const tabLabels: Record<TabType, string> = {
      'asset-types': 'Tipe Aset',
      'locations': 'Lokasi',
      'document-types': 'Jenis Dokumen',
      'maintenance-types': 'Jenis Maintenance',
      'unit-kerja': 'Unit Kerja',
      'roles': 'Role',
      'permissions': 'Permission',
      'role-permissions': 'Role Permission',
    }
    return `${editMode ? 'Edit' : 'Tambah'} ${tabLabels[activeTab]}`
  }

  const getTabIcon = (tab: TabType): string => {
    const icons: Record<TabType, string> = {
      'asset-types': 'tabler:database',
      'locations': 'tabler:map-pin',
      'document-types': 'tabler:file-text',
      'maintenance-types': 'tabler:tool',
      'unit-kerja': 'tabler:building',
      'roles': 'tabler:shield',
      'permissions': 'tabler:lock',
      'role-permissions': 'tabler:shield-check',
    }
    return icons[tab]
  }

  const tabCounts = useMemo(() => {
    return {
      'asset-types': assetTypes.length,
      'locations': locations.length,
      'document-types': documentTypes.length,
      'maintenance-types': maintenanceTypes.length,
      'unit-kerja': unitKerja.length,
      'roles': roles.length,
      'permissions': permissions.length,
      'role-permissions': rolePermissions.length,
    }
  }, [assetTypes, locations, documentTypes, maintenanceTypes, unitKerja, roles, permissions, rolePermissions])

  const getTabCount = (tab: TabType): number => {
    return tabCounts[tab]
  }

  const filteredData = getFilteredData()
  const hierarchicalData = (activeTab === 'locations' || activeTab === 'unit-kerja')
    ? buildHierarchy(filteredData as any)
    : []

  const renderTableHeaders = () => {
    switch (activeTab) {
      case 'asset-types':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
            <th className="fs-12 text-uppercase text-muted">Nama</th>
            <th className="fs-12 text-uppercase text-muted">Kategori</th>
            <th className="fs-12 text-uppercase text-muted">Deskripsi</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 120 }}>Aksi</th>
          </>
        )
      case 'locations':
      case 'unit-kerja':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
            <th className="fs-12 text-uppercase text-muted">Nama</th>
            <th className="fs-12 text-uppercase text-muted">Parent</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 120 }}>Aksi</th>
          </>
        )
      case 'document-types':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
            <th className="fs-12 text-uppercase text-muted">Nama</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 120 }}>Aksi</th>
          </>
        )
      case 'maintenance-types':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
            <th className="fs-12 text-uppercase text-muted">Nama</th>
            <th className="fs-12 text-uppercase text-muted">Deskripsi</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 120 }}>Aksi</th>
          </>
        )
      case 'roles':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Nama Role</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 120 }}>Aksi</th>
          </>
        )
      case 'permissions':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Resource</th>
            <th className="fs-12 text-uppercase text-muted">Actions</th>
            <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 80 }}>Aksi</th>
          </>
        )
      case 'role-permissions':
        return (
          <>
            <th className="fs-12 text-uppercase text-muted ps-3">Role</th>
            {permissions.map(permission => (
              <th key={permission.id} className="text-center fs-11 text-uppercase text-muted" style={{ minWidth: 100 }}>
                <div>{permission.resource}</div>
                <div className="text-muted fw-normal">{permission.action}</div>
              </th>
            ))}
          </>
        )
    }
  }

  const renderTableRows = () => {
    if (activeTab === 'locations') {
      return hierarchicalData.map(item => renderHierarchicalRow(item, 0, 'location'))
    } else if (activeTab === 'unit-kerja') {
      return hierarchicalData.map(item => renderHierarchicalRow(item, 0, 'unit-kerja'))
    } else if (activeTab === 'asset-types') {
      return (filteredData as AssetType[]).map((item) => (
        <tr key={item.id}>
          <td className="ps-3">
            <code className="text-primary">{item.kode}</code>
          </td>
          <td className="fw-semibold">{item.nama}</td>
          <td>
            <Badge bg="primary" pill>
              {item.kategori}
            </Badge>
          </td>
          <td>
            <span className="text-muted">{item.deskripsi || '-'}</span>
          </td>
          <td className="pe-3">
            <div className="hstack gap-1 justify-content-end">
              <Can permissions={['master.update']}>
                <Button
                  variant="soft-primary"
                  size="sm"
                  className="btn-icon"
                  onClick={() => handleOpenModal(item)}
                >
                  <IconifyIcon icon="tabler:edit" />
                </Button>
              </Can>
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={() => openDeleteConfirm(item)}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </div>
          </td>
        </tr>
      ))
    } else if (activeTab === 'document-types') {
      return (filteredData as JenisDokumen[]).map((item) => (
        <tr key={item.id}>
          <td className="ps-3">
            <code className="text-primary">{item.kode}</code>
          </td>
          <td className="fw-semibold">{item.nama}</td>
          <td className="pe-3">
            <div className="hstack gap-1 justify-content-end">
              <Can permissions={['master.update']}>
                <Button
                  variant="soft-primary"
                  size="sm"
                  className="btn-icon"
                  onClick={() => handleOpenModal(item)}
                >
                  <IconifyIcon icon="tabler:edit" />
                </Button>
              </Can>
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={() => openDeleteConfirm(item)}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </div>
          </td>
        </tr>
      ))
    } else if (activeTab === 'maintenance-types') {
      return (filteredData as JenisMaintenance[]).map((item) => (
        <tr key={item.id}>
          <td className="ps-3">
            <code className="text-primary">{item.kode}</code>
          </td>
          <td className="fw-semibold">{item.nama}</td>
          <td>
            <span className="text-muted">{item.deskripsi || '-'}</span>
          </td>
          <td className="pe-3">
            <div className="hstack gap-1 justify-content-end">
              <Can permissions={['master.update']}>
                <Button
                  variant="soft-primary"
                  size="sm"
                  className="btn-icon"
                  onClick={() => handleOpenModal(item)}
                >
                  <IconifyIcon icon="tabler:edit" />
                </Button>
              </Can>
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={() => openDeleteConfirm(item)}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </div>
          </td>
        </tr>
      ))
    } else if (activeTab === 'roles') {
      return (filteredData as Role[]).map((item) => (
        <tr key={item.id}>
          <td className="px-3">
            <div className="d-flex align-items-center gap-2">
              <div className="avatar avatar-sm">
                <span className="avatar-title bg-soft-primary text-primary rounded">
                  <IconifyIcon icon="tabler:shield" />
                </span>
              </div>
              <span className="fw-semibold">{item.name}</span>
            </div>
          </td>

          <td className="pe-3">
            <div className="hstack gap-1 justify-content-end">
              <Can permissions={['master.update']}>
                <Button
                  variant="soft-primary"
                  size="sm"
                  className="btn-icon"
                  onClick={() => handleOpenModal(item)}
                >
                  <IconifyIcon icon="tabler:edit" />
                </Button>
              </Can>
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={() => openDeleteConfirm(item)}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </div>
          </td>
        </tr>
      ))
    } else if (activeTab === 'permissions') {
      const groupedPermissions = permissions.reduce((acc: Record<string, any[]>, permission: any) => {
        if (!acc[permission.resource]) {
          acc[permission.resource] = [];
        }
        acc[permission.resource].push(permission);
        return acc;
      }, {});

      const allActions = ['read', 'create', 'update', 'delete', 'export'];

      const handleTogglePermission = async (resource: string, action: string, isChecked: boolean, existingPerm?: any) => {
        try {
          if (isChecked && !existingPerm) {
            const newPermission = {
              resource,
              action,
              code: `${resource}.${action}`
            };
            await rolePermissionApi.createPermission(newPermission);
            showAlert('success', 'Permission berhasil ditambahkan');
          } else if (!isChecked && existingPerm) {
            await rolePermissionApi.deletePermission(existingPerm.id);
            showAlert('success', 'Permission berhasil dihapus');
          }
          loadTabData();
        } catch (error: any) {
          const message = error.response?.data?.message || 'Gagal mengubah permission';
          showAlert('error', message);
        }
      };
      return Object.entries(groupedPermissions).map(([resource, perms]) => {
        const existingActions = (perms as any[]).map((p: any) => p.action);

        return (
          <tr key={resource}>
            <td className="ps-3 fw-semibold">{resource}</td>
            <td>
              <div className="d-flex flex-wrap gap-3">
                {allActions.map((action) => {
                  const perm = (perms as any[]).find((p: any) => p.action === action);
                  return (
                    <Form.Check
                      key={action}
                      type="checkbox"
                      id={`${resource}-${action}`}
                      label={action.charAt(0).toUpperCase() + action.slice(1)}
                      checked={existingActions.includes(action)}
                      onChange={(e) => handleTogglePermission(resource, action, e.target.checked, perm)}
                    />
                  );
                })}
              </div>
            </td>
            <td className="text-center pe-3">
              <Can permissions={['master.delete']}>
                <Button
                  variant="soft-danger"
                  size="sm"
                  className="btn-icon"
                  onClick={async () => {
                    if (
                      window.confirm(
                        `Hapus semua permissions untuk resource "${resource}"?`
                      )
                    ) {
                      try {
                        for (const perm of perms as any[]) {
                          await rolePermissionApi.deletePermission(perm.id);
                        }
                        showAlert('success', 'Semua permissions berhasil dihapus');
                        loadTabData();
                      } catch (error: any) {
                        const message =
                          error.response?.data?.message ||
                          'Gagal menghapus permissions';
                        showAlert('error', message);
                      }
                    }
                  }}
                >
                  <IconifyIcon icon="tabler:trash" />
                </Button>
              </Can>
            </td>
          </tr>
        );
      });

    } else if (activeTab === 'role-permissions') {
      return (filteredData as Role[]).map((role) => (
        <tr key={role.id}>
          <td className="ps-3">
            <div className="d-flex align-items-center gap-2">
              <div className="avatar avatar-sm">
                <span className="avatar-title bg-soft-primary text-primary rounded">
                  <IconifyIcon icon="tabler:shield" />
                </span>
              </div>
              <span className="fw-semibold">{role.name}</span>
            </div>
          </td>
          {permissions.map(permission => (
            <td key={permission.id} className="text-center">
              <Can permissions={['master.update']}>
                <Form.Check
                  type="checkbox"
                  checked={rolePermissionMatrix[role.id]?.has(permission.id) || false}
                  onChange={() => togglePermissionForRole(role.id, permission.id)}
                  className="d-inline-block"
                />
              </Can>
            </td>
          ))}
        </tr>
      ))
    }
  }

  const renderFormFields = () => {
    switch (activeTab) {
      case 'asset-types':
        return (
          <>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kode <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.kode}
                    onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                    placeholder="Contoh: IT-HW-001"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kategori <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Network">Network</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Vehicle">Vehicle</option>
                    <option value="Service">Service</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Contoh: Komputer Desktop"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Deskripsi</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.deskripsi}
                onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                placeholder="Tambahkan deskripsi singkat (opsional)"
              />
            </Form.Group>
          </>
        )

      case 'locations':
        return (
          <>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kode <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.kode}
                    onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                    placeholder="Contoh: LT-01"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Parent Lokasi</Form.Label>
                  <Form.Select
                    value={formData.parentId}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                  >
                    <option value="">Root (Tidak ada parent)</option>
                    {locations
                      .filter(loc => !editMode || loc.id !== selectedItem?.id)
                      .map(loc => (
                        <option key={loc.id} value={loc.id}>
                          {loc.kode} - {loc.nama}
                        </option>
                      ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Contoh: Lantai 1"
                required
              />
            </Form.Group>
          </>
        )

      case 'document-types':
        return (
          <>
            <Form.Group className="mb-3">
              <Form.Label>
                Kode <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.kode}
                onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                placeholder="Contoh: DOC-INV"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Contoh: Invoice"
                required
              />
            </Form.Group>
          </>
        )

      case 'maintenance-types':
        return (
          <>
            <Form.Group className="mb-3">
              <Form.Label>
                Kode <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.kode}
                onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                placeholder="Contoh: MNT-PRV"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Contoh: Preventive Maintenance"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Deskripsi</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.deskripsi}
                onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                placeholder="Tambahkan deskripsi singkat (opsional)"
              />
            </Form.Group>
          </>
        )

      case 'unit-kerja':
        return (
          <>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kode <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.kode}
                    onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                    placeholder="Contoh: IT-DIV"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Parent Unit</Form.Label>
                  <Form.Select
                    value={formData.parentId}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                  >
                    <option value="">Root (Tidak ada parent)</option>
                    {unitKerja
                      .filter(unit => !editMode || unit.id !== selectedItem?.id)
                      .map(unit => (
                        <option key={unit.id} value={unit.id}>
                          {unit.kode} - {unit.nama}
                        </option>
                      ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Contoh: Divisi IT"
                required
              />
            </Form.Group>
          </>
        )

      case 'roles':
        return (
          <>
            <Form.Group className="mb-3">
              <Form.Label>
                Nama Role <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Admin"
                required
              />
              <Form.Text className="text-muted">
                Nama role harus unik dan deskriptif
              </Form.Text>
            </Form.Group>
          </>
        )

      case 'permissions':
        return (
          <>
            <Form.Group className="mb-3">
              <Form.Label>
                Code <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Contoh: asset.create"
                required
              />
              <Form.Text className="text-muted">
                Format: resource.action (contoh: asset.create, user.update)
              </Form.Text>
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Resource <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.resource}
                    onChange={(e) => setFormData({ ...formData, resource: e.target.value })}
                    placeholder="Contoh: asset"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Action <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.action}
                    onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                    required
                  >
                    <option value="">Pilih Action</option>
                    <option value="create">Create</option>
                    <option value="read">Read</option>
                    <option value="update">Update</option>
                    <option value="delete">Delete</option>
                    <option value="approve">Approve</option>
                    <option value="export">Export</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </>
        )
    }
  }

  return (
    <>
      <Card className="shadow-sm">
        <div className="card-header border-bottom">
          <Row className="align-items-center g-3">
            <Col lg={8}>
              <Nav variant="pills" className="nav-pills-custom flex-nowrap overflow-auto">
                {(['asset-types', 'locations', 'document-types', 'maintenance-types', 'unit-kerja', 'roles', 'permissions', 'role-permissions'] as TabType[]).map((tab) => (
                  <Nav.Item key={tab}>
                    <Nav.Link
                      active={activeTab === tab}
                      onClick={() => setActiveTab(tab)}
                      className="d-flex align-items-center gap-2 text-nowrap"
                    >
                      <IconifyIcon icon={getTabIcon(tab)} className="fs-5" />
                      <span>
                        {tab === 'asset-types' && 'Tipe Aset'}
                        {tab === 'locations' && 'Lokasi'}
                        {tab === 'document-types' && 'Jenis Dokumen'}
                        {tab === 'maintenance-types' && 'Jenis Maintenance'}
                        {tab === 'unit-kerja' && 'Unit Kerja'}
                        {tab === 'roles' && 'Roles'}
                        {tab === 'permissions' && 'Permissions'}
                        {tab === 'role-permissions' && 'Role Permissions'}
                      </span>
                      <Badge bg={activeTab === tab ? 'light' : 'secondary'} pill className={activeTab === tab ? 'text-primary' : ''}>
                        {getTabCount(tab)}
                      </Badge>
                    </Nav.Link>
                  </Nav.Item>
                ))}
              </Nav>
            </Col>
            <Col lg={4} className="text-lg-end">
              {activeTab !== 'role-permissions' && (
                <Can permissions={['master.create']}>
                  <Button
                    variant="primary"
                    className="d-flex align-items-center gap-2 ms-auto"
                    onClick={() => handleOpenModal()}
                  >
                    <IconifyIcon icon="tabler:plus" className="fs-5" />
                    <span>Tambah Data</span>
                  </Button>
                </Can>
              )}
            </Col>
          </Row>
        </div>

        <div className="p-3 border-bottom">
          <Row className="g-3 align-items-center">
            <Col lg={6}>
              <InputGroup>
                <InputGroup.Text className="bg-transparent">
                  <IconifyIcon icon="tabler:search" className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Cari berdasarkan kode atau nama..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col lg={6}>
              <div className="d-flex justify-content-lg-end gap-2">
                <Button variant="soft-secondary" size="sm" onClick={loadAllData}>
                  <IconifyIcon icon="tabler:refresh" className="me-1" />
                  Refresh
                </Button>
              </div>
            </Col>
          </Row>
        </div>

        {loading ? (
          <div className="p-5 text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Memuat...</span>
            </div>
            <p className="text-muted mb-0">Memuat data...</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-primary text-primary rounded-circle">
                <IconifyIcon icon={getTabIcon(activeTab)} className="fs-1" />
              </span>
            </div>
            <h5 className="text-muted mb-2">Tidak ada data ditemukan</h5>
            <p className="text-muted mb-3">
              {searchTerm
                ? 'Coba sesuaikan kata kunci pencarian Anda'
                : 'Belum ada data yang tersedia saat ini'}
            </p>
            {!searchTerm && activeTab !== 'role-permissions' && (
              <Can permissions={['master.create']}>
                <Button variant="primary" onClick={() => handleOpenModal()}>
                  <IconifyIcon icon="tabler:plus" className="me-1" />
                  Tambah Data Pertama
                </Button>
              </Can>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light">
                <tr>
                  {renderTableHeaders()}
                </tr>
              </thead>
              <tbody>
                {renderTableRows()}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal show={modalOpen} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="d-flex align-items-center gap-2">
            <IconifyIcon icon={getTabIcon(activeTab)} className="fs-4 text-primary" />
            {getModalTitle()}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            <Alert variant="info" className="d-flex align-items-start gap-2 mb-4 border-0">
              <IconifyIcon icon="tabler:info-circle" className="fs-4 mt-1" />
              <div>
                <div className="fw-semibold mb-1">Informasi Penting</div>
                <small className="text-muted">
                  Pastikan semua data yang diinput sudah sesuai dan benar. Field yang ditandai dengan
                  <span className="text-danger"> *</span> wajib diisi.
                </small>
              </div>
            </Alert>

            {renderFormFields()}

            <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
              <Button variant="light" onClick={handleCloseModal}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                <IconifyIcon icon="tabler:check" className="me-1" />
                {editMode ? 'Simpan Perubahan' : 'Tambah Data'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={deleteConfirmOpen} onHide={() => { setDeleteConfirmOpen(false); setItemToDelete(null); }} centered>
        <Modal.Body className="p-4 text-center">
          <div className="avatar avatar-xl mx-auto mb-3">
            <span className="avatar-title bg-soft-danger text-danger rounded-circle">
              <IconifyIcon icon="tabler:alert-triangle" className="fs-1" />
            </span>
          </div>
          <h5 className="mb-2">Konfirmasi Penghapusan</h5>
          <p className="text-muted mb-2">
            Apakah Anda yakin ingin menghapus data ini?
          </p>
          <div className="bg-light rounded p-3 mb-3">
            <strong className="text-dark">
              {itemToDelete?.nama || itemToDelete?.name}
            </strong>
          </div>
          <Alert variant="danger" className="mb-4 text-start border-0">
            <div className="d-flex gap-2">
              <IconifyIcon icon="tabler:alert-circle" className="fs-5 mt-1" />
              <small>
                Data yang dihapus tidak dapat dikembalikan. Pastikan Anda sudah yakin sebelum melanjutkan.
              </small>
            </div>
          </Alert>
          <div className="d-flex gap-2 justify-content-center">
            <Button
              variant="light"
              onClick={() => { setDeleteConfirmOpen(false); setItemToDelete(null); }}
            >
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <IconifyIcon icon="tabler:trash" className="me-1" />
              Ya, Hapus Data
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default MasterDataTabs