import React, { useState } from 'react'
import { Row, Col, Button, Form, Table, Modal } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import Can from '@/components/guards/Can'

interface AssetOverviewProps {
  asset: any
  onUpdate?: () => void
}

const AssetOverview: React.FC<AssetOverviewProps> = ({ asset, onUpdate }) => {
  const { showAlert } = useAlert()
  const [editingSpec, setEditingSpec] = useState(false)
  const [specDetails, setSpecDetails] = useState<any[]>(
    asset.spesifikasi?.details || []
  )
  const [newDetail, setNewDetail] = useState({ atribut: '', nilai: '' })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value || 0)
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const getLocationName = (location: any) => {
    if (!location) return '-'
    if (typeof location === 'string') return location
    if (typeof location === 'object' && location.nama) return String(location.nama)
    return '-'
  }

  const currentPlacement = Array.isArray(asset.penempatan)
    ? asset.penempatan.find((p: any) => !p.sampai)
    : null

  const currentResponsible = Array.isArray(asset.penanggungJawab)
    ? asset.penanggungJawab.find((r: any) => !r.tanggalAkhir)
    : null

  const handleAddDetail = () => {
    if (!newDetail.atribut || !newDetail.nilai) {
      showAlert('error', 'Atribut dan nilai harus diisi')
      return
    }
    setSpecDetails([...specDetails, { ...newDetail, isNew: true }])
    setNewDetail({ atribut: '', nilai: '' })
  }

  const handleRemoveNewDetail = (index: number) => {
    setSpecDetails(specDetails.filter((_, i) => i !== index))
  }

  const handleDeleteExisting = (id: string) => {
    setDeleteTargetId(id)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!deleteTargetId) return
    try {
      await assetApi.deleteSpecDetail(deleteTargetId)
      setSpecDetails(specDetails.filter((d) => d.id !== deleteTargetId))
      showAlert('success', 'Detail spesifikasi berhasil dihapus')
      if (onUpdate) onUpdate()
    } catch (error) {
      showAlert('error', 'Gagal menghapus detail spesifikasi')
    } finally {
      setShowDeleteModal(false)
      setDeleteTargetId(null)
    }
  }

  const handleSaveSpec = async () => {
    setSaving(true)
    try {
      const updateData = {
        spesifikasi: {
          brand: asset.spesifikasi?.brand,
          model: asset.spesifikasi?.model,
          catatan: asset.spesifikasi?.catatan,
          details: specDetails.map((d) => ({
            atribut: d.atribut,
            nilai: d.nilai
          }))
        }
      }
      await assetApi.update(asset.id, updateData)
      showAlert('success', 'Spesifikasi berhasil diperbarui')
      setEditingSpec(false)
      if (onUpdate) onUpdate()
    } catch (error) {
      showAlert('error', 'Gagal menyimpan spesifikasi')
    } finally {
      setSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setSpecDetails(asset.spesifikasi?.details || [])
    setNewDetail({ atribut: '', nilai: '' })
    setEditingSpec(false)
  }

  return (
    <div className="vstack gap-4">
      <div>
        <h6 className="mb-3 fw-bold d-flex align-items-center gap-2">
          <IconifyIcon icon="tabler:info-circle" className="text-primary" />
          Informasi Asset
        </h6>
        <Row className="g-3">
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Tipe Asset</p>
              <p className="mb-0 fw-semibold">{String(asset.assetType?.nama || '-')}</p>
            </div>
          </Col>
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Kategori</p>
              <p className="mb-0 fw-semibold">{String(asset.assetType?.kategori || '-')}</p>
            </div>
          </Col>
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Brand</p>
              <p className="mb-0 fw-semibold">{String(asset.spesifikasi?.brand || '-')}</p>
            </div>
          </Col>
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Model</p>
              <p className="mb-0 fw-semibold">{String(asset.spesifikasi?.model || '-')}</p>
            </div>
          </Col>
        </Row>
      </div>

      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="mb-0 fw-bold d-flex align-items-center gap-2">
            <IconifyIcon icon="tabler:list-details" className="text-primary" />
            Detail Spesifikasi
          </h6>
          <Can permissions={['asset.update']}>
            {!editingSpec && (
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => setEditingSpec(true)}
              >
                <IconifyIcon icon="tabler:edit" className="me-1" />
                Edit
              </Button>
            )}
          </Can>
        </div>

        {editingSpec ? (
          <Can permissions={['asset.update']}>
            <div className="border rounded p-3">
              {specDetails.length > 0 && (
                <Table responsive className="mb-3">
                  <thead>
                    <tr>
                      <th>Atribut</th>
                      <th>Nilai</th>
                      <th style={{ width: '80px' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {specDetails.map((detail, index) => (
                      <tr key={detail.id || `new-${index}`}>
                        <td>{detail.atribut}</td>
                        <td>{detail.nilai}</td>
                        <td>
                          <Can permissions={['asset.delete']}>
                            <Button
                              variant="link"
                              size="sm"
                              className="text-danger p-0"
                              onClick={() =>
                                detail.id
                                  ? handleDeleteExisting(detail.id)
                                  : handleRemoveNewDetail(index)
                              }
                            >
                              <IconifyIcon icon="tabler:trash" />
                            </Button>
                          </Can>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}

              <Can permissions={['asset.create']}>
                <div className="bg-light p-3 rounded mb-3">
                  <p className="text-muted mb-2 fs-13 fw-semibold">
                    Tambah Detail Baru
                  </p>
                  <Row className="g-2">
                    <Col md={5}>
                      <Form.Control
                        size="sm"
                        placeholder="Atribut (contoh: Processor)"
                        value={newDetail.atribut}
                        onChange={(e) =>
                          setNewDetail({ ...newDetail, atribut: e.target.value })
                        }
                      />
                    </Col>
                    <Col md={5}>
                      <Form.Control
                        size="sm"
                        placeholder="Nilai (contoh: Intel i7)"
                        value={newDetail.nilai}
                        onChange={(e) =>
                          setNewDetail({ ...newDetail, nilai: e.target.value })
                        }
                      />
                    </Col>
                    <Col md={2}>
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-100"
                        onClick={handleAddDetail}
                      >
                        <IconifyIcon icon="tabler:plus" />
                      </Button>
                    </Col>
                  </Row>
                </div>
              </Can>

              <div className="d-flex gap-2">
                <Button
                  variant="success"
                  size="sm"
                  onClick={handleSaveSpec}
                  disabled={saving}
                >
                  <IconifyIcon icon="tabler:check" className="me-1" />
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  <IconifyIcon icon="tabler:x" className="me-1" />
                  Batal
                </Button>
              </div>
            </div>
          </Can>
        ) : (
          <div className="border rounded p-3">
            {specDetails.length > 0 ? (
              <Table responsive className="mb-0">
                <tbody>
                  {specDetails.map((detail, index) => (
                    <tr key={detail.id || index}>
                      <td style={{ width: '40%' }} className="fw-semibold text-muted">
                        {detail.atribut}
                      </td>
                      <td>{detail.nilai}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <p className="text-muted text-center mb-0">
                Tidak ada detail spesifikasi
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <h6 className="mb-3 fw-bold d-flex align-items-center gap-2">
          <IconifyIcon icon="tabler:currency-dollar" className="text-success" />
          Informasi Finansial
        </h6>
        <Row className="g-3">
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Nilai Perolehan</p>
              <p className="mb-0 fw-bold text-success">{formatCurrency(asset.nilaiPerolehan)}</p>
            </div>
          </Col>
          <Col md={6}>
            <div className="p-3 border rounded">
              <p className="text-muted mb-1 fs-13">Sumber Anggaran</p>
              <p className="mb-0 fw-semibold">{String(asset.sumberAnggaran || '-')}</p>
            </div>
          </Col>
        </Row>
      </div>

      {currentPlacement && (
        <div>
          <h6 className="mb-3 fw-bold d-flex align-items-center gap-2">
            <IconifyIcon icon="tabler:map-pin" className="text-info" />
            Penempatan Saat Ini
          </h6>
          <div className="p-3 border rounded">
            <Row className="g-3">
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">Lokasi</p>
                <p className="mb-0 fw-semibold">
                  {getLocationName(currentPlacement.location)}
                </p>
              </Col>
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">Sejak</p>
                <p className="mb-0 fw-semibold">{formatDate(currentPlacement.sejak)}</p>
              </Col>
            </Row>
          </div>
        </div>
      )}

      {currentResponsible && (
        <div>
          <h6 className="mb-3 fw-bold d-flex align-items-center gap-2">
            <IconifyIcon icon="tabler:user" className="text-danger" />
            Penanggung Jawab
          </h6>
          <div className="p-3 border rounded">
            <Row className="g-3">
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">Nama</p>
                <p className="mb-0 fw-semibold">{String(currentResponsible.nama || '-')}</p>
              </Col>
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">NIP</p>
                <p className="mb-0 fw-semibold">{String(currentResponsible.nip || '-')}</p>
              </Col>
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">Jabatan</p>
                <p className="mb-0 fw-semibold">{String(currentResponsible.jabatan || '-')}</p>
              </Col>
              <Col md={6}>
                <p className="text-muted mb-1 fs-13">Unit Kerja</p>
                <p className="mb-0 fw-semibold">{String(currentResponsible.unitKerja?.nama || '-')}</p>
              </Col>
            </Row>
          </div>
        </div>
      )}

      {asset.spesifikasi?.catatan && (
        <div>
          <h6 className="mb-3 fw-bold d-flex align-items-center gap-2">
            <IconifyIcon icon="tabler:notes" className="text-warning" />
            Catatan
          </h6>
          <div className="p-3 border rounded">
            <p className="mb-0">{String(asset.spesifikasi.catatan)}</p>
          </div>
        </div>
      )}

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Konfirmasi Hapus</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Apakah Anda yakin ingin menghapus detail spesifikasi ini?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Batal
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default AssetOverview