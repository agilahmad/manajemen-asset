'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardHeader, CardBody, Modal, Form, Badge, Row, Col } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { locationApi, assetApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

interface Placement {
  id: string
  locationId: string
  sejak: string
  sampai?: string
}

interface Location {
  id: string
  kode: string
  nama: string
  parentId?: string
  parent?: Location
  children?: Location[]
  assetCount?: number
  totalAssetCount?: number
}

interface Asset {
  id: string
  kodeAset: string
  namaAset: string
  status: string
  assetType?: { nama: string }
  placements?: Placement[]
}

const LocationManagementCard = () => {
  const { showAlert } = useAlert()
  const [locations, setLocations] = useState<Location[]>([])
  const [locationAssets, setLocationAssets] = useState<Map<string, Asset[]>>(new Map())
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [expandedLocations, setExpandedLocations] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [loadingAssets, setLoadingAssets] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const [locationForm, setLocationForm] = useState({
    id: '',
    kode: '',
    nama: '',
    parentId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedLocation) {
      loadAssetsForLocation(selectedLocation.id)
    }
  }, [selectedLocation])

  const loadData = async () => {
    try {
      setLoading(true)
      
      const [locationsRes, assetsRes] = await Promise.all([
        locationApi.getAll(),
        assetApi.getAll()
      ])

      const locationsData = Array.isArray(locationsRes.data) ? locationsRes.data : 
                           (locationsRes.data?.data && Array.isArray(locationsRes.data.data)) ? locationsRes.data.data : []
      
      const assetsData = Array.isArray(assetsRes.data) ? assetsRes.data : 
                        (assetsRes.data?.data && Array.isArray(assetsRes.data.data)) ? assetsRes.data.data : []

      const assetsByLocation = new Map<string, number>()
      const assetDetailsMap = new Map<string, Asset[]>()
      
      for (const asset of assetsData) {
        try {
          const placementRes = await assetApi.getPlacement(asset.id)
          const placements = Array.isArray(placementRes.data) ? placementRes.data : []
          const activePlacement = placements.find((p: any) => !p.sampai)
          
          if (activePlacement && activePlacement.locationId) {
            const count = assetsByLocation.get(activePlacement.locationId) || 0
            assetsByLocation.set(activePlacement.locationId, count + 1)

            const existingAssets = assetDetailsMap.get(activePlacement.locationId) || []
            assetDetailsMap.set(activePlacement.locationId, [...existingAssets, {
              ...asset,
              placements
            }])
          }
        } catch (error) {
          console.error(`Error loading placement for asset ${asset.id}:`, error)
        }
      }

      const locationsWithCounts = locationsData.map((loc: Location) => ({
        ...loc,
        assetCount: assetsByLocation.get(loc.id) || 0
      }))

      setLocations(locationsWithCounts)
      setLocationAssets(assetDetailsMap)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  const loadAssetsForLocation = async (locationId: string) => {
    if (locationAssets.has(locationId)) {
      return
    }

    setLoadingAssets(true)
    setTimeout(() => setLoadingAssets(false), 100)
  }

  const buildLocationTree = (locations: Location[], parentId: string | null = null): Location[] => {
    return locations
      .filter(loc => (parentId ? loc.parentId === parentId : !loc.parentId))
      .map(loc => {
        const children = buildLocationTree(locations, loc.id)
        const totalAssetCount = (loc.assetCount || 0) + 
          children.reduce((sum, child) => sum + (child.totalAssetCount || 0), 0)
        
        return {
          ...loc,
          children,
          totalAssetCount
        }
      })
  }

  const toggleExpand = (locationId: string) => {
    const newExpanded = new Set(expandedLocations)
    if (newExpanded.has(locationId)) {
      newExpanded.delete(locationId)
    } else {
      newExpanded.add(locationId)
    }
    setExpandedLocations(newExpanded)
  }

  const handleOpenModal = (location?: Location) => {
    if (location) {
      setLocationForm({
        id: location.id,
        kode: location.kode,
        nama: location.nama,
        parentId: location.parentId || ''
      })
    } else {
      setLocationForm({
        id: '',
        kode: '',
        nama: '',
        parentId: selectedLocation?.id || ''
      })
    }
    setModalOpen(true)
  }

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (locationForm.id) {
        await locationApi.update(locationForm.id, {
          kode: locationForm.kode,
          nama: locationForm.nama,
          parentId: locationForm.parentId || undefined
        })
        showAlert('success', 'Lokasi berhasil diupdate')
      } else {
        await locationApi.create({
          kode: locationForm.kode,
          nama: locationForm.nama,
          parentId: locationForm.parentId || undefined
        })
        showAlert('success', 'Lokasi berhasil ditambahkan')
      }
      setModalOpen(false)
      setLocationForm({ id: '', kode: '', nama: '', parentId: '' })
      loadData()
    } catch (error) {
      console.error('Error saving location:', error)
      showAlert('error', 'Gagal menyimpan lokasi')
    }
  }

  const handleDeleteLocation = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus lokasi ini?')) {
      try {
        await locationApi.delete(id)
        showAlert('success', 'Lokasi berhasil dihapus')
        if (selectedLocation?.id === id) {
          setSelectedLocation(null)
        }
        loadData()
      } catch (error) {
        console.error('Error deleting location:', error)
        showAlert('error', 'Gagal menghapus lokasi')
      }
    }
  }

  const getLocationPath = (location: Location): string => {
    const path: string[] = [location.nama]
    let current = location

    while (current.parentId) {
      const parent = locations.find(loc => loc.id === current.parentId)
      if (parent) {
        path.unshift(parent.nama)
        current = parent
      } else {
        break
      }
    }

    return path.join(' > ')
  }

  const renderLocationTree = (locations: Location[], level: number = 0) => {
    return locations.map(location => {
      const hasChildren = location.children && location.children.length > 0
      const isExpanded = expandedLocations.has(location.id)
      const isSelected = selectedLocation?.id === location.id

      return (
        <div key={location.id} style={{ marginLeft: level > 0 ? '24px' : '0' }}>
          <div 
            className={`d-flex align-items-center p-2 rounded mb-1 ${isSelected ? 'bg-primary text-white' : ''}`}
            onClick={() => setSelectedLocation(location)}
            style={{ 
              cursor: 'pointer', 
              transition: 'all 0.2s',
              borderLeft: level > 0 ? '2px solid #e2e8f0' : 'none',
              paddingLeft: level > 0 ? '12px' : '8px'
            }}
            onMouseEnter={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'rgba(148, 163, 184, 0.1)')}
            onMouseLeave={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {hasChildren && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleExpand(location.id)
                }}
                className="btn btn-sm p-0 border-0 bg-transparent me-2"
                style={{ width: '20px', height: '20px' }}
              >
                <IconifyIcon 
                  icon={isExpanded ? 'tabler:chevron-down' : 'tabler:chevron-right'} 
                  className={isSelected ? 'text-white' : 'text-primary'}
                />
              </button>
            )}
            
            <div className="avatar-sm flex-shrink-0 me-2">
              <span className={`avatar-title ${isSelected ? 'bg-white text-primary' : 'bg-primary-subtle text-primary'} rounded`}>
                <IconifyIcon icon={level === 0 ? 'tabler:building' : 'tabler:map-pin'} />
              </span>
            </div>
            
            <div className="flex-grow-1 min-w-0">
              <div className="d-flex align-items-center gap-2">
                <h6 className={`fs-14 mb-0 fw-semibold text-truncate ${isSelected ? 'text-white' : ''}`}>
                  {location.nama}
                </h6>
                <Badge bg={isSelected ? 'light' : 'primary'} className={`badge-soft ${isSelected ? 'text-primary' : ''}`}>
                  {location.totalAssetCount || 0}
                </Badge>
              </div>
              <small className={isSelected ? 'text-white-50' : 'text-muted'}>{location.kode}</small>
            </div>
            
            <div className="d-flex gap-1 ms-2">
              <Button
                variant={isSelected ? 'light' : 'soft-success'}
                size="sm"
                className="btn-icon rounded-circle"
                onClick={(e) => {
                  e.stopPropagation()
                  handleOpenModal(location)
                }}
              >
                <IconifyIcon icon="tabler:edit" />
              </Button>
              <Button
                variant={isSelected ? 'light' : 'soft-danger'}
                size="sm"
                className="btn-icon rounded-circle"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteLocation(location.id)
                }}
              >
                <IconifyIcon icon="tabler:trash" />
              </Button>
            </div>
          </div>
          
          {hasChildren && isExpanded && (
            <div className="mt-1">
              {renderLocationTree(location.children!, level + 1)}
            </div>
          )}
        </div>
      )
    })
  }

  const locationTree = buildLocationTree(locations)
  const filteredTree = searchQuery 
    ? locations.filter(loc => 
        loc.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.kode.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : locationTree

  const selectedLocationAssets = selectedLocation ? (locationAssets.get(selectedLocation.id) || []) : []

  return (
    <>
      <Row className="g-3">
        <Col lg={4}>
          <Card className="h-100">
            <CardHeader className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-1">
                  <IconifyIcon icon="tabler:building-warehouse" className="me-2" />
                  Hierarki Lokasi
                </h5>
                <small className="text-muted">{locations.length} lokasi</small>
              </div>
              <Button variant="primary" size="sm" onClick={() => handleOpenModal()}>
                <IconifyIcon icon="tabler:plus" />
              </Button>
            </CardHeader>
            <CardBody>
              <div className="mb-3">
                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control ps-4"
                    placeholder="Cari lokasi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <IconifyIcon
                    icon="tabler:search"
                    className="position-absolute top-50 translate-middle-y start-0 ms-2 text-muted"
                  />
                </div>
              </div>

              <div style={{ maxHeight: 'calc(100vh - 350px)', overflowY: 'auto' }}>
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : searchQuery ? (
                  filteredTree.length > 0 ? (
                    <div className="d-flex flex-column gap-1">
                      {filteredTree.map(location => (
                        <div
                          key={location.id}
                          className={`p-2 rounded cursor-pointer ${selectedLocation?.id === location.id ? 'bg-primary text-white' : ''}`}
                          onClick={() => setSelectedLocation(location)}
                        >
                          <div className="d-flex align-items-center gap-2">
                            <IconifyIcon icon="tabler:map-pin" />
                            <div className="flex-grow-1">
                              <div className="fw-semibold">{location.nama}</div>
                              <small className={selectedLocation?.id === location.id ? 'text-white-50' : 'text-muted'}>
                                {getLocationPath(location)}
                              </small>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted">
                      <IconifyIcon icon="tabler:search-off" className="fs-1 mb-2" />
                      <p className="mb-0">Lokasi tidak ditemukan</p>
                    </div>
                  )
                ) : locationTree.length > 0 ? (
                  renderLocationTree(locationTree)
                ) : (
                  <div className="text-center py-5">
                    <IconifyIcon icon="tabler:building" className="fs-1 text-muted mb-2" />
                    <p className="text-muted mb-2">Belum ada lokasi</p>
                    <Button variant="primary" size="sm" onClick={() => handleOpenModal()}>
                      <IconifyIcon icon="tabler:plus" className="me-1" />
                      Tambah Lokasi
                    </Button>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col lg={8}>
          {selectedLocation ? (
            <Card className="h-100">
              <CardHeader>
                <div className="d-flex align-items-start gap-3">
                  <div className="avatar-lg">
                    <span className="avatar-title bg-primary-subtle text-primary rounded-3">
                      <IconifyIcon icon="tabler:building" style={{ fontSize: '32px' }} />
                    </span>
                  </div>
                  <div className="flex-grow-1">
                    <div className="mb-2">
                      <small className="text-muted">{getLocationPath(selectedLocation)}</small>
                    </div>
                    <h3 className="mb-1">{selectedLocation.nama}</h3>
                    <p className="text-muted mb-0">Kode: {selectedLocation.kode}</p>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => handleOpenModal()}>
                    <IconifyIcon icon="tabler:plus" className="me-1" />
                    Tambah Sub-Lokasi
                  </Button>
                </div>

                <Row className="mt-3 g-3">
                  <Col md={4}>
                    <div className="p-3 bg-primary-subtle rounded">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <IconifyIcon icon="tabler:server" className="text-primary fs-4" />
                        <small className="text-muted text-uppercase">Asset Langsung</small>
                      </div>
                      <h4 className="mb-0 text-primary">{selectedLocation.assetCount || 0}</h4>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="p-3 bg-success-subtle rounded">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <IconifyIcon icon="tabler:layers" className="text-success fs-4" />
                        <small className="text-muted text-uppercase">Total (+ Sub)</small>
                      </div>
                      <h4 className="mb-0 text-success">{selectedLocation.totalAssetCount || 0}</h4>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="p-3 bg-info-subtle rounded">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <IconifyIcon icon="tabler:map-pin" className="text-info fs-4" />
                        <small className="text-muted text-uppercase">Sub-Lokasi</small>
                      </div>
                      <h4 className="mb-0 text-info">{selectedLocation.children?.length || 0}</h4>
                    </div>
                  </Col>
                </Row>
              </CardHeader>

              <CardBody>
                <h5 className="mb-3">
                  <IconifyIcon icon="tabler:server" className="me-2" />
                  Asset di Lokasi Ini ({selectedLocationAssets.length})
                </h5>
                
                <div style={{ maxHeight: 'calc(100vh - 500px)', overflowY: 'auto' }}>
                  {loadingAssets ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading assets...</span>
                      </div>
                    </div>
                  ) : selectedLocationAssets.length > 0 ? (
                    <div className="d-flex flex-column gap-2">
                      {selectedLocationAssets.map(asset => {
                        const statusColors: any = {
                          aktif: 'success',
                          maintenance: 'warning',
                          nonaktif: 'secondary',
                          dihapus: 'error'
                        }
                        const statusColor = statusColors[asset.status] || 'success'
                        const activePlacement = asset.placements?.find(p => !p.sampai)

                        return (
                          <div key={asset.id} className="d-flex align-items-center gap-3 p-3 border rounded">
                            <div className="avatar-md flex-shrink-0">
                              <span className="avatar-title bg-primary-subtle text-primary rounded-circle">
                                <IconifyIcon icon="tabler:server" />
                              </span>
                            </div>
                            <div className="flex-grow-1 min-w-0">
                              <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                                <h6 className="fs-14 mb-0 fw-semibold text-truncate">{asset.namaAset}</h6>
                                <Badge bg={statusColor} className="badge-soft">
                                  {asset.status}
                                </Badge>
                              </div>
                              <div className="d-flex align-items-center gap-2 text-muted flex-wrap">
                                <small>{asset.kodeAset}</small>
                                <small>•</small>
                                <small>{asset.assetType?.nama || 'Unknown'}</small>
                                {activePlacement && (
                                  <>
                                    <small>•</small>
                                    <small className="text-primary">
                                      <IconifyIcon icon="tabler:calendar" className="me-1" />
                                      Sejak {new Date(activePlacement.sejak).toLocaleDateString('id-ID')}
                                    </small>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <IconifyIcon icon="tabler:server" className="fs-1 text-muted mb-2" />
                      <p className="text-muted mb-0">Tidak ada asset di lokasi ini</p>
                      <small className="text-muted">
                        {selectedLocation.totalAssetCount && selectedLocation.totalAssetCount > 0
                          ? `Namun ada ${selectedLocation.totalAssetCount} asset di sub-lokasi`
                          : 'Asset akan muncul saat ditempatkan di sini'}
                      </small>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card className="h-100">
              <CardBody className="d-flex align-items-center justify-content-center" style={{ minHeight: '500px' }}>
                <div className="text-center">
                  <IconifyIcon icon="tabler:map-pin" className="text-muted mb-3" style={{ fontSize: '64px' }} />
                  <h4 className="mb-2">Pilih Lokasi</h4>
                  <p className="text-muted mb-0">Pilih lokasi dari hierarki di sebelah kiri untuk melihat detail</p>
                </div>
              </CardBody>
            </Card>
          )}
        </Col>
      </Row>

      <Modal show={modalOpen} onHide={() => setModalOpen(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <IconifyIcon icon="tabler:building" className="me-2" />
            {locationForm.id ? 'Edit Lokasi' : 'Tambah Lokasi Baru'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSaveLocation}>
            <Form.Group className="mb-3">
              <Form.Label>Kode Lokasi *</Form.Label>
              <Form.Control
                type="text"
                value={locationForm.kode}
                onChange={(e) => setLocationForm({ ...locationForm, kode: e.target.value })}
                placeholder="Contoh: LOC-001, GD-A-LT3"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nama Lokasi *</Form.Label>
              <Form.Control
                type="text"
                value={locationForm.nama}
                onChange={(e) => setLocationForm({ ...locationForm, nama: e.target.value })}
                placeholder="Contoh: Gedung A - Lantai 3, Ruang Server"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Lokasi Parent (Opsional)</Form.Label>
              <Form.Select
                value={locationForm.parentId}
                onChange={(e) => setLocationForm({ ...locationForm, parentId: e.target.value })}
              >
                <option value="">Tidak ada (Root Location)</option>
                {locations
                  .filter(loc => loc.id !== locationForm.id)
                  .map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {getLocationPath(loc)}
                    </option>
                  ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Pilih lokasi parent untuk membuat hierarki lokasi
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={() => setModalOpen(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSaveLocation}>
            <IconifyIcon icon="tabler:check" className="me-1" />
            {locationForm.id ? 'Update' : 'Simpan'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default LocationManagementCard