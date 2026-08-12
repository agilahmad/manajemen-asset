'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardHeader, CardFooter, Nav, Badge, Modal, Form, Alert, Row, Col } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import { assetApi, assetMutationApi, unitKerjaApi } from '@/lib/api'

interface UnitKerja {
  id: string
  kode: string
  nama: string
}

interface Mutation {
  id: string
  assetId: string
  dariUnitId: string
  keUnitId: string
  tanggal: string
  nomorDokumen?: string
  catatan?: string
  dariUnit?: UnitKerja
  keUnit?: UnitKerja
  asset?: {
    id: string
    kodeAset: string
    namaAset: string
    assetType?: {
      nama: string
      kategori: string
    }
  }
}

const ITEMS_PER_PAGE = 10

const MutationOverviewCard = () => {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'all' | 'recent' | 'by-unit'>('all')
  const [mutations, setMutations] = useState<Mutation[]>([])
  const [assets, setAssets] = useState<any[]>([])
  const [unitKerjaList, setUnitKerjaList] = useState<UnitKerja[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterUnit, setFilterUnit] = useState('')
  const [filterPeriod, setFilterPeriod] = useState<'all' | '7days' | '30days' | '90days'>('all')
  const [alert, setAlert] = useState<{ type: 'success' | 'danger', message: string } | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const [formData, setFormData] = useState({
    assetId: '',
    dariUnitId: '',
    keUnitId: '',
    tanggal: new Date().toISOString().split('T')[0],
    nomorDokumen: '',
    catatan: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, filterUnit, filterPeriod, activeTab])

  const showAlert = (type: 'success' | 'danger', message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const loadData = async () => {
    try {
      setLoading(true)
      
      const [assetsRes, unitKerjaRes] = await Promise.all([
        assetApi.getAll(),
        unitKerjaApi.getAll()
      ])

      const assetsData = Array.isArray(assetsRes.data) ? assetsRes.data : 
                        (assetsRes.data?.data && Array.isArray(assetsRes.data.data)) ? assetsRes.data.data : []
      
      const unitKerjaData = Array.isArray(unitKerjaRes.data) ? unitKerjaRes.data :
                           (unitKerjaRes.data?.data && Array.isArray(unitKerjaRes.data.data)) ? unitKerjaRes.data.data : []

      setAssets(assetsData)
      setUnitKerjaList(unitKerjaData)

      const allMutations: Mutation[] = []

      for (const asset of assetsData) {
        try {
          const mutationsRes = await assetApi.getMutations(asset.id)
          const assetMutations = Array.isArray(mutationsRes.data) ? mutationsRes.data : []

          assetMutations.forEach((mutation: any) => {
            allMutations.push({
              id: mutation.id,
              assetId: asset.id,
              dariUnitId: mutation.dariUnitId,
              keUnitId: mutation.keUnitId,
              tanggal: mutation.tanggal,
              nomorDokumen: mutation.nomorDokumen,
              catatan: mutation.catatan,
              dariUnit: mutation.dariUnit,
              keUnit: mutation.keUnit,
              asset: {
                id: asset.id,
                kodeAset: asset.kodeAset,
                namaAset: asset.namaAset,
                assetType: asset.assetType,
              },
            })
          })
        } catch (error) {
          console.error(`Error loading mutations for asset ${asset.id}:`, error)
        }
      }

      allMutations.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
      setMutations(allMutations)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('danger', 'Gagal memuat data')
      setMutations([])
      setAssets([])
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = () => {
    setFormData({
      assetId: '',
      dariUnitId: '',
      keUnitId: '',
      tanggal: new Date().toISOString().split('T')[0],
      nomorDokumen: '',
      catatan: '',
    })
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.dariUnitId === formData.keUnitId) {
      showAlert('danger', 'Unit asal dan tujuan tidak boleh sama')
      return
    }

    try {
      await assetMutationApi.create(formData)
      showAlert('success', 'Mutasi berhasil dicatat')
      handleCloseModal()
      loadData()
    } catch (error) {
      showAlert('danger', 'Gagal mencatat mutasi')
    }
  }

  const handleAssetClick = (assetId: string) => {
    router.push(`/assets/${assetId}`)
  }

  const getUniqueUnits = () => {
    const unitMap = new Map<string, string>()
    
    mutations.forEach(mutation => {
      if (mutation.dariUnit) {
        unitMap.set(mutation.dariUnit.id, mutation.dariUnit.nama)
      }
      if (mutation.keUnit) {
        unitMap.set(mutation.keUnit.id, mutation.keUnit.nama)
      }
    })
    
    return Array.from(unitMap.entries())
      .map(([id, nama]) => ({ id, nama }))
      .sort((a, b) => a.nama.localeCompare(b.nama))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getFilteredMutations = () => {
    let filtered = [...mutations]

    if (searchTerm) {
      filtered = filtered.filter(mutation =>
        mutation.asset?.namaAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mutation.asset?.kodeAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mutation.dariUnit?.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mutation.keUnit?.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mutation.nomorDokumen?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterUnit) {
      filtered = filtered.filter(mutation =>
        mutation.dariUnitId === filterUnit || mutation.keUnitId === filterUnit
      )
    }

    if (filterPeriod !== 'all') {
      const now = new Date()
      const periodDays = {
        '7days': 7,
        '30days': 30,
        '90days': 90
      }[filterPeriod]

      filtered = filtered.filter(mutation => {
        const mutationDate = new Date(mutation.tanggal)
        const diffDays = Math.floor((now.getTime() - mutationDate.getTime()) / (1000 * 60 * 60 * 24))
        return diffDays <= periodDays
      })
    }

    if (activeTab === 'recent') {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      filtered = filtered.filter(m => new Date(m.tanggal) >= thirtyDaysAgo)
    }

    return filtered
  }

  const getUnitStats = () => {
    const unitData: { [key: string]: { unitNama: string; incoming: number; outgoing: number } } = {}

    mutations.forEach(mutation => {
      if (mutation.dariUnit) {
        if (!unitData[mutation.dariUnit.id]) {
          unitData[mutation.dariUnit.id] = { unitNama: mutation.dariUnit.nama, incoming: 0, outgoing: 0 }
        }
        unitData[mutation.dariUnit.id].outgoing += 1
      }

      if (mutation.keUnit) {
        if (!unitData[mutation.keUnit.id]) {
          unitData[mutation.keUnit.id] = { unitNama: mutation.keUnit.nama, incoming: 0, outgoing: 0 }
        }
        unitData[mutation.keUnit.id].incoming += 1
      }
    })

    return Object.entries(unitData)
      .map(([unitId, stats]) => ({
        unitId,
        unit: stats.unitNama,
        incoming: stats.incoming,
        outgoing: stats.outgoing,
        total: stats.incoming + stats.outgoing
      }))
      .sort((a, b) => b.total - a.total)
  }

  const filteredMutations = getFilteredMutations()
  const unitStats = getUnitStats()

  const totalPages = Math.ceil(filteredMutations.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedMutations = filteredMutations.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const getPageNumbers = () => {
    const pages = []
    const maxPagesToShow = 5
    
    if (totalPages <= maxPagesToShow) {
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

  return (
    <>
      {alert && (
        <Alert variant={alert.type} dismissible onClose={() => setAlert(null)} className="mb-3">
          {alert.message}
        </Alert>
      )}

      <Card>
        <CardHeader className="border-bottom card-tabs d-flex flex-wrap align-items-center gap-2">
          <div className="flex-grow-1">
            <Nav variant="tabs" className="nav-bordered">
              <Nav.Item>
                <Nav.Link 
                  active={activeTab === 'all'} 
                  onClick={() => setActiveTab('all')}
                  className="cursor-pointer"
                >
                  <IconifyIcon icon="tabler:list" className="me-1" />
                  Semua Mutasi
                  <Badge bg="secondary" className="badge-soft ms-2">{mutations.length}</Badge>
                </Nav.Link>
              </Nav.Item>
              
              <Nav.Item>
                <Nav.Link 
                  active={activeTab === 'by-unit'} 
                  onClick={() => setActiveTab('by-unit')}
                  className="cursor-pointer"
                >
                  <IconifyIcon icon="tabler:building" className="me-1" />
                  Per Unit
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </div>
          <Button variant="primary" onClick={handleOpenModal}>
            <IconifyIcon icon="tabler:plus" className="me-1" />
            Catat Mutasi
          </Button>
        </CardHeader>

        {activeTab !== 'by-unit' && (
          <div className="p-3 border-bottom">
            <Row className="g-2">
              <Col md={5}>
                <div className="position-relative">
                  <input 
                    type="text" 
                    className="form-control ps-4" 
                    placeholder="Cari asset, unit, nomor dokumen..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
                </div>
              </Col>
              <Col md={4}>
                <select 
                  className="form-select" 
                  value={filterUnit}
                  onChange={(e) => setFilterUnit(e.target.value)}
                >
                  <option value="">Semua Unit</option>
                  {getUniqueUnits().map(unit => (
                    <option key={unit.id} value={unit.id}>{unit.nama}</option>
                  ))}
                </select>
              </Col>
              <Col md={3}>
                <select 
                  className="form-select" 
                  value={filterPeriod}
                  onChange={(e) => setFilterPeriod(e.target.value as any)}
                >
                  <option value="all">Semua Periode</option>
                  <option value="7days">7 Hari</option>
                  <option value="30days">30 Hari</option>
                  <option value="90days">90 Hari</option>
                </select>
              </Col>
            </Row>
          </div>
        )}

        {activeTab === 'by-unit' ? (
          <div className="table-responsive">
            <table className="table table-hover text-nowrap mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Unit</th>
                  <th className="fs-12 text-uppercase text-muted text-center">Total Mutasi</th>
                  <th className="fs-12 text-uppercase text-muted text-center">Masuk</th>
                  <th className="fs-12 text-uppercase text-muted text-center">Keluar</th>
                  <th className="fs-12 text-uppercase text-muted text-center">Net Flow</th>
                </tr>
              </thead>
              <tbody>
                {unitStats.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-5">
                      <IconifyIcon icon="tabler:building" className="fs-1 text-muted mb-2" />
                      <p className="text-muted mb-0">Tidak ada data unit</p>
                    </td>
                  </tr>
                ) : (
                  unitStats.map((stat) => (
                    <tr key={stat.unitId}>
                      <td className="ps-3">
                        <h6 className="fs-14 mb-0">
                          <IconifyIcon icon="tabler:building" className="me-2" />
                          {stat.unit}
                        </h6>
                      </td>
                      <td className="text-center">
                        <Badge bg="primary" className="badge-soft fs-13">
                          {stat.total}
                        </Badge>
                      </td>
                      <td className="text-center">
                        <Badge bg="success" className="badge-soft fs-13">
                          <IconifyIcon icon="tabler:arrow-down" className="me-1" />
                          {stat.incoming}
                        </Badge>
                      </td>
                      <td className="text-center">
                        <Badge bg="warning" className="badge-soft fs-13">
                          <IconifyIcon icon="tabler:arrow-up" className="me-1" />
                          {stat.outgoing}
                        </Badge>
                      </td>
                      <td className="text-center">
                        <Badge 
                          bg={stat.incoming - stat.outgoing > 0 ? 'success' : stat.incoming - stat.outgoing < 0 ? 'danger' : 'secondary'} 
                          className="badge-soft fs-13"
                        >
                          {stat.incoming - stat.outgoing > 0 ? '+' : ''}{stat.incoming - stat.outgoing}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : loading ? (
          <div className="p-5 text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-3">Loading mutations...</p>
          </div>
        ) : filteredMutations.length === 0 ? (
          <div className="p-5 text-center">
            <IconifyIcon icon="tabler:transfer" className="fs-1 text-muted mb-3" />
            <h5 className="text-muted">Tidak ada mutasi ditemukan</h5>
            <p className="text-muted mb-0">Coba sesuaikan filter pencarian</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover text-nowrap mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Tanggal</th>
                  <th className="fs-12 text-uppercase text-muted">Asset</th>
                  <th className="fs-12 text-uppercase text-muted">Dari Unit</th>
                  <th className="fs-12 text-uppercase text-muted">Ke Unit</th>
                  <th className="fs-12 text-uppercase text-muted">No. Dokumen</th>
                  <th className="fs-12 text-uppercase text-muted">Catatan</th>
                  <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 100 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedMutations.map((mutation) => (
                  <tr key={mutation.id}>
                    <td className="ps-3">
                      <span className="text-muted fs-13">
                        <IconifyIcon icon="tabler:calendar" className="me-1" />
                        {formatDate(mutation.tanggal)}
                      </span>
                    </td>
                    <td>
                      {mutation.asset && (
                        <div>
                          <h6 className="fs-14 mb-0">{mutation.asset.namaAset}</h6>
                          <small className="text-muted">{mutation.asset.kodeAset}</small>
                          {mutation.asset.assetType && (
                            <>
                              <br />
                              <Badge bg="primary" className="badge-soft fs-11">
                                {mutation.asset.assetType.nama}
                              </Badge>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                    <td>
                      <Badge bg="danger" className="badge-soft">
                        <IconifyIcon icon="tabler:arrow-up" className="me-1" />
                        {mutation.dariUnit?.nama || 'Unknown'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="success" className="badge-soft">
                        <IconifyIcon icon="tabler:arrow-down" className="me-1" />
                        {mutation.keUnit?.nama || 'Unknown'}
                      </Badge>
                    </td>
                    <td>
                      {mutation.nomorDokumen ? (
                        <span className="text-muted fs-13">{mutation.nomorDokumen}</span>
                      ) : (
                        <span className="text-muted fst-italic">-</span>
                      )}
                    </td>
                    <td>
                      {mutation.catatan ? (
                        <span className="text-muted fs-13">{mutation.catatan}</span>
                      ) : (
                        <span className="text-muted fst-italic">-</span>
                      )}
                    </td>
                    <td className="pe-3">
                      <div className="hstack gap-1 justify-content-end">
                        <Button 
                          variant="soft-primary" 
                          size="sm" 
                          className="btn-icon rounded-circle"
                          onClick={() => mutation.asset && handleAssetClick(mutation.asset.id)}
                        >
                          <IconifyIcon icon="tabler:eye" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab !== 'by-unit' && filteredMutations.length > 0 && (
          <CardFooter>
            <div className="d-flex justify-content-between align-items-center">
              <p className="text-muted mb-0 fs-13">
                Menampilkan {startIndex + 1} - {Math.min(endIndex, filteredMutations.length)} dari {filteredMutations.length} mutasi
              </p>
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
                
                {getPageNumbers().map((page, index) => (
                  page === '...' ? (
                    <li key={`ellipsis-${index}`} className="page-item disabled">
                      <span className="page-link">...</span>
                    </li>
                  ) : (
                    <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                      <button 
                        className="page-link"
                        onClick={() => handlePageChange(page as number)}
                      >
                        {page}
                      </button>
                    </li>
                  )
                ))}

                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button 
                    className="page-link"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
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
          <Modal.Title>Catat Mutasi Asset</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Alert variant="info" className="d-flex align-items-start gap-2 mb-3">
              <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
              <div>
                <strong>Informasi Penting:</strong>
                <p className="mb-0 small">Pastikan data mutasi akurat untuk audit trail yang lengkap</p>
              </div>
            </Alert>

            <Form.Group className="mb-3">
              <Form.Label>Asset *</Form.Label>
              <Form.Select
                value={formData.assetId}
                onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                required
              >
                <option value="">Pilih Asset</option>
                {assets.map(asset => (
                  <option key={asset.id} value={asset.id}>
                    {asset.namaAset} ({asset.kodeAset})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Row className="g-3 mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Dari Unit *</Form.Label>
                  <Form.Select
                    value={formData.dariUnitId}
                    onChange={(e) => setFormData({ ...formData, dariUnitId: e.target.value })}
                    required
                  >
                    <option value="">Pilih unit asal</option>
                    {unitKerjaList.map(unit => (
                      <option key={unit.id} value={unit.id}>
                        {unit.nama} ({unit.kode})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Ke Unit *</Form.Label>
                  <Form.Select
                    value={formData.keUnitId}
                    onChange={(e) => setFormData({ ...formData, keUnitId: e.target.value })}
                    required
                  >
                    <option value="">Pilih unit tujuan</option>
                    {unitKerjaList.map(unit => (
                      <option key={unit.id} value={unit.id}>
                        {unit.nama} ({unit.kode})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row className="g-3 mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Tanggal Mutasi *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Nomor Dokumen</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nomorDokumen}
                    onChange={(e) => setFormData({ ...formData, nomorDokumen: e.target.value })}
                    placeholder="Nomor surat/dokumen mutasi"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Catatan</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={formData.catatan}
                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                placeholder="Alasan mutasi, kondisi, atau keterangan lainnya..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={handleCloseModal}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            <IconifyIcon icon="tabler:check" className="me-1" />
            Catat Mutasi
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default MutationOverviewCard