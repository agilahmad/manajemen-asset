'use client';

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle, Pagination, Modal, Form, Row, Col, Button } from 'react-bootstrap'
import { assetApi, assetTypeApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

interface AssetListProps {
  filterType?: string
  filterStatus?: string
}

const AssetList: React.FC<AssetListProps> = ({ filterType, filterStatus }) => {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [assets, setAssets] = useState<any[]>([])
  const [assetTypes, setAssetTypes] = useState<any[]>([])
  const [filteredAssets, setFilteredAssets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const [formData, setFormData] = useState({
    kodeAset: '',
    namaAset: '',
    nomorSeri: '',
    assetTypeId: '',
    status: 'ACTIVE',
    kondisi: '',
    tahunPerolehan: new Date().getFullYear(),
    nilaiPerolehan: 0,
    sumberAnggaran: '',
    brand: '',
    model: '',
    catatan: '',
  })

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
      
      setAssets(Array.isArray(assetsData) ? assetsData : [])
      setAssetTypes(Array.isArray(typesData) ? typesData : [])
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
      setAssets([])
      setAssetTypes([])
    } finally {
      setLoading(false)
    }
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
      filtered = filtered.filter(asset => asset.status === filterStatus)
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
      status: 'ACTIVE',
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
      status: formData.status,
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

  const handleAssetClick = (assetId: string) => {
    router.push(`/assets/${assetId}`)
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
    const badges: Record<string, string> = {
      ACTIVE: 'success',
      MAINTENANCE: 'warning',
      RETIRED: 'secondary',
      DISPOSED: 'danger'
    }
    return badges[status] || 'secondary'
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

  if (loading) {
    return (
      <div className="w-100 border-start">
        <div className="p-4 d-flex align-items-center justify-content-center" style={{ minHeight: '500px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted fw-medium">Memuat data asset...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="w-100 border-start">
        <div className="p-3 px-4 d-flex align-items-center justify-content-between border-bottom">
          <h4 className="header-title mb-0">Assets</h4>
          <div className="d-flex gap-2 align-items-center">
            <div className="position-relative" style={{ width: '320px' }}>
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
            <Can permissions={['asset.create']}>
            <button 
              className="btn btn-danger fw-medium"
              onClick={handleOpenModal}
            >
              <IconifyIcon icon="tabler:plus" className="me-1" />
              Tambah Asset
            </button>
            </Can>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-centered table-nowrap border-top mb-0">
            <thead className="bg-light bg-opacity-25">
              <tr>
                <th className="ps-4 fs-13 text-uppercase text-muted fw-semibold" style={{ width: '35%' }}>Asset</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold" style={{ width: '15%' }}>Tipe</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold" style={{ width: '15%' }}>Kode/Serial</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold" style={{ width: '10%' }}>Status</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold" style={{ width: '12%' }}>Kondisi</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold" style={{ width: '8%' }}>Tahun</th>
                <th className="fs-13 text-uppercase text-muted fw-semibold text-center" style={{ width: '5%' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5">
                    <IconifyIcon icon="tabler:package" className="fs-1 text-muted mb-3" />
                    <p className="text-muted fw-medium mt-2 mb-1">Asset tidak ditemukan</p>
                    <p className="text-muted fs-13">Coba sesuaikan filter atau tambahkan asset baru</p>
                  </td>
                </tr>
              ) : (
                currentItems.map((asset) => (
                  <tr key={asset.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className={`flex-shrink-0 avatar-md bg-${getTypeVariant(asset.assetType?.kategori)}-subtle d-inline-flex align-items-center justify-content-center rounded-2`}>
                          <IconifyIcon 
                            icon={getTypeIcon(asset.assetType?.kategori)} 
                            className={`fs-22 text-${getTypeVariant(asset.assetType?.kategori)}`} 
                          />
                        </div>
                        <div>
                          <span className="fw-semibold d-block mb-1">
                            <Link 
                              href={`/assets/${asset.id}`} 
                              className="text-reset text-decoration-none"
                            >
                              {asset.namaAset}
                            </Link>
                          </span>
                          <p className="mb-0 fs-13 text-muted">{asset.spesifikasi?.brand || '-'} {asset.spesifikasi?.model || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="fw-medium d-block mb-1">{asset.assetType?.nama || '-'}</span>
                      <p className="mb-0 fs-13 text-muted">{asset.assetType?.kategori || '-'}</p>
                    </td>
                    <td>
                      <span className="fw-medium d-block mb-1">{asset.kodeAset}</span>
                      <p className="mb-0 fs-13 text-muted">{asset.nomorSeri || '-'}</p>
                    </td>
                    <td>
                      <span className={`badge bg-${getStatusBadge(asset.status)}-subtle text-${getStatusBadge(asset.status)} fs-12 fw-semibold`}>
                        {asset.status}
                      </span>
                    </td>
                    <td className="fw-medium">{asset.kondisi || '-'}</td>
                    <td className="fw-medium">{asset.tahunPerolehan}</td>
                    <td className="text-center">
                      <Dropdown className="flex-shrink-0">
                        <DropdownToggle 
                          as={'a'} 
                          className="drop-arrow-none fs-20 link-reset cursor-pointer" 
                          data-bs-toggle="dropdown" 
                          aria-expanded="false"
                        >
                          <IconifyIcon icon='tabler:dots-vertical' />
                        </DropdownToggle>
                        <DropdownMenu className="dropdown-menu-end">
                          <DropdownItem onClick={() => handleAssetClick(asset.id)}>
                            <IconifyIcon icon='tabler:eye' className="me-2" /> Detail
                          </DropdownItem>
                          <DropdownItem onClick={() => handleAssetClick(asset.id)}>
                            <IconifyIcon icon='tabler:edit' className="me-2" /> Edit
                          </DropdownItem>
                          <Can permissions={['asset.delete']}>
                          <DropdownItem className="text-danger" onClick={() => handleDelete(asset.id)}>
                            <IconifyIcon icon='tabler:trash' className="me-2" /> Delete
                          </DropdownItem>
                          </Can>
                        </DropdownMenu>
                      </Dropdown>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-3 px-4 border-top">
            <div className="d-flex justify-content-between align-items-center">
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
          </div>
        )}
      </div>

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
                    <option value="aktif">Aktif</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="rusak">Rusak</option>
                    <option value="dihapus">Dihapus</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Kondisi <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="text" 
                    value={formData.kondisi} 
                    onChange={(e) => setFormData({ ...formData, kondisi: e.target.value })} 
                    placeholder="Baik / Rusak / dll"
                    required 
                  />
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
              <Button variant="danger" type="submit">
                Tambah Asset
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default AssetList