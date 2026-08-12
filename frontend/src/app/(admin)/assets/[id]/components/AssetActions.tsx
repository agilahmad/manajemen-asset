import React, { useState, useEffect } from 'react'
import { Card, Button, Modal, Form, Row, Col } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

interface AssetActionsProps {
  asset: any
  assetTypes: any[]
  locations: any[]
  onSuccess: () => void
  onDelete: () => void
}

const AssetActions: React.FC<AssetActionsProps> = ({
  asset,
  assetTypes,
  locations,
  onSuccess,
  onDelete
}) => {
  const { showAlert } = useAlert()
  const [showEditModal, setShowEditModal] = useState(false)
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

  useEffect(() => {
    if (asset) {
      setFormData({
        kodeAset: asset.kodeAset || '',
        namaAset: asset.namaAset || '',
        nomorSeri: asset.nomorSeri || '',
        assetTypeId: asset.assetTypeId || '',
        status: asset.status || 'aktif',
        kondisi: asset.kondisi || '',
        tahunPerolehan: asset.tahunPerolehan || new Date().getFullYear(),
        nilaiPerolehan: asset.nilaiPerolehan || 0,
        sumberAnggaran: asset.sumberAnggaran || '',
        brand: asset.spesifikasi?.brand || '',
        model: asset.spesifikasi?.model || '',
        catatan: asset.spesifikasi?.catatan || '',
      })
    }
  }, [asset])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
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

      await assetApi.update(asset.id, payload)
      showAlert('success', 'Asset berhasil diupdate')
      setShowEditModal(false)
      onSuccess()
    } catch (error: any) {
      console.error('Error updating asset:', error)
      showAlert('error', error.response?.data?.message || 'Gagal mengupdate asset')
    }
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <h6 className="mb-3 fw-bold">Aksi</h6>
          <div className="vstack gap-2">
            <Button
              variant="warning"
              className="w-100 d-flex align-items-center justify-content-center gap-2 text-white"
              onClick={() => setShowEditModal(true)}
            >
              <IconifyIcon icon="tabler:edit" />
              Edit Asset
            </Button>
            <Button
              variant="danger"
              className="w-100 d-flex align-items-center justify-content-center gap-2"
              onClick={onDelete}
            >
              <IconifyIcon icon="tabler:trash" />
              Hapus Asset
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm mt-3">
        <Card.Body>
          <h6 className="mb-3 fw-bold">Quick Info</h6>
          <div className="vstack gap-3">
            <div>
              <p className="text-muted mb-1 fs-13">Created At</p>
              <p className="mb-0 fw-semibold fs-14">
                {asset.createdAt ? new Date(asset.createdAt).toLocaleDateString('id-ID') : '-'}
              </p>
            </div>
            <div>
              <p className="text-muted mb-1 fs-13">Updated At</p>
              <p className="mb-0 fw-semibold fs-14">
                {asset.updatedAt ? new Date(asset.updatedAt).toLocaleDateString('id-ID') : '-'}
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Asset</Modal.Title>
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
                    <option value="">Pilih Tipe</option>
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
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kondisi <span className="text-danger">*</span>
                  </Form.Label>

                  <Form.Select
                    value={formData.kondisi || ''}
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
              <Col md={4}>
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
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Nilai Perolehan <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.nilaiPerolehan}
                    onChange={(e) => setFormData({ ...formData, nilaiPerolehan: Number(e.target.value) })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Sumber Anggaran <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.sumberAnggaran}
                    onChange={(e) => setFormData({ ...formData, sumberAnggaran: e.target.value })}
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
              <Button variant="danger" onClick={() => setShowEditModal(false)}>Batal</Button>
              <Button variant="warning" type="submit" className="text-white">Update Asset</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default AssetActions