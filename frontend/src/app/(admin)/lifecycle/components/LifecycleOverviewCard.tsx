'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, Badge, Modal, Form, Row, Col, ProgressBar, ButtonGroup } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import { assetApi, assetLifecycleApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

interface LifecycleEvent {
  id: string
  assetId: string
  tahap: string
  tanggal: string
  catatan?: string
  asset?: {
    id: string
    kodeAset: string
    namaAset: string
    status: string
    tahunPerolehan: number
    assetType?: {
      nama: string
      kategori: string
    }
  }
}

const LIFECYCLE_STAGES = [
  { value: 'pengadaan', label: 'Pengadaan', color: 'info', icon: 'tabler:package' },
  { value: 'deployment', label: 'Deployment', color: 'primary', icon: 'tabler:upload' },
  { value: 'operasional', label: 'Operasional', color: 'success', icon: 'tabler:circle-check' },
  { value: 'maintenance', label: 'Maintenance', color: 'warning', icon: 'tabler:tool' },
  { value: 'upgrade', label: 'Upgrade', color: 'secondary', icon: 'tabler:arrow-up' },
  { value: 'dekomisi', label: 'Dekomisi', color: 'dark', icon: 'tabler:arrow-down' },
  { value: 'penghapusan', label: 'Penghapusan', color: 'danger', icon: 'tabler:circle-x' },
]

