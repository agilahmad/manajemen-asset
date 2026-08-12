'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { Button, Card, CardHeader, Modal, Form, Nav, Badge, Alert } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import { assetApi, assetMaintenanceApi, jenisMaintenanceApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

interface Asset {
  id: string
  name: string
  assetType?: { name: string }
  serialNumber: string
}

interface JenisMaintenance {
  id: string
  kode: string
  nama: string
  deskripsi?: string
}

interface MaintenanceRecord {
  id: string
  assetId: string
  jenisMaintenanceId: string
  jenisMaintenance?: JenisMaintenance
  status: string
  tanggalDijadwalkan: string
  tanggalPelaksanaan?: string
  tanggalSelesai?: string
  biaya?: number
  penyedia?: string
  catatan?: string
}

interface FormData {
  assetId: string
  jenisMaintenanceId: string
  status: string
  tanggalDijadwalkan: string
  tanggalPelaksanaan: string
  tanggalSelesai: string
  biaya: string
  penyedia: string
  catatan: string
}

interface MaintenanceDetailCardProps {
  assetId: string
}

const MaintenanceDetailCard: React.FC<MaintenanceDetailCardProps> = ({ assetId }) => {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [asset, setAsset] = useState<Asset | null>(null)
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([])
  const [jenisMaintenanceList, setJenisMaintenanceList] = useState<JenisMaintenance[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMaintenance, setEditingMaintenance] = useState<MaintenanceRecord | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [submitting, setSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  const [formData, setFormData] = useState<FormData>({
    assetId: assetId,
    jenisMaintenanceId: '',
    status: 'scheduled',
    tanggalDijadwalkan: '',
    tanggalPelaksanaan: '',
    tanggalSelesai: '',
    biaya: '0',
    penyedia: '',
    catatan: '',
  })

  useEffect(() => {
    loadAssetAndMaintenance()
    loadJenisMaintenance()
  }, [assetId])

  const loadJenisMaintenance = async () => {
    try {
      const response = await jenisMaintenanceApi.getAll()
      let jenisData = []
      if (Array.isArray(response.data)) {
        jenisData = response.data
      } else if (response.data && Array.isArray(response.data.data)) {
        jenisData = response.data.data
      }
      setJenisMaintenanceList(jenisData)
    } catch (error) {
      console.error('Failed to load jenis maintenance:', error)
    }
  }

  const loadAssetAndMaintenance = async () => {
    try {
      setLoading(true)
      const assetRes = await assetApi.getOne(assetId)
      const assetData = assetRes.data

      setAsset({
        id: assetData.id,
        name: assetData.namaAset || assetData.name || 'Aset Tanpa Nama',
        assetType: assetData.assetType,
        serialNumber: assetData.nomorSeri || assetData.serialNumber || 'Tanpa Serial',
      })

      await loadMaintenanceRecords(assetId)
    } catch (error) {
      console.error('Failed to load asset:', error)
      showAlert('error', 'Gagal memuat detail aset')
    } finally {
      setLoading(false)
    }
  }

  const loadMaintenanceRecords = async (assetId: string) => {
    try {
      const response = await assetApi.getMaintenance(assetId)

      let records = []
      if (Array.isArray(response.data)) {
        records = response.data
      } else if (response.data && Array.isArray(response.data.data)) {
        records = response.data.data
      }

      const sortedRecords = records.map((r: any) => ({
        id: r.id,
        assetId: r.assetId,
        jenisMaintenanceId: r.jenisMaintenanceId,
        jenisMaintenance: r.jenisMaintenance,
        status: r.status || 'scheduled',
        tanggalDijadwalkan: r.tanggalDijadwalkan,
        tanggalPelaksanaan: r.tanggalPelaksanaan,
        tanggalSelesai: r.tanggalSelesai,
        biaya: r.biaya !== undefined && r.biaya !== null ? r.biaya : 0,
        penyedia: r.penyedia || 'Tidak ditentukan',
        catatan: r.catatan || '',
      })).sort((a: any, b: any) =>
        new Date(b.tanggalDijadwalkan).getTime() - new Date(a.tanggalDijadwalkan).getTime()
      )

      setMaintenanceRecords(sortedRecords)
    } catch (error) {
      console.error('Failed to load maintenance records:', error)
      showAlert('error', 'Gagal memuat data pemeliharaan')
      setMaintenanceRecords([])
    }
  }

  const handleOpenModal = (record?: MaintenanceRecord) => {
    if (record) {
      setEditingMaintenance(record)
      setFormData({
        assetId: record.assetId,
        jenisMaintenanceId: record.jenisMaintenanceId,
        status: record.status,
        tanggalDijadwalkan: record.tanggalDijadwalkan.split('T')[0],
        tanggalPelaksanaan: record.tanggalPelaksanaan ? record.tanggalPelaksanaan.split('T')[0] : '',
        tanggalSelesai: record.tanggalSelesai ? record.tanggalSelesai.split('T')[0] : '',
        biaya: record.biaya?.toString() || '0',
        penyedia: record.penyedia || '',
        catatan: record.catatan || '',
      })
    } else {
      setEditingMaintenance(null)
      setFormData({
        assetId: assetId,
        jenisMaintenanceId: '',
        status: 'scheduled',
        tanggalDijadwalkan: '',
        tanggalPelaksanaan: '',
        tanggalSelesai: '',
        biaya: '0',
        penyedia: '',
        catatan: '',
      })
    }
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditingMaintenance(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const costNum = parseFloat(formData.biaya)
    if (isNaN(costNum)) {
      showAlert('error', 'Biaya harus berupa angka yang valid')
      return
    }

    const payload: any = {
      assetId: formData.assetId,
      jenisMaintenanceId: formData.jenisMaintenanceId,
      status: formData.status,
      tanggalDijadwalkan: formData.tanggalDijadwalkan,
      biaya: costNum,
      penyedia: formData.penyedia,
      catatan: formData.catatan,
    }

    if (formData.tanggalPelaksanaan) {
      payload.tanggalPelaksanaan = formData.tanggalPelaksanaan
    }

    if (formData.tanggalSelesai) {
      payload.tanggalSelesai = formData.tanggalSelesai
    }

    try {
      setSubmitting(true)
      if (editingMaintenance) {
        await assetMaintenanceApi.update(editingMaintenance.id, payload)
        showAlert('success', 'Data pemeliharaan berhasil diperbarui')
      } else {
        await assetMaintenanceApi.create(payload)
        showAlert('success', 'Data pemeliharaan berhasil ditambahkan')
      }

      handleCloseModal()
      await loadMaintenanceRecords(assetId)
    } catch (error: any) {
      console.error('Submit error:', error)
      showAlert(error.response?.data?.message || 'error', 'Gagal menyimpan data pemeliharaan')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (recordId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data pemeliharaan ini?')) {
      return
    }

    try {
      await assetMaintenanceApi.delete(recordId)
      showAlert('success', 'Data pemeliharaan berhasil dihapus')
      await loadMaintenanceRecords(assetId)
    } catch (error: any) {
      console.error('Delete error:', error)
      showAlert(error.response?.data?.message || 'Gagal menghapus data pemeliharaan', 'error')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'info'
      case 'in_progress': return 'warning'
      case 'completed': return 'success'
      case 'cancelled': return 'secondary'
      default: return 'secondary'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Dijadwalkan'
      case 'in_progress': return 'Dalam Proses'
      case 'completed': return 'Selesai'
      case 'cancelled': return 'Dibatalkan'
      default: return status
    }
  }

  const getTypeIcon = (jenisNama?: string) => {
    if (!jenisNama) return 'tabler:tools'
    const nama = jenisNama.toLowerCase()
    if (nama.includes('preventive') || nama.includes('pencegahan')) return 'tabler:shield-check'
    if (nama.includes('corrective') || nama.includes('perbaikan')) return 'tabler:tool'
    if (nama.includes('inspection') || nama.includes('inspeksi')) return 'tabler:search'
    if (nama.includes('upgrade')) return 'tabler:arrow-up'
    return 'tabler:tools'
  }

  const statusCounts = useMemo(() => {
    return {
      all: maintenanceRecords.length,
      scheduled: maintenanceRecords.filter(r => r.status === 'scheduled').length,
      in_progress: maintenanceRecords.filter(r => r.status === 'in_progress').length,
      completed: maintenanceRecords.filter(r => r.status === 'completed').length,
    }
  }, [maintenanceRecords])

  const upcomingMaintenance = useMemo(() => {
    const now = new Date()
    const oneMonthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    return maintenanceRecords.filter(record => {
      if (record.status !== 'scheduled') return false
      const maintenanceDate = new Date(record.tanggalDijadwalkan)
      return maintenanceDate >= now && maintenanceDate <= oneMonthFromNow
    }).sort((a, b) => new Date(a.tanggalDijadwalkan).getTime() - new Date(b.tanggalDijadwalkan).getTime())
  }, [maintenanceRecords])

  const filteredRecords = useMemo(() => {
    return maintenanceRecords.filter(record => {
      const matchesStatus = filterStatus === 'all' || record.status === filterStatus
      const matchesType = filterType === 'all' || record.jenisMaintenanceId === filterType
      const matchesSearch = searchQuery === '' ||
        (record.catatan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.penyedia || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.jenisMaintenance?.nama || '').toLowerCase().includes(searchQuery.toLowerCase())

      return matchesStatus && matchesType && matchesSearch
    })
  }, [maintenanceRecords, filterStatus, filterType, searchQuery])

  if (loading) {
    return (
      <Card>
        <div className="p-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat...</span>
          </div>
          <p className="text-muted mt-3">Memuat detail pemeliharaan...</p>
        </div>
      </Card>
    )
  }

  return (
    <>
      <Card className="mb-3">
        <CardHeader className="border-bottom d-flex flex-wrap align-items-center gap-2">
          <div className="flex-grow-1">
            <div className="mb-2">
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => router.push('/maintenance')}
              >
                <IconifyIcon icon="tabler:arrow-left" className="me-1" />
                Kembali ke Daftar Aset
              </Button>
            </div>
            <h4 className="mb-1">{asset?.name}</h4>
            <div className="d-flex align-items-center gap-2 flex-wrap text-muted fs-13">
              <span>{asset?.assetType?.name || 'Tanpa Tipe'}</span>
              <span>•</span>
              <span>{asset?.serialNumber}</span>
              <span>•</span>
              <span className="fw-semibold text-body">{maintenanceRecords.length} catatan</span>
            </div>
          </div>
          <Can permissions={['maintenance.create']}>
            <Button variant="primary" onClick={() => handleOpenModal()}>
              <IconifyIcon icon="tabler:plus" className="me-1" />
              Tambah Pemeliharaan
            </Button>
          </Can>
        </CardHeader>
      </Card>

      {upcomingMaintenance.length > 0 && (
        <Alert variant="info" className="d-flex align-items-start gap-2 mb-3">
          <IconifyIcon icon="tabler:alert-circle" className="fs-5 mt-1" />
          <div className="flex-grow-1">
            <strong>Pemeliharaan Mendatang (30 Hari ke Depan)</strong>
            <p className="mb-2 fs-13">{upcomingMaintenance.length} pemeliharaan terjadwal</p>
            <div className="d-flex flex-column gap-2">
              {upcomingMaintenance.map((record) => (
                <div key={record.id} className="d-flex align-items-center gap-2 fs-13">
                  <IconifyIcon icon={getTypeIcon(record.jenisMaintenance?.nama)} />
                  <span className="badge bg-dark text-uppercase">{record.jenisMaintenance?.nama || 'Tidak Diketahui'}</span>
                  <span>{record.catatan || 'Tanpa deskripsi'}</span>
                  <span className="ms-auto text-nowrap">
                    <IconifyIcon icon="tabler:calendar" className="me-1" />
                    {new Date(record.tanggalDijadwalkan).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-bottom card-tabs">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <div className="position-relative flex-grow-1">
              <input 
                type="text" 
                className="form-control ps-4" 
                placeholder="Cari catatan pemeliharaan..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
            </div>
            <select 
              className="form-select" 
              style={{ width: 'auto' }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">Semua Tipe</option>
              {jenisMaintenanceList.map(jenis => (
                <option key={jenis.id} value={jenis.id}>{jenis.nama}</option>
              ))}
            </select>
          </div>

          <Nav variant="tabs" className="nav-bordered">
            {[
              { key: 'all', label: 'Semua', count: statusCounts.all },
              { key: 'scheduled', label: 'Dijadwalkan', count: statusCounts.scheduled },
              { key: 'in_progress', label: 'Dalam Proses', count: statusCounts.in_progress },
              { key: 'completed', label: 'Selesai', count: statusCounts.completed },
            ].map(filter => (
              <Nav.Item key={filter.key}>
                <Nav.Link 
                  active={filterStatus === filter.key}
                  onClick={() => setFilterStatus(filter.key)}
                  className="cursor-pointer"
                >
                  {filter.label}
                  <Badge bg="secondary" className="badge-soft ms-2">{filter.count}</Badge>
                </Nav.Link>
              </Nav.Item>
            ))}
          </Nav>
        </CardHeader>

        {filteredRecords.length === 0 ? (
          <div className="p-5 text-center">
            <IconifyIcon icon="tabler:tools" className="fs-1 text-muted mb-3" />
            <h5 className="text-muted">Tidak ada catatan pemeliharaan</h5>
            <p className="text-muted mb-3">
              {maintenanceRecords.length === 0
                ? 'Mulai lacak pemeliharaan untuk aset ini'
                : 'Coba sesuaikan filter atau kata kunci pencarian Anda'
              }
            </p>
            <Can permissions={['maintenance.create']}>
              <Button variant="primary" onClick={() => handleOpenModal()}>
                <IconifyIcon icon="tabler:plus" className="me-1" />
                Tambah Catatan Pemeliharaan
              </Button>
            </Can>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover text-nowrap mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="ps-3">
                    <input type="checkbox" className="form-check-input" />
                  </th>
                  <th className="fs-12 text-uppercase text-muted">Tipe</th>
                  <th className="fs-12 text-uppercase text-muted">Deskripsi</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal Jadwal</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal Pelaksanaan</th>
                  <th className="fs-12 text-uppercase text-muted">Dilakukan Oleh</th>
                  <th className="fs-12 text-uppercase text-muted">Biaya</th>
                  <th className="fs-12 text-uppercase text-muted">Status</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal Selesai</th>
                  <th className="text-center fs-12 text-uppercase text-muted" style={{ width: 150 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="ps-3">
                      <input type="checkbox" className="form-check-input" />
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <IconifyIcon icon={getTypeIcon(record.jenisMaintenance?.nama)} className="fs-5" />
                        <span className="badge bg-dark text-uppercase fs-11">
                          {record.jenisMaintenance?.nama || 'Tidak Diketahui'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <h6 className="fs-14 mb-0">{record.catatan || 'Tanpa deskripsi'}</h6>
                      {record.jenisMaintenance?.deskripsi && (
                        <small className="text-muted fst-italic">{record.jenisMaintenance.deskripsi}</small>
                      )}
                    </td>
                    <td>
                      <span className="text-muted fs-13">
                        <IconifyIcon icon="tabler:calendar" className="me-1" />
                        {new Date(record.tanggalDijadwalkan).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td>
                      {record.tanggalPelaksanaan ? (
                        <span className="text-muted fs-13">
                          <IconifyIcon icon="tabler:calendar-check" className="me-1" />
                          {new Date(record.tanggalPelaksanaan).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <span className="text-muted">
                        <IconifyIcon icon="tabler:user" className="me-1" />
                        {record.penyedia}
                      </span>
                    </td>
                    <td>
                      <span className="text-muted">
                        <IconifyIcon icon="tabler:currency-dollar" className="me-1" />
                        Rp {Number(record.biaya).toLocaleString('id-ID')}
                      </span>
                    </td>
                    <td>
                      <Badge bg={getStatusColor(record.status)} className="badge-soft">
                        {getStatusLabel(record.status)}
                      </Badge>
                    </td>
                    <td>
                      {record.tanggalSelesai ? (
                        <span className="text-muted fs-13">
                          <IconifyIcon icon="tabler:clock" className="me-1" />
                          {new Date(record.tanggalSelesai).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="pe-3">
                      <div className="hstack gap-1 justify-content-end">
                        <Can permissions={['maintenance.update']}>
                          <Button 
                            variant="soft-primary" 
                            size="sm" 
                            className="btn-icon rounded-circle"
                            onClick={() => handleOpenModal(record)}
                          >
                            <IconifyIcon icon="tabler:edit" />
                          </Button>
                        </Can>
                        <Can permissions={['maintenance.delete']}>
                          <Button 
                            variant="soft-danger" 
                            size="sm" 
                            className="btn-icon rounded-circle"
                            onClick={() => handleDelete(record.id)}
                          >
                            <IconifyIcon icon="tabler:trash" />
                          </Button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal show={modalOpen} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingMaintenance ? 'Edit Catatan Pemeliharaan' : 'Tambah Catatan Pemeliharaan'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Alert variant="info" className="d-flex align-items-start gap-2 mb-3">
              <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
              <div>
                <strong>Informasi Penting:</strong>
                <p className="mb-0 small">Isi semua detail pemeliharaan dengan akurat untuk pelacakan yang lebih baik</p>
              </div>
            </Alert>

            <div className="row g-3">
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Tipe Pemeliharaan *</Form.Label>
                  <Form.Select
                    value={formData.jenisMaintenanceId}
                    onChange={(e) => setFormData({ ...formData, jenisMaintenanceId: e.target.value })}
                    required
                  >
                    <option value="">Pilih tipe...</option>
                    {jenisMaintenanceList.map(jenis => (
                      <option key={jenis.id} value={jenis.id}>
                        {jenis.nama}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Status *</Form.Label>
                  <Form.Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    <option value="scheduled">Dijadwalkan</option>
                    <option value="in_progress">Dalam Proses</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                  </Form.Select>
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group>
                  <Form.Label>Tanggal Jadwal *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggalDijadwalkan}
                    onChange={(e) => setFormData({ ...formData, tanggalDijadwalkan: e.target.value })}
                    required
                  />
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group>
                  <Form.Label>Tanggal Pelaksanaan</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggalPelaksanaan}
                    onChange={(e) => setFormData({ ...formData, tanggalPelaksanaan: e.target.value })}
                  />
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group>
                  <Form.Label>Tanggal Selesai</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggalSelesai}
                    onChange={(e) => setFormData({ ...formData, tanggalSelesai: e.target.value })}
                  />
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Dilakukan Oleh</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.penyedia}
                    onChange={(e) => setFormData({ ...formData, penyedia: e.target.value })}
                    placeholder="Masukkan nama teknisi/penyedia"
                  />
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Biaya (Rp)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.biaya}
                    onChange={(e) => setFormData({ ...formData, biaya: e.target.value })}
                    placeholder="0"
                    step="0.01"
                    min="0"
                  />
                </Form.Group>
              </div>

              <div className="col-12">
                <Form.Group>
                  <Form.Label>Catatan</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={formData.catatan}
                    onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                    placeholder="Masukkan catatan pemeliharaan, observasi, atau detail tambahan..."
                  />
                </Form.Group>
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={handleCloseModal}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Menyimpan...
              </>
            ) : (
              <>
                <IconifyIcon icon="tabler:check" className="me-1" />
                {editingMaintenance ? 'Perbarui' : 'Simpan'} Catatan
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default MaintenanceDetailCard