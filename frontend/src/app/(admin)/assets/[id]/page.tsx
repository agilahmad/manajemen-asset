'use client';

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, Nav, Tab, Button, Badge, Row, Col } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import PageTitle from '@/components/PageTitle'
import { assetApi, assetTypeApi, locationApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import AssetOverview from './components/AssetOverview';
import AssetHistory from './components/AssetHistory';
import AssetActions from './components/AssetActions';


export enum AssetStatus {
  aktif = 'AKTIF',
  maintenance = 'MAINTENANCE',
  rusak = 'RUSAK',
  dihapus = 'DIHAPUS',
}

const AssetDetailPage = () => {
  const router = useRouter()
  const params = useParams()
  const { showAlert } = useAlert()
  const assetId = params?.id as string

  const [asset, setAsset] = useState<any>(null)
  const [assetTypes, setAssetTypes] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [lifecycle, setLifecycle] = useState<any[]>([])
  const [maintenance, setMaintenance] = useState<any[]>([])
  const [mutations, setMutations] = useState<any[]>([])
  const [documents, setDocuments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (assetId) {
      loadAssetDetail()
    }
  }, [assetId])

  const loadAssetDetail = async () => {
    try {
      setLoading(true)
      const [assetRes, typesRes, locationsRes] = await Promise.all([
        assetApi.getOne(assetId),
        assetTypeApi.getAll(),
        locationApi.getAll(),
      ])

      const assetData = assetRes.data.data || assetRes.data
      setAsset(assetData)
      setAssetTypes(typesRes.data.data || typesRes.data || [])
      setLocations(locationsRes.data.data || locationsRes.data || [])

      try {
        const lifecycleRes = await assetApi.getLifecycle(assetId)
        setLifecycle(lifecycleRes.data.data || lifecycleRes.data || [])
      } catch (e) {
        setLifecycle([])
      }

      try {
        const maintenanceRes = await assetApi.getMaintenance(assetId)
        setMaintenance(maintenanceRes.data.data || maintenanceRes.data || [])
      } catch (e) {
        setMaintenance([])
      }

      try {
        const mutationsRes = await assetApi.getMutations(assetId)
        setMutations(mutationsRes.data.data || mutationsRes.data || [])
      } catch (e) {
        setMutations([])
      }

      try {
        const documentsRes = await assetApi.getDocuments(assetId)
        setDocuments(documentsRes.data.data || documentsRes.data || [])
      } catch (e) {
        setDocuments([])
      }
    } catch (error) {
      console.error('Error loading asset detail:', error)
      showAlert('error', 'Gagal memuat detail asset')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAsset = async () => {
    if (confirm('Apakah Anda yakin ingin menghapus asset ini?')) {
      try {
        await assetApi.delete(assetId)
        showAlert('success', 'Asset berhasil dihapus')
        router.push('/assets')
      } catch (error) {
        showAlert('error', 'Gagal menghapus asset')
      }
    }
  }

  type AssetStatusKey = keyof typeof AssetStatus

  const getStatusBadge = (status: string) => {
    const badges: Record<AssetStatusKey, string> = {
      aktif: 'info',
      maintenance: 'warning',
      rusak: 'danger',
      dihapus: 'secondary',
    }
    return badges[status as AssetStatusKey] || 'secondary'
  }
  const getStatusLabel = (status: string) => {
    return AssetStatus[status as AssetStatusKey] || status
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

  if (loading) {
    return (
      <>
        <PageTitle title="Detail Asset" subTitle="Assets" />
        <Card className="border-0 shadow-sm">
          <Card.Body className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted fw-medium">Memuat detail asset...</p>
          </Card.Body>
        </Card>
      </>
    )
  }

  if (!asset) {
    return (
      <>
        <PageTitle title="Detail Asset" subTitle="Assets" />
        <Card className="border-0 shadow-sm">
          <Card.Body className="text-center py-5">
            <IconifyIcon icon="tabler:package" className="fs-1 text-muted mb-3" />
            <p className="text-muted fw-medium">Asset tidak ditemukan</p>
            <Button variant="primary" onClick={() => router.push('/assets')}>
              Kembali ke Daftar Asset
            </Button>
          </Card.Body>
        </Card>
      </>
    )
  }

  return (
    <>
      <PageTitle title={String(asset.namaAset || 'Detail Asset')} subTitle="Assets" />

      <Row className="g-3">
        <Col lg={12}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-start gap-4">
                <div className={`avatar-xl bg-${getTypeVariant(asset.assetType?.kategori)}-subtle rounded d-flex align-items-center justify-content-center flex-shrink-0`}>
                  <IconifyIcon
                    icon={getTypeIcon(asset.assetType?.kategori)}
                    className={`fs-1 text-${getTypeVariant(asset.assetType?.kategori)}`}
                  />
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <div>
                      <h4 className="mb-1 fw-bold">{asset.namaAset}</h4>
                      <p className="text-muted mb-0">
                        {asset.assetType?.nama || '-'} • {asset.kodeAset}
                      </p>
                    </div>
                    <div className="d-flex gap-2">
                      <Badge bg={`${getStatusBadge(asset.status)}-subtle`} className="text-black fs-13 fw-semibold px-3 py-2">
                        {getStatusLabel(asset.status)}
                      </Badge>
                      <Button variant="light" size="sm" onClick={() => router.push('/assets')}>
                        <IconifyIcon icon="tabler:arrow-left" className="me-1" />
                        Kembali
                      </Button>
                    </div>
                  </div>

                  <Row className="g-3 mt-2">
                    <Col md={3}>
                      <div className="d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:qrcode" className="text-muted" />
                        <div>
                          <p className="text-muted mb-0 fs-12">Kode Asset</p>
                          <p className="mb-0 fw-semibold fs-14">{asset.kodeAset}</p>
                        </div>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:hash" className="text-muted" />
                        <div>
                          <p className="text-muted mb-0 fs-12">Nomor Seri</p>
                          <p className="mb-0 fw-semibold fs-14">{asset.nomorSeri || '-'}</p>
                        </div>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:heart-handshake" className="text-muted" />
                        <div>
                          <p className="text-muted mb-0 fs-12">Kondisi</p>
                          <p className="mb-0 fw-semibold fs-14">{asset.kondisi}</p>
                        </div>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div className="d-flex align-items-center gap-2">
                        <IconifyIcon icon="tabler:calendar" className="text-muted" />
                        <div>
                          <p className="text-muted mb-0 fs-12">Tahun Perolehan</p>
                          <p className="mb-0 fw-semibold fs-14">{asset.tahunPerolehan}</p>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <Tab.Container defaultActiveKey="overview">
                <Nav variant="pills" className="mb-4">
                  <Nav.Item>
                    <Nav.Link eventKey="overview" className="d-flex align-items-center gap-2">
                      <IconifyIcon icon="tabler:info-circle" />
                      Ringkasan
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="history" className="d-flex align-items-center gap-2">
                      <IconifyIcon icon="tabler:history" />
                      Riwayat
                    </Nav.Link>
                  </Nav.Item>
                </Nav>

                <Tab.Content>
                  <Tab.Pane eventKey="overview">
                    <AssetOverview asset={asset} />
                  </Tab.Pane>

                  <Tab.Pane eventKey="history">
                    <AssetHistory
                      lifecycle={lifecycle}
                      maintenance={maintenance}
                      mutations={mutations}
                      documents={documents}
                      assetId={assetId}
                      onSuccess={loadAssetDetail}
                    />
                  </Tab.Pane>
                </Tab.Content>
              </Tab.Container>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <AssetActions
            asset={asset}
            assetTypes={assetTypes}
            locations={locations}
            onSuccess={loadAssetDetail}
            onDelete={handleDeleteAsset}
          />
        </Col>
      </Row>
    </>
  )
}

export default AssetDetailPage