const LifecycleOverviewCard = () => {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [activeTab, setActiveTab] = useState<'timeline' | 'analytics'>('timeline')
  const [lifecycleEvents, setLifecycleEvents] = useState<LifecycleEvent[]>([])
  const [assets, setAssets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStage, setFilterStage] = useState('')
  const [selectedAsset, setSelectedAsset] = useState('')

  const [formData, setFormData] = useState({
    assetId: '',
    tahap: '',
    tanggal: new Date().toISOString().split('T')[0],
    catatan: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const assetsRes = await assetApi.getAll()
      const assetsData = Array.isArray(assetsRes.data) ? assetsRes.data : 
                        (assetsRes.data?.data && Array.isArray(assetsRes.data.data)) ? assetsRes.data.data : []
      setAssets(assetsData)
      
      const allEvents: LifecycleEvent[] = []

      for (const asset of assetsData) {
        try {
          const lifecycleRes = await assetApi.getLifecycle(asset.id)
          const assetEvents = Array.isArray(lifecycleRes.data) ? lifecycleRes.data : []
          
          assetEvents.forEach((event: any) => {
            allEvents.push({
              ...event,
              assetId: asset.id,
              asset: {
                id: asset.id,
                kodeAset: asset.kodeAset,
                namaAset: asset.namaAset,
                status: asset.status,
                tahunPerolehan: asset.tahunPerolehan,
                assetType: asset.assetType,
              },
            })
          })
        } catch (error) {
          console.error(`Error loading lifecycle for asset ${asset.id}:`, error)
        }
      }

      allEvents.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
      setLifecycleEvents(allEvents)
    } catch (error) {
      console.error('Error loading data:', error)
      showAlert('error', 'Gagal memuat data lifecycle')
      setLifecycleEvents([])
      setAssets([])
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = () => {
    setFormData({
      assetId: '',
      tahap: '',
      tanggal: new Date().toISOString().split('T')[0],
      catatan: '',
    })
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await assetLifecycleApi.create(formData)
      showAlert('success', 'Event lifecycle berhasil dicatat')
      handleCloseModal()
      loadData()
    } catch (error) {
      showAlert('error', 'Gagal mencatat event lifecycle')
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

  const getStageInfo = (stage: string) => {
    const normalizedStage = stage?.toLowerCase()
    return LIFECYCLE_STAGES.find(s => s.value.toLowerCase() === normalizedStage) || LIFECYCLE_STAGES[0]
  }

  const getAssetAge = (tahunPerolehan: number) => {
    return new Date().getFullYear() - tahunPerolehan
  }

  const getFilteredEvents = () => {
    let filtered = [...lifecycleEvents]

    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.asset?.namaAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.asset?.kodeAset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.tahap?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterStage) {
      filtered = filtered.filter(event => event.tahap?.toLowerCase() === filterStage.toLowerCase())
    }

    if (selectedAsset) {
      filtered = filtered.filter(event => event.assetId === selectedAsset)
    }

    return filtered
  }

  const getStageStats = () => {
    const stats: { [key: string]: number } = {}
    LIFECYCLE_STAGES.forEach(stage => {
      stats[stage.value] = lifecycleEvents.filter(e => e.tahap?.toLowerCase() === stage.value.toLowerCase()).length
    })
    return stats
  }

  const getAssetsByStage = () => {
    const assetStages: { [key: string]: Set<string> } = {}
    
    LIFECYCLE_STAGES.forEach(stage => {
      assetStages[stage.value] = new Set()
    })

    lifecycleEvents.forEach(event => {
      if (event.assetId && event.tahap) {
        const normalizedStage = event.tahap.toLowerCase()
        const matchingStage = LIFECYCLE_STAGES.find(s => s.value.toLowerCase() === normalizedStage)
        if (matchingStage && assetStages[matchingStage.value]) {
          assetStages[matchingStage.value].add(event.assetId)
        }
      }
    })

    return Object.entries(assetStages).map(([stage, assetIds]) => ({
      stage,
      count: assetIds.size,
      info: getStageInfo(stage)
    })).sort((a, b) => b.count - a.count)
  }

  const filteredEvents = getFilteredEvents()
  const stageStats = getStageStats()
  const assetsByStage = getAssetsByStage()
  const groupedByAsset = Array.from(new Set(filteredEvents.map(e => e.assetId)))

  return (
    <>
      <Card className="border-0 shadow-sm">
        <div className="card-header bg-body border-bottom-0 pb-0">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="card-title mb-0 d-flex align-items-center gap-2">
              <IconifyIcon icon="tabler:activity" className="fs-22 text-primary" />
              Tracking Lifecycle Asset
            </h4>
            <Button 
              variant="primary" 
              size="sm"
              onClick={handleOpenModal}
              className="d-flex align-items-center gap-2"
            >
              <IconifyIcon icon="tabler:plus" className="fs-18" />
              <span className="d-none d-sm-inline">Catat Event</span>
            </Button>
          </div>
          
          <ButtonGroup className="w-100 mb-3" size="sm">
            <Button
              variant={activeTab === 'timeline' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('timeline')}
              className="d-flex align-items-center justify-content-center gap-2"
            >
              <IconifyIcon icon="tabler:timeline" />
              Timeline
            </Button>
            <Button
              variant={activeTab === 'analytics' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('analytics')}
              className="d-flex align-items-center justify-content-center gap-2"
            >
              <IconifyIcon icon="tabler:chart-bar" />
              Analytics
            </Button>
          </ButtonGroup>
        </div>

        {activeTab === 'analytics' ? (
          <>
            <div className="p-3 bg-body-secondary border-bottom border-top">
              <Row className="g-2">
                <Col lg={8}>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-body border-end-0">
                      <IconifyIcon icon="tabler:search" className="text-muted" />
                    </span>
                    <input 
                      type="text" 
                      className="form-control border-start-0 ps-0" 
                      placeholder="Cari asset, kode, atau tahap..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </Col>
                <Col lg={4}>
                  <select 
                    className="form-select form-select-sm" 
                    value={filterStage}
                    onChange={(e) => setFilterStage(e.target.value)}
                  >
                    <option value="">Semua Tahap</option>
                    {LIFECYCLE_STAGES.map(stage => (
                      <option key={stage.value} value={stage.value}>{stage.label}</option>
                    ))}
                  </select>
                </Col>
              </Row>
            </div>

            <div className="p-3 p-lg-4">
              <Row className="g-3 mb-3">
                <Col lg={6}>
                  <Card className="border h-100 mb-0">
                    <div className="card-header bg-body-tertiary py-2 px-3">
                      <h6 className="mb-0 d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:chart-pie" className="text-primary" />
                        Distribusi Event per Tahap
                      </h6>
                    </div>
                    <Card.Body className="p-3">
                      {LIFECYCLE_STAGES.map((stage) => {
                        const count = stageStats[stage.value] || 0
                        const maxCount = Math.max(...Object.values(stageStats), 1)
                        const percentage = (count / maxCount) * 100
                        const totalPercentage = lifecycleEvents.length > 0 ? (count / lifecycleEvents.length) * 100 : 0

                        return (
                          <div key={stage.value} className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <div className="d-flex align-items-center gap-2">
                                <IconifyIcon icon={stage.icon} className={`text-${stage.color} fs-18`} />
                                <span className="fw-medium fs-13">{stage.label}</span>
                              </div>
                              <div className="d-flex align-items-center gap-2">
                                <Badge bg={stage.color} pill className="px-2">{count}</Badge>
                                <small className="text-muted fw-medium">{totalPercentage.toFixed(0)}%</small>
                              </div>
                            </div>
                            <ProgressBar 
                              now={percentage} 
                              variant={stage.color}
                              style={{ height: '6px' }}
                              className="rounded-pill"
                            />
                          </div>
                        )
                      })}
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6}>
                  <Card className="border h-100 mb-0">
                    <div className="card-header bg-body-tertiary py-2 px-3">
                      <h6 className="mb-0 d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:users" className="text-primary" />
                        Asset Unik per Tahap
                      </h6>
                    </div>
                    <Card.Body className="p-0">
                      <div className="table-responsive">
                        <table className="table table-sm table-hover mb-0 align-middle">
                          <thead className="table-light">
                            <tr>
                              <th className="border-0 py-2 ps-3 fw-semibold fs-13">Tahap</th>
                              <th className="border-0 py-2 text-center fw-semibold fs-13">Jumlah</th>
                              <th className="border-0 py-2 pe-3 text-end fw-semibold fs-13">%</th>
                            </tr>
                          </thead>
                          <tbody>
                            {assetsByStage.map((item) => {
                              const totalAssets = assets.length || 1
                              const percentage = ((item.count / totalAssets) * 100).toFixed(0)

                              return (
                                <tr key={item.stage}>
                                  <td className="ps-3 py-2">
                                    <div className="d-flex align-items-center gap-2">
                                      <IconifyIcon icon={item.info.icon} className={`text-${item.info.color} fs-18`} />
                                      <span className="fw-medium fs-13">{item.info.label}</span>
                                    </div>
                                  </td>
                                  <td className="text-center py-2">
                                    <Badge bg={item.info.color} pill className="px-2">
                                      {item.count}
                                    </Badge>
                                  </td>
                                  <td className="pe-3 text-end text-muted fw-medium fs-13 py-2">
                                    {percentage}%
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Card className="border mb-0">
                <div className="card-header bg-body-tertiary py-2 px-3">
                  <h6 className="mb-0 d-flex align-items-center gap-2">
                    <IconifyIcon icon="tabler:history" className="text-primary" />
                    Riwayat Event ({filteredEvents.length})
                  </h6>
                </div>
                <Card.Body className="p-0">
                  {filteredEvents.length === 0 ? (
                    <div className="p-5 text-center">
                      <IconifyIcon icon="tabler:database-off" className="fs-48 text-muted mb-2 opacity-50" />
                      <p className="text-muted mb-0 fs-14">Tidak ada event lifecycle</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm table-hover mb-0 align-middle">
                        <thead className="table-light">
                          <tr>
                            <th className="border-0 py-2 ps-3 fw-semibold fs-13">Tanggal</th>
                            <th className="border-0 py-2 fw-semibold fs-13">Asset</th>
                            <th className="border-0 py-2 fw-semibold fs-13">Tahap</th>
                            <th className="border-0 py-2 fw-semibold fs-13">Catatan</th>
                            <th className="border-0 py-2 pe-3 text-center fw-semibold fs-13">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEvents.slice(0, 50).map((event) => {
                            const stageInfo = getStageInfo(event.tahap)
                            return (
                              <tr key={event.id}>
                                <td className="ps-3 py-2">
                                  <span className="text-muted fs-13">{formatDate(event.tanggal)}</span>
                                </td>
                                <td className="py-2">
                                  {event.asset && (
                                    <div>
                                      <div className="fw-semibold fs-13">{event.asset.namaAset}</div>
                                      <small className="text-muted">{event.asset.kodeAset}</small>
                                    </div>
                                  )}
                                </td>
                                <td className="py-2">
                                  <Badge bg={stageInfo.color} pill className="px-2 d-inline-flex align-items-center gap-1">
                                    <IconifyIcon icon={stageInfo.icon} className="fs-12" />
                                    <span className="fs-12">{stageInfo.label}</span>
                                  </Badge>
                                </td>
                                <td className="py-2">
                                  <span className="text-muted fs-13">
                                    {event.catatan ? (event.catatan.length > 40 ? event.catatan.substring(0, 40) + '...' : event.catatan) : '-'}
                                  </span>
                                </td>
                                <td className="pe-3 py-2 text-center">
                                  <Button 
                                    variant="link" 
                                    size="sm" 
                                    className="p-0 text-primary"
                                    onClick={() => event.asset && handleAssetClick(event.asset.id)}
                                  >
                                    <IconifyIcon icon="tabler:eye" className="fs-18" />
                                  </Button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card.Body>
                {filteredEvents.length > 0 && (
                  <div className="card-footer bg-body-tertiary py-2 px-3 border-top">
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">
                        Menampilkan {Math.min(filteredEvents.length, 50)} dari {filteredEvents.length} event
                      </small>
                      {filteredEvents.length > 50 && (
                        <small className="text-muted">
                          <IconifyIcon icon="tabler:info-circle" className="me-1" />
                          Max 50 ditampilkan
                        </small>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </>
        ) : (
          <>
            <div className="p-3 bg-body-secondary border-bottom border-top">
              <Row className="g-2">
                <Col md={4}>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-body border-end-0">
                      <IconifyIcon icon="tabler:search" className="text-muted" />
                    </span>
                    <input 
                      type="text" 
                      className="form-control border-start-0 ps-0" 
                      placeholder="Cari..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </Col>
                <Col md={4}>
                  <select 
                    className="form-select form-select-sm" 
                    value={filterStage}
                    onChange={(e) => setFilterStage(e.target.value)}
                  >
                    <option value="">Semua Tahap</option>
                    {LIFECYCLE_STAGES.map(stage => (
                      <option key={stage.value} value={stage.value}>{stage.label}</option>
                    ))}
                  </select>
                </Col>
                <Col md={4}>
                  <select 
                    className="form-select form-select-sm" 
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                  >
                    <option value="">Semua Asset</option>
                    {assets.map(asset => (
                      <option key={asset.id} value={asset.id}>
                        {asset.namaAset} ({asset.kodeAset})
                      </option>
                    ))}
                  </select>
                </Col>
              </Row>
            </div>

            {loading ? (
              <div className="p-5 text-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-3 mb-0 fs-14">Memuat data...</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="p-5 text-center">
                <IconifyIcon icon="tabler:database-off" className="fs-48 text-muted mb-2 opacity-50" />
                <h6 className="text-muted mb-1">Tidak ada data lifecycle</h6>
                <p className="text-muted mb-0 fs-14">Silakan catat event untuk mulai tracking</p>
              </div>
            ) : (
              <div className="p-3 p-lg-4">
                <div className="vstack gap-3">
                  {groupedByAsset.map((assetId) => {
                    const assetEvents = filteredEvents
                      .filter(e => e.assetId === assetId)
                      .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
                    const asset = assetEvents[0]?.asset

                    return (
                      <Card key={assetId} className="border mb-0">
                        {asset && (
                          <div 
                            className="card-header bg-body-tertiary cursor-pointer py-2 px-3"
                            onClick={() => handleAssetClick(asset.id)}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center gap-2">
                                <div className="avatar-sm bg-primary-subtle rounded d-flex align-items-center justify-content-center flex-shrink-0">
                                  <IconifyIcon icon="tabler:package" className="fs-20 text-primary" />
                                </div>
                                <div>
                                  <h6 className="mb-0 fw-semibold fs-14">{asset.namaAset}</h6>
                                  <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <small className="text-muted">{asset.kodeAset}</small>
                                    <span className="text-muted">•</span>
                                    <small className="text-muted">{asset.assetType?.nama || '-'}</small>
                                    <span className="text-muted">•</span>
                                    <small className="text-muted">{getAssetAge(asset.tahunPerolehan)} tahun</small>
                                  </div>
                                </div>
                              </div>
                              <Badge bg="primary" pill className="px-2">
                                {assetEvents.length}
                              </Badge>
                            </div>
                          </div>
                        )}
                        <Card.Body className="p-3">
                          <div className="position-relative">
                            {assetEvents.map((event, index) => {
                              const stageInfo = getStageInfo(event.tahap)
                              const isLast = index === assetEvents.length - 1
                              
                              return (
                                <div key={event.id} className="position-relative pb-3">
                                  {!isLast && (
                                    <div 
                                      className="position-absolute start-0 top-0 bg-body-secondary"
                                      style={{ 
                                        width: '2px', 
                                        height: '100%',
                                        left: '15px',
                                        top: '32px'
                                      }}
                                    />
                                  )}
                                  <div className="d-flex gap-3 position-relative">
                                    <div className={`avatar-sm bg-${stageInfo.color}-subtle rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 border border-2 border-white shadow-sm`}>
                                      <IconifyIcon icon={stageInfo.icon} className={`fs-18 text-${stageInfo.color}`} />
                                    </div>
                                    <div className="flex-grow-1">
                                      <div className="d-flex justify-content-between align-items-start mb-1">
                                        <div>
                                          <h6 className="mb-0 fw-semibold fs-14">{stageInfo.label}</h6>
                                          <small className="text-muted">{formatDate(event.tanggal)}</small>
                                        </div>
                                        <Badge bg={stageInfo.color} pill className="px-2 fs-12">
                                          {stageInfo.label}
                                        </Badge>
                                      </div>
                                      {event.catatan && (
                                        <div className="bg-body-secondary p-2 rounded mt-2">
                                          <p className="mb-0 text-muted fs-13">{event.catatan}</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </Card.Body>
                      </Card>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <Modal show={modalOpen} onHide={handleCloseModal} centered>
        <Modal.Header closeButton className="border-bottom py-3">
          <Modal.Title className="d-flex align-items-center gap-2 fs-18">
            <IconifyIcon icon="tabler:plus-circle" className="text-primary fs-24" />
            Catat Event Lifecycle
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <div className="alert alert-info alert-dismissible fade show mb-3 py-2" role="alert">
            <div className="d-flex align-items-start gap-2">
              <IconifyIcon icon="tabler:info-circle" className="fs-18 mt-1" />
              <small>Event lifecycle akan tercatat secara permanen dalam sistem dan tidak dapat dihapus.</small>
            </div>
          </div>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold fs-14">
                Asset <span className="text-danger">*</span>
              </Form.Label>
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
                  <Form.Label className="fw-semibold fs-14">
                    Tahap <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.tahap}
                    onChange={(e) => setFormData({ ...formData, tahap: e.target.value })}
                    required
                     >
                    <option value="">Pilih Tahap</option>
                    {LIFECYCLE_STAGES.map(stage => (
                      <option key={stage.value} value={stage.value}>
                        {stage.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold fs-14">
                    Tanggal <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-0">
              <Form.Label className="fw-semibold fs-14">Catatan (Opsional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.catatan}
                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                placeholder="Keterangan tambahan..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="border-top py-2 px-4">
          <Button variant="light" size="sm" onClick={handleCloseModal}>
            Batal
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} className="d-flex align-items-center gap-1">
            <IconifyIcon icon="tabler:check" />
            Simpan Event
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default LifecycleOverviewCard
                 