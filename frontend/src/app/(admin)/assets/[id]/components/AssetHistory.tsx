import React, { useState, useEffect } from 'react'
import { Nav, Tab, Card, Button, Badge, Modal, Form, Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetLifecycleApi, assetMaintenanceApi, assetMutationApi, assetDocumentApi, jenisMaintenanceApi, unitKerjaApi, jenisDokumenApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

interface AssetHistoryProps {
  lifecycle: any[]
  maintenance: any[]
  mutations: any[]
  documents: any[]
  assetId: string
  onSuccess: () => void
}

export enum MaintenanceStatus {
  scheduled = 'Dijadwalkan',
  in_progress = 'Sedang Berlangsung',
  completed = 'Selesai',
  cancelled = 'Dibatalkan',
  overdue = 'Melewati Tanggal',
}


const AssetHistory: React.FC<AssetHistoryProps> = ({
  lifecycle,
  maintenance,
  mutations,
  documents,
  assetId,
  onSuccess
}) => {
  const { showAlert } = useAlert()
  const [showLifecycleModal, setShowLifecycleModal] = useState(false)
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false)
  const [showMutationModal, setShowMutationModal] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)

  const [editingItem, setEditingItem] = useState<any>(null)
  const [maintenanceTypes, setMaintenanceTypes] = useState<any[]>([])
  const [workUnits, setWorkUnits] = useState<any[]>([])
  const [documentTypes, setDocumentTypes] = useState<any[]>([])
  const [uploadingFile, setUploadingFile] = useState(false)

  const [lifecycleForm, setLifecycleForm] = useState({ id: '', tahap: '', tanggal: '', catatan: '' })

  type MaintenanceStatusKey = keyof typeof MaintenanceStatus;

  type MaintenanceForm = {
    id: string;
    jenisMaintenanceId: string;
    status?: MaintenanceStatusKey;
    tanggalDijadwalkan: string;
    tanggalPelaksanaan: string;
    tanggalSelesai: string;
    biaya: number;
    penyedia: string;
    catatan: string;
  };

  const [maintenanceForm, setMaintenanceForm] = useState<MaintenanceForm>({
    id: '',
    jenisMaintenanceId: '',
    status: undefined,
    tanggalDijadwalkan: '',
    tanggalPelaksanaan: '',
    tanggalSelesai: '',
    biaya: 0,
    penyedia: '',
    catatan: ''
  })
  const [mutationForm, setMutationForm] = useState({ id: '', dariUnitId: '', keUnitId: '', tanggal: '', catatan: '' })
  const [documentForm, setDocumentForm] = useState({ id: '', jenisDokumenId: '', nomorDokumen: '', tanggal: '', file: null as File | null })

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value || 0)
  }

  const safeString = (value: any, fallback: string = '-') => {
    if (value === null || value === undefined) return fallback
    if (typeof value === 'string') return value
    if (typeof value === 'number') return String(value)
    if (typeof value === 'object') return fallback
    return String(value)
  }

  useEffect(() => {
    loadReferenceData()
  }, [])

  const loadReferenceData = async () => {
    try {
      const [maintenanceRes, unitsRes, docTypesRes] = await Promise.all([
        jenisMaintenanceApi.getAll(),
        unitKerjaApi.getAll(),
        jenisDokumenApi.getAll()
      ])
      setMaintenanceTypes(maintenanceRes.data.data || maintenanceRes.data || [])
      setWorkUnits(unitsRes.data.data || unitsRes.data || [])
      setDocumentTypes(docTypesRes.data.data || docTypesRes.data || [])
    } catch (error) {
      console.error('Error loading reference data:', error)
    }
  }

  const handleOpenLifecycleModal = (item?: any) => {
    if (item) {
      setLifecycleForm({
        id: item.id,
        tahap: item.tahap || '',
        tanggal: item.tanggal ? item.tanggal.split('T')[0] : '',
        catatan: item.catatan || ''
      })
      setEditingItem(item)
    } else {
      setLifecycleForm({ id: '', tahap: '', tanggal: '', catatan: '' })
      setEditingItem(null)
    }
    setShowLifecycleModal(true)
  }

  const handleOpenMaintenanceModal = (item?: any) => {
    if (item) {
      setMaintenanceForm({
        id: item.id,
        jenisMaintenanceId: item.jenisMaintenanceId || '',
        status: item.status,
        tanggalDijadwalkan: item.tanggalDijadwalkan ? item.tanggalDijadwalkan.split('T')[0] : '',
        tanggalPelaksanaan: item.tanggalPelaksanaan ? item.tanggalPelaksanaan.split('T')[0] : '',
        tanggalSelesai: item.tanggalSelesai ? item.tanggalSelesai.split('T')[0] : '',
        biaya: item.biaya || 0,
        penyedia: item.penyedia || '',
        catatan: item.catatan || ''
      })
      setEditingItem(item)
    } else {
      setMaintenanceForm({
        id: '',
        jenisMaintenanceId: '',
        status: undefined,
        tanggalDijadwalkan: '',
        tanggalPelaksanaan: '',
        tanggalSelesai: '',
        biaya: 0,
        penyedia: '',
        catatan: ''
      })
      setEditingItem(null)
    }
    setShowMaintenanceModal(true)
  }

  const handleOpenMutationModal = (item?: any) => {
    if (item) {
      setMutationForm({
        id: item.id,
        dariUnitId: item.dariUnitId || '',
        keUnitId: item.keUnitId || '',
        tanggal: item.tanggal ? item.tanggal.split('T')[0] : '',
        catatan: item.catatan || ''
      })
      setEditingItem(item)
    } else {
      setMutationForm({ id: '', dariUnitId: '', keUnitId: '', tanggal: '', catatan: '' })
      setEditingItem(null)
    }
    setShowMutationModal(true)
  }

  const handleOpenDocumentModal = (item?: any) => {
    if (item) {
      setDocumentForm({
        id: item.id,
        jenisDokumenId: item.jenisDokumenId || '',
        nomorDokumen: item.nomorDokumen || '',
        tanggal: item.tanggal ? item.tanggal.split('T')[0] : '',
        file: null
      })
      setEditingItem(item)
    } else {
      setDocumentForm({ id: '', jenisDokumenId: '', nomorDokumen: '', tanggal: '', file: null })
      setEditingItem(null)
    }
    setShowDocumentModal(true)
  }

  const handleLifecycleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        assetId,
        tahap: lifecycleForm.tahap,
        tanggal: lifecycleForm.tanggal,
        catatan: lifecycleForm.catatan
      }

      if (editingItem) {
        await assetLifecycleApi.update(editingItem.id, payload)
        showAlert('success', 'Lifecycle berhasil diupdate')
      } else {
        await assetLifecycleApi.create(payload)
        showAlert('success', 'Lifecycle berhasil ditambahkan')
      }

      setLifecycleForm({ id: '', tahap: '', tanggal: '', catatan: '' })
      setEditingItem(null)
      setShowLifecycleModal(false)
      onSuccess()
    } catch (error) {
      showAlert('error', editingItem ? 'Gagal mengupdate lifecycle' : 'Gagal menambahkan lifecycle')
    }
  }

  const handleDeleteLifecycle = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus lifecycle ini?')) {
      try {
        await assetLifecycleApi.delete(id)
        showAlert('success', 'Lifecycle berhasil dihapus')
        onSuccess()
      } catch (error) {
        showAlert('error', 'Gagal menghapus lifecycle')
      }
    }
  }

  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        assetId,
        jenisMaintenanceId: maintenanceForm.jenisMaintenanceId,
        status: maintenanceForm.status,
        tanggalDijadwalkan: maintenanceForm.tanggalDijadwalkan,
        tanggalPelaksanaan: maintenanceForm.tanggalPelaksanaan || undefined,
        tanggalSelesai: maintenanceForm.tanggalSelesai || undefined,
        biaya: maintenanceForm.biaya ? Number(maintenanceForm.biaya) : undefined,
        penyedia: maintenanceForm.penyedia || undefined,
        catatan: maintenanceForm.catatan || undefined
      }

      if (editingItem) {
        await assetMaintenanceApi.update(editingItem.id, payload)
        showAlert('success', 'Maintenance berhasil diupdate')
      } else {
        await assetMaintenanceApi.create(payload)
        showAlert('success', 'Maintenance berhasil ditambahkan')
      }

      setMaintenanceForm({
        id: '',
        jenisMaintenanceId: '',
        status: undefined,
        tanggalDijadwalkan: '',
        tanggalPelaksanaan: '',
        tanggalSelesai: '',
        biaya: 0,
        penyedia: '',
        catatan: ''
      })
      setEditingItem(null)
      setShowMaintenanceModal(false)
      onSuccess()
    } catch (error) {
      showAlert('error', editingItem ? 'Gagal mengupdate maintenance' : 'Gagal menambahkan maintenance')
    }
  }

  const handleDeleteMaintenance = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus maintenance ini?')) {
      try {
        await assetMaintenanceApi.delete(id)
        showAlert('success', 'Maintenance berhasil dihapus')
        onSuccess()
      } catch (error) {
        showAlert('error', 'Gagal menghapus maintenance')
      }
    }
  }

  const handleMutationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        assetId,
        dariUnitId: mutationForm.dariUnitId,
        keUnitId: mutationForm.keUnitId,
        tanggal: mutationForm.tanggal,
        catatan: mutationForm.catatan
      }

      if (editingItem) {
        await assetMutationApi.update(editingItem.id, payload)
        showAlert('success', 'Mutasi berhasil diupdate')
      } else {
        await assetMutationApi.create(payload)
        showAlert('success', 'Mutasi berhasil ditambahkan')
      }

      setMutationForm({ id: '', dariUnitId: '', keUnitId: '', tanggal: '', catatan: '' })
      setEditingItem(null)
      setShowMutationModal(false)
      onSuccess()
    } catch (error) {
      showAlert('error', editingItem ? 'Gagal mengupdate mutasi' : 'Gagal menambahkan mutasi')
    }
  }

  const handleDeleteMutation = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus mutasi ini?')) {
      try {
        await assetMutationApi.delete(id)
        showAlert('success', 'Mutasi berhasil dihapus')
        onSuccess()
      } catch (error) {
        showAlert('error', 'Gagal menghapus mutasi')
      }
    }
  }

  const handleDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setUploadingFile(true)

      const formData = new FormData()

      if (documentForm.file) {
        formData.append('file', documentForm.file)
      }

      formData.append('assetId', assetId)
      formData.append('jenisDokumenId', documentForm.jenisDokumenId)
      formData.append('nomorDokumen', documentForm.nomorDokumen)
      formData.append('tanggal', documentForm.tanggal)

      if (editingItem) {
        await assetDocumentApi.update(editingItem.id, formData)
        showAlert('success', 'Dokumen berhasil diupdate')
      } else {
        await assetDocumentApi.create(formData)
        showAlert('success', 'Dokumen berhasil ditambahkan')
      }

      setDocumentForm({ id: '', jenisDokumenId: '', nomorDokumen: '', tanggal: '', file: null })
      setEditingItem(null)
      setShowDocumentModal(false)
      onSuccess()
    } catch (error) {
      showAlert('error', editingItem ? 'Gagal mengupdate dokumen' : 'Gagal menambahkan dokumen')
    } finally {
      setUploadingFile(false)
    }
  }

  const handleViewDocument = (filePath: string, fileName: string) => {
    if (!filePath) {
      showAlert('warning', 'File tidak tersedia')
      return
    }

    const fileExtension = filePath.split('.').pop()?.toLowerCase()
    const viewableExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif']

    if (viewableExtensions.includes(fileExtension || '')) {
      window.open(filePath, '_blank')
    } else {
      const link = document.createElement('a')
      link.href = filePath
      link.download = fileName || 'document'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDeleteDocument = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) {
      try {
        await assetDocumentApi.delete(id)
        showAlert('success', 'Dokumen berhasil dihapus')
        onSuccess()
      } catch (error) {
        showAlert('error', 'Gagal menghapus dokumen')
      }
    }
  }

  return (
    <>
      <Tab.Container defaultActiveKey="lifecycle">
        <Nav variant="pills" className="mb-3">
          <Nav.Item>
            <Nav.Link eventKey="lifecycle" className="d-flex align-items-center gap-2">
              <IconifyIcon icon="tabler:timeline" />
              Lifecycle ({lifecycle.length})
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="maintenance" className="d-flex align-items-center gap-2">
              <IconifyIcon icon="tabler:tool" />
              Maintenance ({maintenance.length})
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="mutation" className="d-flex align-items-center gap-2">
              <IconifyIcon icon="tabler:arrows-exchange" />
              Mutasi ({mutations.length})
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="documents" className="d-flex align-items-center gap-2">
              <IconifyIcon icon="tabler:file-text" />
              Dokumen ({documents.length})
            </Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="lifecycle">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-semibold">Riwayat Lifecycle</h6>
              <Button size="sm" variant="primary" onClick={() => handleOpenLifecycleModal()}>
                <IconifyIcon icon="tabler:plus" className="me-1" />
                Tambah
              </Button>
            </div>
            {lifecycle.length === 0 ? (
              <div className="text-center py-4 border rounded">
                <IconifyIcon icon="tabler:timeline" className="fs-1 text-muted mb-2" />
                <p className="text-muted mb-0">Belum ada riwayat lifecycle</p>
              </div>
            ) : (
              <div className="vstack gap-2">
                {lifecycle.map((item) => (
                  <Card key={item.id} className="border">
                    <Card.Body className="p-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1 fw-semibold">{safeString(item.tahap)}</h6>
                          <p className="text-muted mb-1 fs-13">{formatDate(item.tanggal)}</p>
                          {item.catatan && <p className="text-muted mb-0 fs-14">{safeString(item.catatan)}</p>}
                        </div>
                        <Dropdown>
                          <DropdownToggle as={'a'} className="drop-arrow-none fs-20 link-reset cursor-pointer">
                            <IconifyIcon icon='tabler:dots-vertical' />
                          </DropdownToggle>
                          <DropdownMenu align="end">
                            <DropdownItem onClick={() => handleOpenLifecycleModal(item)}>
                              <IconifyIcon icon='tabler:edit' className="me-2 text-warning" /> Edit
                            </DropdownItem>
                            <DropdownItem className="text-danger" onClick={() => handleDeleteLifecycle(item.id)}>
                              <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            )}
          </Tab.Pane>

          <Tab.Pane eventKey="maintenance">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-semibold">Riwayat Maintenance</h6>
              <Button size="sm" variant="primary" onClick={() => handleOpenMaintenanceModal()}>
                <IconifyIcon icon="tabler:plus" className="me-1" />
                Tambah
              </Button>
            </div>
            {maintenance.length === 0 ? (
              <div className="text-center py-4 border rounded">
                <IconifyIcon icon="tabler:tool" className="fs-1 text-muted mb-2" />
                <p className="text-muted mb-0">Belum ada riwayat maintenance</p>
              </div>
            ) : (
              <div className="vstack gap-2">
                {maintenance.map((item) => (
                  <Card key={item.id} className="border">
                    <Card.Body className="p-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1 fw-semibold">{safeString(item.jenisMaintenance?.nama || item.jenis)}</h6>
                          <div className="mb-2">
                            {item.status && (
                              <Badge
                                bg={
                                  item.status === 'scheduled' ? 'warning-subtle' :
                                    item.status === 'in_progress' ? 'primary-subtle' :
                                      item.status === 'completed' ? 'success-subtle' :
                                        item.status === 'cancelled' ? 'danger-subtle' :
                                          'info-subtle'
                                }
                                className={`text-${item.status === 'scheduled' ? 'warning' :
                                  item.status === 'in_progress' ? 'primary' :
                                    item.status === 'completed' ? 'success' :
                                      item.status === 'cancelled' ? 'danger' :
                                        'info'
                                  }`}
                              >
                                {MaintenanceStatus[item.status as keyof typeof MaintenanceStatus]}
                              </Badge>
                            )}
                          </div>
                          <p className="text-muted mb-1 fs-13">
                            <strong>Dijadwalkan:</strong> {formatDate(item.tanggalDijadwalkan)}
                          </p>
                          {item.tanggalPelaksanaan && (
                            <p className="text-muted mb-1 fs-13">
                              <strong>Pelaksanaan:</strong> {formatDate(item.tanggalPelaksanaan)}
                            </p>
                          )}
                          {item.tanggalSelesai && (
                            <p className="text-muted mb-1 fs-13">
                              <strong>Selesai:</strong> {formatDate(item.tanggalSelesai)}
                            </p>
                          )}
                          {item.penyedia && <p className="text-muted mb-1 fs-14">Penyedia: {safeString(item.penyedia)}</p>}
                          {item.catatan && <p className="text-muted mb-0 fs-14">{safeString(item.catatan)}</p>}
                        </div>
                        <div className="d-flex align-items-start gap-2">
                          {item.biaya && (
                            <Badge bg="warning-subtle" className="text-warning">
                              {formatCurrency(item.biaya)}
                            </Badge>
                          )}
                          <Dropdown>
                            <DropdownToggle as={'a'} className="drop-arrow-none fs-20 link-reset cursor-pointer">
                              <IconifyIcon icon='tabler:dots-vertical' />
                            </DropdownToggle>
                            <DropdownMenu align="end">
                              <DropdownItem onClick={() => handleOpenMaintenanceModal(item)}>
                                <IconifyIcon icon='tabler:edit' className="me-2 text-warning" /> Edit
                              </DropdownItem>
                              <DropdownItem className="text-danger" onClick={() => handleDeleteMaintenance(item.id)}>
                                <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            )}
          </Tab.Pane>

          <Tab.Pane eventKey="mutation">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-semibold">Riwayat Mutasi</h6>
              <Button size="sm" variant="primary" onClick={() => handleOpenMutationModal()}>
                <IconifyIcon icon="tabler:plus" className="me-1" />
                Tambah
              </Button>
            </div>
            {mutations.length === 0 ? (
              <div className="text-center py-4 border rounded">
                <IconifyIcon icon="tabler:arrows-exchange" className="fs-1 text-muted mb-2" />
                <p className="text-muted mb-0">Belum ada riwayat mutasi</p>
              </div>
            ) : (
              <div className="vstack gap-2">
                {mutations.map((item) => (
                  <Card key={item.id} className="border">
                    <Card.Body className="p-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center gap-3 mb-2">
                            <div className="flex-grow-1">
                              <p className="text-muted mb-1 fs-13">Dari</p>
                              <p className="mb-0 fw-semibold">{safeString(item.dariUnit?.nama || item.dariUnit)}</p>
                            </div>
                            <IconifyIcon icon="tabler:arrow-right" className="text-muted" />
                            <div className="flex-grow-1">
                              <p className="text-muted mb-1 fs-13">Ke</p>
                              <p className="mb-0 fw-semibold">{safeString(item.keUnit?.nama || item.keUnit)}</p>
                            </div>
                          </div>
                          <p className="text-muted mb-1 fs-13">{formatDate(item.tanggal)}</p>
                          {item.catatan && <p className="text-muted mb-0 fs-14">{safeString(item.catatan)}</p>}
                        </div>
                        <Dropdown>
                          <DropdownToggle as={'a'} className="drop-arrow-none fs-20 link-reset cursor-pointer">
                            <IconifyIcon icon='tabler:dots-vertical' />
                          </DropdownToggle>
                          <DropdownMenu align="end">
                            <DropdownItem onClick={() => handleOpenMutationModal(item)}>
                              <IconifyIcon icon='tabler:edit' className="me-2 text-warning" /> Edit
                            </DropdownItem>
                            <DropdownItem className="text-danger" onClick={() => handleDeleteMutation(item.id)}>
                              <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            )}
          </Tab.Pane>

          <Tab.Pane eventKey="documents">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-semibold">Dokumen Asset</h6>
              <Button size="sm" variant="primary" onClick={() => handleOpenDocumentModal()}>
                <IconifyIcon icon="tabler:plus" className="me-1" />
                Tambah
              </Button>
            </div>
            {documents.length === 0 ? (
              <div className="text-center py-4 border rounded">
                <IconifyIcon icon="tabler:file-text" className="fs-1 text-muted mb-2" />
                <p className="text-muted mb-0">Belum ada dokumen</p>
              </div>
            ) : (
              <div className="vstack gap-2">
                {documents.map((item) => (
                  <Card key={item.id} className="border">
                    <Card.Body className="p-3">
                      <div className="d-flex align-items-start justify-content-between">
                        <div className="d-flex align-items-start gap-3 flex-grow-1">
                          <IconifyIcon icon="tabler:file-text" className="fs-1 text-primary" />
                          <div className="flex-grow-1">
                            <h6 className="mb-1 fw-semibold">{safeString(item.jenisDokumen?.nama || item.jenisDokumen)}</h6>
                            <p className="text-muted mb-1 fs-13">No. {safeString(item.nomorDokumen)}</p>
                            <p className="text-muted mb-0 fs-13">{formatDate(item.tanggal)}</p>
                          </div>
                        </div>
                        <div className="d-flex gap-2">
                          {item.filePath && (
                           <Button
                              size="sm"
                              variant="info"
                              onClick={() => assetDocumentApi.download(item.id)}
                            >
                              <IconifyIcon icon="tabler:download" className="me-1" />
                              Download
                            </Button>

                          )}
                          <Dropdown>
                            <DropdownToggle as={'a'} className="drop-arrow-none fs-20 link-reset cursor-pointer">
                              <IconifyIcon icon='tabler:dots-vertical' />
                            </DropdownToggle>
                            <DropdownMenu align="end">
                              <DropdownItem onClick={() => handleOpenDocumentModal(item)}>
                                <IconifyIcon icon='tabler:edit' className="me-2 text-warning" /> Edit
                              </DropdownItem>
                              <DropdownItem className="text-danger" onClick={() => handleDeleteDocument(item.id)}>
                                <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            )}
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      <Modal show={showLifecycleModal} onHide={() => setShowLifecycleModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingItem ? 'Edit' : 'Tambah'} Lifecycle</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleLifecycleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Tahap <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="text"
                value={lifecycleForm.tahap}
                onChange={(e) => setLifecycleForm({ ...lifecycleForm, tahap: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date"
                value={lifecycleForm.tanggal}
                onChange={(e) => setLifecycleForm({ ...lifecycleForm, tanggal: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Catatan</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={lifecycleForm.catatan}
                onChange={(e) => setLifecycleForm({ ...lifecycleForm, catatan: e.target.value })}
              />
            </Form.Group>
            <div className="d-flex gap-2 justify-content-end">
              <Button variant="danger" onClick={() => setShowLifecycleModal(false)}>Batal</Button>
              <Button variant="primary" type="submit">{editingItem ? 'Update' : 'Tambah'}</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showMaintenanceModal} onHide={() => setShowMaintenanceModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingItem ? 'Edit' : 'Tambah'} Maintenance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleMaintenanceSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Jenis Maintenance <span className="text-danger">*</span></Form.Label>
              <Form.Select
                value={maintenanceForm.jenisMaintenanceId}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, jenisMaintenanceId: e.target.value })}
                required
              >
                <option value="">Pilih Jenis Maintenance</option>
                {maintenanceTypes.map(type => (
                  <option key={type.id} value={type.id}>{type.nama}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={maintenanceForm.status || ''}
                onChange={(e) =>
                  setMaintenanceForm({
                    ...maintenanceForm,
                    status: (e.target.value as keyof typeof MaintenanceStatus) || undefined,
                  })
                }
              >
                <option value="">Pilih Status</option>
                {Object.entries(MaintenanceStatus).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </Form.Select>

            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal Dijadwalkan <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date"
                value={maintenanceForm.tanggalDijadwalkan}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, tanggalDijadwalkan: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal Pelaksanaan</Form.Label>
              <Form.Control
                type="date"
                value={maintenanceForm.tanggalPelaksanaan}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, tanggalPelaksanaan: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal Selesai</Form.Label>
              <Form.Control
                type="date"
                value={maintenanceForm.tanggalSelesai}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, tanggalSelesai: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Biaya (IDR)</Form.Label>
              <Form.Control
                type="number"
                value={maintenanceForm.biaya}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, biaya: Number(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Penyedia</Form.Label>
              <Form.Control
                type="text"
                value={maintenanceForm.penyedia}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, penyedia: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Catatan</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={maintenanceForm.catatan}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, catatan: e.target.value })}
              />
            </Form.Group>
            <div className="d-flex gap-2 justify-content-end">
              <Button variant="danger" onClick={() => setShowMaintenanceModal(false)}>Batal</Button>
              <Button variant="primary" type="submit">{editingItem ? 'Update' : 'Tambah'}</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showMutationModal} onHide={() => setShowMutationModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingItem ? 'Edit' : 'Tambah'} Mutasi</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleMutationSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Dari Unit <span className="text-danger">*</span></Form.Label>
              <Form.Select
                value={mutationForm.dariUnitId}
                onChange={(e) => setMutationForm({ ...mutationForm, dariUnitId: e.target.value })}
                required
              >
                <option value="">Pilih Unit Kerja</option>
                {workUnits.map(unit => (
                  <option key={unit.id} value={unit.id}>{unit.nama}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Ke Unit <span className="text-danger">*</span></Form.Label>
              <Form.Select
                value={mutationForm.keUnitId}
                onChange={(e) => setMutationForm({ ...mutationForm, keUnitId: e.target.value })}
                required
              >
                <option value="">Pilih Unit Kerja</option>
                {workUnits.map(unit => (
                  <option key={unit.id} value={unit.id}>{unit.nama}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date"
                value={mutationForm.tanggal}
                onChange={(e) => setMutationForm({ ...mutationForm, tanggal: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Catatan</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={mutationForm.catatan}
                onChange={(e) => setMutationForm({ ...mutationForm, catatan: e.target.value })}
              />
            </Form.Group>
            <div className="d-flex gap-2 justify-content-end">
              <Button variant="danger" onClick={() => setShowMutationModal(false)}>Batal</Button>
              <Button variant="primary" type="submit">{editingItem ? 'Update' : 'Tambah'}</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showDocumentModal} onHide={() => setShowDocumentModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingItem ? 'Edit' : 'Tambah'} Dokumen</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleDocumentSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Jenis Dokumen <span className="text-danger">*</span></Form.Label>
              <Form.Select
                value={documentForm.jenisDokumenId}
                onChange={(e) => setDocumentForm({ ...documentForm, jenisDokumenId: e.target.value })}
                required
              >
                <option value="">Pilih Jenis Dokumen</option>
                {documentTypes.map(type => (
                  <option key={type.id} value={type.id}>{type.nama}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nomor Dokumen <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="text"
                value={documentForm.nomorDokumen}
                onChange={(e) => setDocumentForm({ ...documentForm, nomorDokumen: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tanggal <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date"
                value={documentForm.tanggal}
                onChange={(e) => setDocumentForm({ ...documentForm, tanggal: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Upload File {!editingItem && <span className="text-danger">*</span>}</Form.Label>
              <Form.Control
                type="file"
                onChange={(e) => {
                  const target = e.target as HTMLInputElement
                  setDocumentForm({ ...documentForm, file: target.files?.[0] || null })
                }}
                required={!editingItem}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              />
              <Form.Text className="text-muted">
                Format: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 5MB)
              </Form.Text>
            </Form.Group>
            <div className="d-flex gap-2 justify-content-end">
              <Button variant="danger" onClick={() => setShowDocumentModal(false)}>Batal</Button>
              <Button variant="primary" type="submit" disabled={uploadingFile}>
                {uploadingFile ? 'Uploading...' : editingItem ? 'Update' : 'Tambah'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default AssetHistory