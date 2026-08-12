'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardFooter, CardHeader, Modal, Form, Nav, Badge } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { assetApi, unitKerjaApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

interface Responsibility {
  id: string
  nip: string
  nama: string
  jabatan: string
  unitKerjaId: string
  unitKerja?: {
    id: string
    nama: string
  }
  tanggalMulai: string
  tanggalAkhir?: string
  assetId: string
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

interface UnitKerja {
  id: string
  nama: string
}

const PenanggungJawabCard = () => {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [activeTab, setActiveTab] = useState<'all' | 'without-pj'>('all')
  const [responsibilities, setResponsibilities] = useState<Responsibility[]>([])
  const [assetsWithoutPJ, setAssetsWithoutPJ] = useState<any[]>([])
  const [allAssets, setAllAssets] = useState<any[]>([])
  const [filteredResponsibilities, setFilteredResponsibilities] = useState<Responsibility[]>([])
  const [unitKerjaList, setUnitKerjaList] = useState<UnitKerja[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedPJ, setSelectedPJ] = useState<Responsibility | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterUnit, setFilterUnit] = useState('')
  const [filterStatus, setFilterStatus] = useState<'active' | 'all'>('active')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)

  const [formData, setFormData] = useState({
    assetId: '',
    nip: '',
    nama: '',
    jabatan: '',
    unitKerjaId: '',
    tanggalMulai: new Date().toISOString().split('T')[0],
    tanggalAkhir: '',
  })

  useEffect(() => {
    loadData()
    loadUnitKerja()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [responsibilities, searchTerm, filterUnit, filterStatus])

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
    try {
      setLoading(true)
      const assetsRes = await assetApi.getAll()

      const rawData = assetsRes.data.data || assetsRes.data || assetsRes || []
      const assets = Array.isArray(rawData) ? rawData : []

      setAllAssets(assets)

      const allResponsibilities: Responsibility[] = []
      const withoutPJ: any[] = []

      assets.forEach((asset: any) => {
        if (asset.penanggungJawab && Array.isArray(asset.penanggungJawab) && asset.penanggungJawab.length > 0) {
          asset.penanggungJawab.forEach((pj: any) => {
            allResponsibilities.push({
              ...pj,
              assetId: asset.id,
              asset: {
                id: asset.id,
                kodeAset: asset.kodeAset,
                namaAset: asset.namaAset,
                assetType: asset.assetType,
              },
            })
          })
        }

        const hasActivePJ = asset.penanggungJawab?.some((pj: any) => !pj.tanggalAkhir)
        if (!hasActivePJ) {
          withoutPJ.push(asset)
        }
      })

      setResponsibilities(allResponsibilities)
      setAssetsWithoutPJ(withoutPJ)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
      setResponsibilities([])
      setAssetsWithoutPJ([])
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...responsibilities]

    if (searchTerm) {
      filtered = filtered.filter(pj =>
        pj.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pj.nip?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pj.asset?.namaAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pj.asset?.kodeAset?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterUnit) {
      filtered = filtered.filter(pj => pj.unitKerjaId === filterUnit)
    }

    if (filterStatus === 'active') {
      filtered = filtered.filter(pj => !pj.tanggalAkhir)
    }

    setFilteredResponsibilities(filtered)
    setCurrentPage(1)
  }

  const handleOpenModal = (assetId?: string, pj?: Responsibility) => {
    if (pj) {
      setEditMode(true)
      setSelectedPJ(pj)
      setFormData({
        assetId: pj.assetId,
        nip: pj.nip,
        nama: pj.nama,
        jabatan: pj.jabatan,
        unitKerjaId: pj.unitKerjaId,
        tanggalMulai: pj.tanggalMulai.split('T')[0],
        tanggalAkhir: pj.tanggalAkhir ? pj.tanggalAkhir.split('T')[0] : '',
      })
    } else {
      setEditMode(false)
      setSelectedPJ(null)
      setFormData({
        assetId: assetId || '',
        nip: '',
        nama: '',
        jabatan: '',
        unitKerjaId: '',
        tanggalMulai: new Date().toISOString().split('T')[0],
        tanggalAkhir: '',
      })
    }
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditMode(false)
    setSelectedPJ(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const payload = {
        nip: formData.nip,
        nama: formData.nama,
        jabatan: formData.jabatan,
        unitKerjaId: formData.unitKerjaId,
        tanggalMulai: formData.tanggalMulai,
        tanggalAkhir: formData.tanggalAkhir || undefined,
      }

      if (editMode && selectedPJ?.id) {
        await assetApi.updateResponsibility(selectedPJ.id, payload)
        showAlert('success', 'Penanggung jawab berhasil diperbarui')
      } else {
        await assetApi.createResponsibility(formData.assetId, payload)
        showAlert('success', 'Penanggung jawab berhasil ditambahkan')
      }

      handleCloseModal()
      await loadData()
    } catch (error: any) {
      console.error('Error saving PJ:', error)
      showAlert('error', error.response?.data?.message || 'Gagal menyimpan penanggung jawab')
    }
  }

  const handleAssetClick = (assetId: string) => {
    router.push(`/assets/${assetId}`)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredResponsibilities.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredResponsibilities.length / itemsPerPage)

  const paginate = (pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber)
    }
  }

  if (loading) {
    return (
      <Card>
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat...</span>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <>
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
                  <IconifyIcon icon="tabler:users" className="me-1" />
                  Semua Penanggung Jawab ({responsibilities.length})
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'without-pj'}
                  onClick={() => setActiveTab('without-pj')}
                  className="cursor-pointer"
                >
                  <IconifyIcon icon="tabler:alert-circle" className="me-1" />
                  Aset Tanpa PJ ({assetsWithoutPJ.length})
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </div>
          <div className="d-flex flex-wrap flex-lg-nowrap gap-2">
            {activeTab === 'all' && (
              <>
                <div className="flex-shrink-0 d-flex align-items-center gap-2">
                  <div className="position-relative">
                    <input
                      type="text"
                      className="form-control ps-4"
                      placeholder="Cari..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
                  </div>
                  <select
                    className="form-select"
                    value={filterUnit}
                    onChange={(e) => setFilterUnit(e.target.value)}
                  >
                    <option value="">Semua Unit</option>
                    {unitKerjaList.map(unit => (
                      <option key={unit.id} value={unit.id}>{unit.nama}</option>
                    ))}
                  </select>
                  <select
                    className="form-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as 'active' | 'all')}
                  >
                    <option value="active">Hanya Aktif</option>
                    <option value="all">Semua Status</option>
                  </select>
                </div>
              </>
            )}
            <Can permissions={['asset.create']}>
              <Button variant="primary" onClick={() => handleOpenModal()}>
                <IconifyIcon icon="tabler:user-plus" className="me-1" />
                Assign PJ
              </Button>
            </Can>
          </div>
        </CardHeader>

        {activeTab === 'all' && (
          <div className="table-responsive">
            <table className="table table-hover text-nowrap mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3" style={{ width: 50 }}>No</th>
                  <th className="fs-12 text-uppercase text-muted">NIP</th>
                  <th className="fs-12 text-uppercase text-muted">Nama</th>
                  <th className="fs-12 text-uppercase text-muted">Jabatan</th>
                  <th className="fs-12 text-uppercase text-muted">Unit Kerja</th>
                  <th className="fs-12 text-uppercase text-muted">Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Periode</th>
                  <th className="fs-12 text-uppercase text-muted">Status</th>
                  <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 150 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-4">
                      <div className="text-muted">
                        <IconifyIcon icon="tabler:users" className="fs-1 mb-2" />
                        <p>Data tidak ditemukan</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentItems.map((pj, index) => (
                    <tr key={`${pj.assetId}-${pj.nip}-${index}`}>
                      <td className="ps-3"><span className="text-muted">{indexOfFirstItem + index + 1}</span></td>
                      <td><span className="text-muted fw-semibold">{pj.nip}</span></td>
                      <td><h6 className="fs-14 mb-0">{pj.nama}</h6></td>
                      <td><span className="text-muted">{pj.jabatan}</span></td>
                      <td><span className="text-muted">{pj.unitKerja?.nama || '-'}</span></td>
                      <td>
                        {pj.asset && (
                          <div>
                            <span className="text-primary fw-semibold">{pj.asset.namaAset}</span>
                            <br />
                            <small className="text-muted">{pj.asset.kodeAset}</small>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="text-muted fs-13">
                          {formatDate(pj.tanggalMulai)} - {pj.tanggalAkhir ? formatDate(pj.tanggalAkhir) : 'Sekarang'}
                        </span>
                      </td>
                      <td>
                        <Badge
                          bg={!pj.tanggalAkhir ? 'success' : 'secondary'}
                          className="badge-soft"
                        >
                          {!pj.tanggalAkhir ? 'Aktif' : 'Selesai'}
                        </Badge>
                      </td>
                      <td className="pe-3">
                        <div className="hstack gap-1 justify-content-end">
                          <Can permissions={['asset.update']}>
                            <Button
                              variant="soft-primary"
                              size="sm"
                              className="btn-icon rounded-circle"
                              onClick={() => handleOpenModal(undefined, pj)}
                            >
                              <IconifyIcon icon="tabler:edit" />
                            </Button>
                          </Can>
                          <Button
                            variant="soft-info"
                            size="sm"
                            className="btn-icon rounded-circle"
                            onClick={() => pj.asset && handleAssetClick(pj.asset.id)}
                            title="Lihat Detail Aset"
                          >
                            <IconifyIcon icon="tabler:eye" />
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

        {activeTab === 'without-pj' && (
          <div className="table-responsive">
            <table className="table table-hover text-nowrap mb-0">
              <thead className="bg-light-subtle">
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3" style={{ width: 50 }}>No</th>
                  <th className="fs-12 text-uppercase text-muted">Kode Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Nama Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Tipe</th>
                  <th className="fs-12 text-uppercase text-muted">Nomor Seri</th>
                  <th className="text-center fs-12 text-uppercase text-muted pe-3" style={{ width: 200 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {assetsWithoutPJ.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4">
                      <div className="text-success">
                        <IconifyIcon icon="tabler:circle-check" className="fs-1 mb-2" />
                        <p>Semua aset sudah memiliki penanggung jawab aktif</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  assetsWithoutPJ.map((asset, index) => (
                    <tr key={asset.id}>
                      <td className="ps-3"><span className="text-muted">{index + 1}</span></td>
                      <td><span className="text-muted fw-semibold">{asset.kodeAset}</span></td>
                      <td><h6 className="fs-14 mb-0">{asset.namaAset}</h6></td>
                      <td>
                        <Badge bg="primary" pill>
                          {asset.assetType?.nama || '-'}
                        </Badge>
                      </td>
                      <td><span className="text-muted">{asset.nomorSeri || '-'}</span></td>
                      <td className="pe-3">
                        <div className="hstack gap-1 justify-content-end">
                          <Can permissions={['asset.create']}>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleOpenModal(asset.id)}
                            >
                              <IconifyIcon icon="tabler:user-plus" className="me-1" />
                              Assign PJ
                            </Button>
                          </Can>
                          <Button
                            variant="soft-info"
                            size="sm"
                            className="btn-icon rounded-circle"
                            onClick={() => handleAssetClick(asset.id)}
                            title="Lihat Detail Aset"
                          >
                            <IconifyIcon icon="tabler:eye" />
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

        {activeTab === 'all' && filteredResponsibilities.length > 0 && (
          <CardFooter>
            <div className="d-flex justify-content-between align-items-center">
              <div className="text-muted">
                Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredResponsibilities.length)} dari {filteredResponsibilities.length} data
              </div>
              <ul className="pagination mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); paginate(currentPage - 1); }}>
                    <IconifyIcon icon="tabler:chevron-left" />
                  </Link>
                </li>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                      <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); paginate(pageNum); }}>
                        {pageNum}
                      </Link>
                    </li>
                  );
                })}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); paginate(currentPage + 1); }}>
                    <IconifyIcon icon="tabler:chevron-right" />
                  </Link>
                </li>
              </ul>
            </div>
          </CardFooter>
        )}
      </Card>

      <Modal show={modalOpen} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editMode ? 'Edit Penanggung Jawab' : 'Assign Penanggung Jawab'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <div className="alert alert-info d-flex align-items-start gap-2 mb-3">
              <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
              <div>
                <strong>Informasi Penting:</strong>
                <p className="mb-0 small">Pastikan data penanggung jawab akurat dan lengkap untuk tracking yang optimal</p>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12">
                <Form.Group>
                  <Form.Label>Aset *</Form.Label>
                  <Form.Select
                    value={formData.assetId}
                    onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                    required
                    disabled={editMode}
                  >
                    <option value="">Pilih Aset</option>
                    {allAssets.map((asset: any) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.namaAset} ({asset.kodeAset})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>NIP *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    placeholder="Masukkan NIP"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Nama Lengkap *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Jabatan *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.jabatan}
                    onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                    placeholder="Contoh: Staff IT"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Unit Kerja *</Form.Label>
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
                  <Form.Label>Tanggal Mulai *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggalMulai}
                    onChange={(e) => setFormData({ ...formData, tanggalMulai: e.target.value })}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label>Tanggal Akhir (Opsional)</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggalAkhir}
                    onChange={(e) => setFormData({ ...formData, tanggalAkhir: e.target.value })}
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
          <Button variant="primary" onClick={handleSubmit}>
            <IconifyIcon icon="tabler:check" className="me-1" />
            {editMode ? 'Perbarui' : 'Assign'} Penanggung Jawab
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default PenanggungJawabCard