'use client';

import React, { useEffect, useState } from 'react'
import { Card, Row, Col, Button, Modal, Form, Badge, Dropdown, DropdownToggle, DropdownMenu, DropdownItem, Pagination, CardBody } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import { assetApi, assetTypeApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

const AssetManager = () => {
  const router = useRouter()
  const { showAlert } = useAlert()

  const [assets, setAssets] = useState<any[]>([])
  const [assetTypes, setAssetTypes] = useState<any[]>([])
  const [filteredAssets, setFilteredAssets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  const [stats, setStats] = useState({
    total: 0,
    aktif: 0,
    maintenance: 0,
    rusak: 0,
    dihapus: 0
  })

  const [trends, setTrends] = useState({
    total: 0,
    aktif: 0,
    maintenance: 0,
    rusak: 0,
    dihapus: 0
  })

  const [formData, setFormData] = useState({
    kodeAset: '',
    namaAset: '',
    nomorSeri: '',
    assetTypeId: '',
    status: 'aktif',
    kondisi: '',
    tahunPerolehan: new Date().getFullYear(),
    nilaiPerolehan: 0,
    sumberAnggaran: '',
    brand: '',
    model: '',
    catatan: '',
  })

  const normalizeStatusToLower = (status: string): string => {
    if (!status) return ''
    return status.toLowerCase().trim()
  }

  const normalizeStatusToUpper = (status: string): string => {
    if (!status) return ''
    return status.toUpperCase().trim()
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [assets, searchTerm, filterType, filterStatus])

  const loadData = async () => {
    try {
      setLoading(true)
      const [assetsRes, typesRes] = await Promise.all([
        assetApi.getAll(),
        assetTypeApi.getAll()
      ])

      const assetsData = assetsRes.data.data || assetsRes.data
      const typesData = typesRes.data.data || typesRes.data

      const assetArray = Array.isArray(assetsData) ? assetsData : []
      setAssets(assetArray)
      setAssetTypes(Array.isArray(typesData) ? typesData : [])

      calculateStats(assetArray)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
      setAssets([])
      setAssetTypes([])
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (assetsData: any[]) => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)

    const currentTotal = assetsData.length
    const currentAktif = assetsData.filter(a => normalizeStatusToLower(a.status) === 'aktif').length
    const currentMaintenance = assetsData.filter(a => normalizeStatusToLower(a.status) === 'maintenance').length
    const currentRusak = assetsData.filter(a => normalizeStatusToLower(a.status) === 'rusak').length
    const currentDihapus = assetsData.filter(a => normalizeStatusToLower(a.status) === 'dihapus').length

    const recentAssets = assetsData.filter(a => new Date(a.createdAt) >= thirtyDaysAgo)
    const olderAssets = assetsData.filter(a => {
      const created = new Date(a.createdAt)
      return created >= sixtyDaysAgo && created < thirtyDaysAgo
    })

    const recentTotal = recentAssets.length
    const olderTotal = olderAssets.length
    const recentAktif = recentAssets.filter(a => normalizeStatusToLower(a.status) === 'aktif').length
    const olderAktif = olderAssets.filter(a => normalizeStatusToLower(a.status) === 'aktif').length
    const recentMaintenance = recentAssets.filter(a => normalizeStatusToLower(a.status) === 'maintenance').length
    const olderMaintenance = olderAssets.filter(a => normalizeStatusToLower(a.status) === 'maintenance').length
    const recentRusak = recentAssets.filter(a => normalizeStatusToLower(a.status) === 'rusak').length
    const olderRusak = olderAssets.filter(a => normalizeStatusToLower(a.status) === 'rusak').length
    const recentDihapus = recentAssets.filter(a => normalizeStatusToLower(a.status) === 'dihapus').length
    const olderDihapus = olderAssets.filter(a => normalizeStatusToLower(a.status) === 'dihapus').length

    const calculateTrend = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0
      return Math.round(((current - previous) / previous) * 100)
    }

    setStats({
      total: currentTotal,
      aktif: currentAktif,
      maintenance: currentMaintenance,
      rusak: currentRusak,
      dihapus: currentDihapus
    })

    setTrends({
      total: calculateTrend(recentTotal, olderTotal),
      aktif: calculateTrend(recentAktif, olderAktif),
      maintenance: calculateTrend(recentMaintenance, olderMaintenance),
      rusak: calculateTrend(recentRusak, olderRusak),
      dihapus: calculateTrend(recentDihapus, olderDihapus)
    })
  }

  const applyFilters = () => {
    if (!Array.isArray(assets)) {
      setFilteredAssets([])
      return
    }

    let filtered = [...assets]

    if (searchTerm) {
      filtered = filtered.filter(asset =>
        asset.namaAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.kodeAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.nomorSeri?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterType) {
      filtered = filtered.filter(asset => asset.assetTypeId === filterType)
    }

    if (filterStatus) {
      const normalizedFilter = normalizeStatusToLower(filterStatus)
      filtered = filtered.filter(asset => normalizeStatusToLower(asset.status) === normalizedFilter)
    }

    setFilteredAssets(filtered)
    setCurrentPage(1)
  }

  const handleOpenModal = () => {
    setFormData({
      kodeAset: '',
      namaAset: '',
      nomorSeri: '',
      assetTypeId: '',
      status: 'aktif',
      kondisi: '',
      tahunPerolehan: new Date().getFullYear(),
      nilaiPerolehan: 0,
      sumberAnggaran: '',
      brand: '',
      model: '',
      catatan: '',
    })
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      kodeAset: formData.kodeAset,
      namaAset: formData.namaAset,
      nomorSeri: formData.nomorSeri || undefined,
      assetTypeId: formData.assetTypeId,
      status: normalizeStatusToLower(formData.status),
      kondisi: formData.kondisi,
      tahunPerolehan: Number(formData.tahunPerolehan),
      nilaiPerolehan: Number(formData.nilaiPerolehan),
      sumberAnggaran: formData.sumberAnggaran,
      spesifikasi: {
        brand: formData.brand,
        model: formData.model,
        catatan: formData.catatan,
      }
    }

    try {
      await assetApi.create(payload)
      showAlert('success', 'Asset berhasil ditambahkan')
      handleCloseModal()
      loadData()
    } catch (error: any) {
      console.error('Error creating asset:', error)
      showAlert('error', error.response?.data?.message || 'Gagal menambahkan asset')
    }
  }

  const handleDelete = async (assetId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus asset ini?')) {
      try {
        await assetApi.delete(assetId)
        showAlert('success', 'Asset berhasil dihapus')
        loadData()
      } catch (error) {
        showAlert('error', 'Gagal menghapus asset')
      }
    }
  }

  const getStatusBadge = (status: string) => {
    const normalized = normalizeStatusToLower(status)
    const badges: Record<string, string> = {
      aktif: 'success',
      maintenance: 'warning',
      rusak: 'danger',
      dihapus: 'secondary'
    }
    return badges[normalized] || 'secondary'
  }

  const getTypeIcon = (kategori: string) => {
    switch (kategori?.toLowerCase()) {
      case 'server':
        return 'tabler:server'
      case 'network':
        return 'tabler:network'
      case 'storage':
        return 'tabler:database'
      case 'workstation':
        return 'tabler:device-desktop'
      default:
        return 'tabler:box'
    }
  }

  const getTypeVariant = (kategori: string) => {
    switch (kategori?.toLowerCase()) {
      case 'server':
        return 'primary'
      case 'network':
        return 'success'
      case 'storage':
        return 'warning'
      case 'workstation':
        return 'info'
      default:
        return 'secondary'
    }
  }

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredAssets.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage)

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber)
  }

  const statCards = [
    {
      icon: 'tabler:layout-grid',
      title: 'Total Asset',
      value: stats.total,
      color: 'primary',
      trend: trends.total
    },
    {
      icon: 'tabler:circle-check',
      title: 'Asset Aktif',
      value: stats.aktif,
      color: 'success',
      trend: trends.aktif
    },
    {
      icon: 'tabler:tool',
      title: 'Maintenance',
      value: stats.maintenance,
      color: 'warning',
      trend: trends.maintenance
    },
    {
      icon: 'tabler:alert-triangle',
      title: 'Rusak',
      value: stats.rusak,
      color: 'danger',
      trend: trends.rusak
    },
    {
      icon: 'tabler:trash',
      title: 'Dihapus',
      value: stats.dihapus,
      color: 'secondary',
      trend: trends.dihapus
    }
  ]

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted fw-medium">Memuat data asset...</p>
        </Card.Body>
      </Card>
    )
  }

  return (
    <>
      <Row className="row-cols-xxl-5 row-cols-md-3 row-cols-1 mb-3">
        {statCards.map((stat, idx) => {
          const isNegative = stat.trend < 0
          const isPositive = stat.trend > 0
          const trendColor = isNegative ? 'danger' : isPositive ? 'success' : 'muted'
          const trendIcon = isNegative ? 'tabler:caret-down-filled' : isPositive ? 'tabler:caret-up-filled' : 'tabler:minus'
          const trendText = stat.trend === 0 ? 'No change' : `${Math.abs(stat.trend)}%`

          return (
            <Col key={idx}>
              <Card className="overflow-hidden border-0 shadow-sm">
                <CardBody>
                  <h5 className="text-muted fs-13 text-uppercase" title={stat.title}>
                    {stat.title}
                  </h5>
                  <div className="d-flex align-items-center gap-2 my-2 py-1">
                    <div className="user-img fs-42 flex-shrink-0">
                      <span className={`avatar-title text-bg-${stat.color} rounded-circle fs-22`}>
                        <IconifyIcon icon={stat.icon} />
                      </span>
                    </div>
                    <h3 className="mb-0 fw-bold">{stat.value}</h3>
                    <IconifyIcon
                      icon={stat.icon}
                      className="ms-auto display-1 position-absolute opacity-25 text-muted widget-icon"
                    />
                  </div>
                  <p className="mb-0 text-muted">
                    <span className={`text-${trendColor} me-2`}>
                      {trendText}
                      <IconifyIcon icon={trendIcon} />
                    </span>
                    <span className="text-nowrap">Last month</span>
                  </p>
                </CardBody>
              </Card>
            </Col>
          )
        })}
      </Row>

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Row className="mb-3">
            <Col lg={12}>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div className="d-flex flex-wrap gap-2">
                  <Button
                    variant={filterStatus === '' ? 'primary' : 'light'}
                    size="sm"
                    onClick={() => setFilterStatus('')}
                  >
                    Semua
                  </Button>

                  <Button
                    variant={normalizeStatusToLower(filterStatus) === 'aktif' ? 'success' : 'light'}
                    size="sm"
                    onClick={() => setFilterStatus('aktif')}
                  >
                    Aktif
                  </Button>

                  <Button
                    variant={normalizeStatusToLower(filterStatus) === 'maintenance' ? 'warning' : 'light'}
                    size="sm"
                    onClick={() => setFilterStatus('maintenance')}
                  >
                    Maintenance
                  </Button>

                  <Button
                    variant={normalizeStatusToLower(filterStatus) === 'rusak' ? 'danger' : 'light'}
                    size="sm"
                    onClick={() => setFilterStatus('rusak')}
                  >
                    Rusak
                  </Button>

                  <Button
                    variant={normalizeStatusToLower(filterStatus) === 'dihapus' ? 'secondary' : 'light'}
                    size="sm"
                    onClick={() => setFilterStatus('dihapus')}
                  >
                    Dihapus
                  </Button>
                </div>

                <div className="d-flex gap-2">
                  <div className="position-relative" style={{ width: '280px' }}>
                    <IconifyIcon
                      icon="tabler:search"
                      className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                    />
                    <input
                      type="text"
                      className="form-control ps-5 pe-3"
                      placeholder="Cari asset..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <Dropdown>
                    <DropdownToggle variant="light" className="d-flex align-items-center gap-2">
                      <IconifyIcon icon="tabler:filter" />
                      {filterType ? assetTypes.find(t => t.id === filterType)?.nama : 'Tipe Asset'}
                    </DropdownToggle>
                    <DropdownMenu>
                      <DropdownItem onClick={() => setFilterType('')}>
                        Semua Tipe
                      </DropdownItem>
                      {assetTypes.map((type) => (
                        <DropdownItem key={type.id} onClick={() => setFilterType(type.id)}>
                          {type.nama}
                        </DropdownItem>
                      ))}
                    </DropdownMenu>
                  </Dropdown>

                  <Can permissions={['asset.create']}>
                    <Button variant="success" onClick={handleOpenModal}>
                      <IconifyIcon icon="tabler:plus" className="me-1" />
                      Tambah Asset
                    </Button>
                  </Can>
                </div>
              </div>
            </Col>
          </Row>

          {currentItems.length === 0 ? (
            <div className="text-center py-5">
              <IconifyIcon icon="tabler:package" className="fs-1 text-muted mb-3" />
              <p className="text-muted fw-medium mt-2 mb-1">Asset tidak ditemukan</p>
              <p className="text-muted fs-13">Coba sesuaikan filter atau tambahkan asset baru</p>
            </div>
          ) : (
            <>
              <Row className="g-3">
                {currentItems.map((asset) => {
                  const displayStatus = normalizeStatusToUpper(asset.status)
                  return (
                    <Col key={asset.id} lg={4} md={6}>
                      <Card className="border shadow-sm h-100">
                        <Card.Body>
                          <div className="d-flex align-items-start justify-content-between mb-3">
                            <div className={`avatar-lg bg-${getTypeVariant(asset.assetType?.kategori)}-subtle rounded d-flex align-items-center justify-content-center`}>
                              <IconifyIcon
                                icon={getTypeIcon(asset.assetType?.kategori)}
                                className={`fs-1 text-${getTypeVariant(asset.assetType?.kategori)}`}
                              />
                            </div>
                            <Dropdown>
                              <DropdownToggle
                                as={'a'}
                                className="drop-arrow-none fs-20 link-reset cursor-pointer"
                              >
                                <IconifyIcon icon='tabler:dots-vertical' />
                              </DropdownToggle>
                              <DropdownMenu align="end">
                                <DropdownItem onClick={() => router.push(`/assets/${asset.id}`)}>
                                  <IconifyIcon icon='tabler:eye' className="me-2" /> Detail
                                </DropdownItem>
                                <Can permissions={['asset.delete']}>
                                  <DropdownItem className="text-danger" onClick={() => handleDelete(asset.id)}>
                                    <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                                  </DropdownItem>
                                </Can>
                              </DropdownMenu>
                            </Dropdown>
                          </div>

                          <div className="mb-3">
                            <h5 className="mb-1 fw-bold">
                              <a
                                href={`/assets/${asset.id}`}
                                className="text-reset text-decoration-none"
                                onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                                  e.preventDefault()
                                  router.push(`/assets/${asset.id}`)
                                }}
                              >
                                {asset.namaAset}
                              </a>
                            </h5>
                            <p className="text-muted mb-2 fs-13">
                              {asset.spesifikasi?.brand || '-'} {asset.spesifikasi?.model || ''}
                            </p>
                            <Badge bg={`${getStatusBadge(asset.status)}-subtle`} className={`text-${getStatusBadge(asset.status)}`}>
                              {displayStatus}
                            </Badge>
                          </div>

                          <div className="border-top pt-3">
                            <div className="d-flex justify-content-between mb-2">
                              <span className="text-muted fs-13">Kode Asset</span>
                              <span className="fw-semibold fs-13">{asset.kodeAset}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                              <span className="text-muted fs-13">Tipe</span>
                              <span className="fw-semibold fs-13">{asset.assetType?.nama || '-'}</span>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-muted fs-13">Kondisi</span>
                              <span className="fw-semibold fs-13">{asset.kondisi || '-'}</span>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  )
                })}
              </Row>

              {totalPages > 1 && (
                <div className="mt-4 d-flex justify-content-between align-items-center">
                  <p className="mb-0 text-muted fs-13">
                    Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredAssets.length)} dari {filteredAssets.length} asset
                  </p>
                  <Pagination className="mb-0">
                    <Pagination.Prev
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    />
                    {[...Array(totalPages)].map((_, index) => (
                      <Pagination.Item
                        key={index + 1}
                        active={index + 1 === currentPage}
                        onClick={() => handlePageChange(index + 1)}
                      >
                        {index + 1}
                      </Pagination.Item>
                    ))}
                    <Pagination.Next
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Asset Baru</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Kode Asset <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.kodeAset}
                    onChange={(e) => setFormData({ ...formData, kodeAset: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Nama Asset <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.namaAset}
                    onChange={(e) => setFormData({ ...formData, namaAset: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Nomor Seri</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nomorSeri}
                    onChange={(e) => setFormData({ ...formData, nomorSeri: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Tipe Asset <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    value={formData.assetTypeId}
                    onChange={(e) => setFormData({ ...formData, assetTypeId: e.target.value })}
                    required
                  >
                    <option value="">Pilih Tipe Asset</option>
                    {assetTypes.map(type => (
                      <option key={type.id} value={type.id}>{type.nama}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    <option value="aktif">AKTIF</option>
                    <option value="maintenance">MAINTENANCE</option>
                    <option value="rusak">RUSAK</option>
                    <option value="dihapus">DIHAPUS</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>
                    Kondisi <span className="text-danger">*</span>
                  </Form.Label>

                  <Form.Select
                    value={formData.kondisi}
                    onChange={(e) =>
                      setFormData({ ...formData, kondisi: e.target.value })
                    }
                    required
                  >
                    <option value="">-- Pilih Kondisi --</option>
                    <option value="baik">Baik</option>
                    <option value="rusak_ringan">Rusak Ringan</option>
                    <option value="rusak_berat">Rusak Berat</option>
                  </Form.Select>
                </Form.Group>

              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Tahun Perolehan <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.tahunPerolehan}
                    onChange={(e) => setFormData({ ...formData, tahunPerolehan: Number(e.target.value) })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Nilai Perolehan (IDR) <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.nilaiPerolehan}
                    onChange={(e) => setFormData({ ...formData, nilaiPerolehan: Number(e.target.value) })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Brand <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Model <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Sumber Anggaran <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.sumberAnggaran}
                    onChange={(e) => setFormData({ ...formData, sumberAnggaran: e.target.value })}
                    placeholder="APBN / APBD / Hibah / dll"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Catatan</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={formData.catatan}
                    onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>
            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button variant="danger" onClick={handleCloseModal}>
                Batal
              </Button>
              <Button variant="success" type="submit">
                Tambah Asset
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default AssetManager