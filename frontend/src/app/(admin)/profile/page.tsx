'use client'

import PageTitle from '@/components/PageTitle'
import React, { useState, useEffect } from 'react'
import { Col, Row, Card, CardBody, CardHeader, Nav, Form, Button, Alert } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useAuth } from '@/hooks/useAuth'
import { userApi, unitKerjaApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

type TabType = 'profile' | 'security' | 'notifications'

interface UnitKerja {
  id: string
  kode: string
  nama: string
  parentId: string | null
  isActive: boolean
}

interface ProfileFormData {
  namaLengkap: string
  email: string
  nip: string
  jabatan: string
  unitKerjaId: string
}

interface SecurityFormData {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

interface NotificationSettings {
  emailNotif: boolean
  assetNotif: boolean
  maintenanceNotif: boolean
  mutationNotif: boolean
}

const ProfileSettingsPage = () => {
  const { user, loading: authLoading, refreshUser, roles: userRoles } = useAuth()
  const { showAlert } = useAlert()
  const [activeTab, setActiveTab] = useState<TabType>('profile')
  const [loading, setLoading] = useState(false)
  const [unitKerjaList, setUnitKerjaList] = useState<UnitKerja[]>([])
  const [currentUserData, setCurrentUserData] = useState<any>(null)
  
  const [profileData, setProfileData] = useState<ProfileFormData>({
    namaLengkap: '',
    email: '',
    nip: '',
    jabatan: '',
    unitKerjaId: '',
  })
  
  const [securityData, setSecurityData] = useState<SecurityFormData>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotif: true,
    assetNotif: true,
    maintenanceNotif: true,
    mutationNotif: false
  })

  useEffect(() => {
    loadUnitKerja()
  }, [])

  useEffect(() => {
    if (user?.id) {
      loadCurrentUser()
    }
  }, [user?.id])

  const loadUnitKerja = async () => {
    try {
      const response = await unitKerjaApi.getAll()
      const rawData = response.data.data || response.data || response || []
      const units = Array.isArray(rawData) ? rawData : []
      setUnitKerjaList(units.filter((u: UnitKerja) => u.isActive))
    } catch (error) {
      console.error('Error loading unit kerja:', error)
    }
  }

  const loadCurrentUser = async () => {
    if (!user?.id) return
    
    try {
      const response = await userApi.getOne(user.id)
      const userData = response.data.data || response.data || response
      
      setCurrentUserData(userData)
      setProfileData({
        namaLengkap: userData.namaLengkap || '',
        email: userData.email || '',
        nip: userData.nip || '',
        jabatan: userData.jabatan || '',
        unitKerjaId: userData.unitKerjaId || '',
      })
    } catch (error) {
      console.error('Error loading current user:', error)
    }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      const updateData = {
        namaLengkap: profileData.namaLengkap,
        email: profileData.email,
        jabatan: profileData.jabatan,
        unitKerjaId: profileData.unitKerjaId
      }

      await userApi.update(user.id, updateData)
      
      await loadCurrentUser()
      
      await refreshUser()
      
      showAlert('success', 'Profil berhasil diperbarui')
    } catch (error: any) {
      console.error('Profile update error:', error)
      const message = error.response?.data?.message || error.message || 'Gagal memperbarui profil'
      showAlert('error', message)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (securityData.newPassword !== securityData.confirmPassword) {
      showAlert('error', 'Password baru dan konfirmasi password tidak cocok')
      return
    }

    if (securityData.newPassword.length < 8) {
      showAlert('error', 'Password minimal 8 karakter')
      return
    }

    setLoading(true)
    try {
      await userApi.changePassword(user.id, {
        oldPassword: securityData.oldPassword,
        newPassword: securityData.newPassword
      })
      
      setSecurityData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      
      showAlert('success', 'Password berhasil diubah')
    } catch (error: any) {
      console.error('Password change error:', error)
      const message = error.response?.data?.message || 'Gagal mengubah password'
      showAlert('error', message)
    } finally {
      setLoading(false)
    }
  }

  const handleNotificationSave = async () => {
    setLoading(true)
    try {
      showAlert('success', 'Pengaturan notifikasi berhasil disimpan')
    } catch (error: any) {
      showAlert('error', 'Gagal menyimpan pengaturan notifikasi')
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (name?: string) => {
    if (!name) return 'U'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const getAvatarColor = (name?: string) => {
    return 'bg-secondary'
  }

  const getUserRoleName = () => {
    return userRoles.join(', ') || 'User'
  }

  const getRoleBadgeColor = () => {
    const roleName = userRoles[0]?.toLowerCase()
    if (!roleName) return 'secondary'
    if (roleName.includes('admin')) return 'danger'
    if (roleName.includes('manager')) return 'primary'
    return 'info'
  }

  const getUnitKerjaName = (unitKerjaId?: string) => {
    if (!unitKerjaId) return '-'
    const unit = unitKerjaList.find(u => u.id === unitKerjaId)
    return unit?.nama || currentUserData?.unitKerja?.nama || '-'
  }

  const displayUser = currentUserData || user

  if (authLoading) {
    return (
      <div className="p-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageTitle title='Pengaturan Profil'/>
      
      <Row>
        <Col xs={12} lg={4} xl={3}>
          <Card>
            <CardBody className="text-center">
              <div className="position-relative d-inline-block mb-3">
                <div className={`avatar avatar-xl rounded-circle ${getAvatarColor(displayUser?.namaLengkap)} d-inline-flex align-items-center justify-content-center`}>
                  <span className="avatar-title rounded-circle fs-1 fw-semibold text-white">
                    {getInitials(displayUser?.namaLengkap || displayUser?.username)}
                  </span>
                </div>
              </div>
              <h5 className="mb-1">{displayUser?.namaLengkap || displayUser?.username}</h5>
              <p className="text-muted mb-2">{displayUser?.email}</p>
              <span className={`badge badge-soft-${getRoleBadgeColor()} fs-12 mb-3`}>
                {getUserRoleName()}
              </span>
              
              <div className="text-start mt-4">
                <div className="d-flex align-items-center mb-3">
                  <IconifyIcon icon="tabler:id" className="fs-18 text-muted me-2" />
                  <div>
                    <small className="text-muted d-block">NIP</small>
                    <span className="fw-semibold">{displayUser?.nip || '-'}</span>
                  </div>
                </div>
                <div className="d-flex align-items-center mb-3">
                  <IconifyIcon icon="tabler:briefcase" className="fs-18 text-muted me-2" />
                  <div>
                    <small className="text-muted d-block">Jabatan</small>
                    <span className="fw-semibold">{displayUser?.jabatan || '-'}</span>
                  </div>
                </div>
                <div className="d-flex align-items-center mb-3">
                  <IconifyIcon icon="tabler:building" className="fs-18 text-muted me-2" />
                  <div>
                    <small className="text-muted d-block">Unit Kerja</small>
                    <span className="fw-semibold">{getUnitKerjaName(displayUser?.unitKerjaId)}</span>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <IconifyIcon icon="tabler:circle-check" className="fs-18 text-muted me-2" />
                  <div>
                    <small className="text-muted d-block">Status</small>
                    <span className={`badge badge-soft-${displayUser?.status === 'active' ? 'success' : 'danger'}`}>
                      {displayUser?.status || 'active'}
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col xs={12} lg={8} xl={9}>
          <Card>
            <CardHeader className="border-bottom">
              <Nav variant="tabs" className="nav-bordered">
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'profile'} 
                    onClick={() => setActiveTab('profile')}
                    className="cursor-pointer"
                  >
                    <IconifyIcon icon="tabler:user" className="me-1" />
                    Profil
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'security'} 
                    onClick={() => setActiveTab('security')}
                    className="cursor-pointer"
                  >
                    <IconifyIcon icon="tabler:lock" className="me-1" />
                    Keamanan
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'notifications'} 
                    onClick={() => setActiveTab('notifications')}
                    className="cursor-pointer"
                  >
                    <IconifyIcon icon="tabler:bell" className="me-1" />
                    Notifikasi
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </CardHeader>
            <CardBody className="p-4">
              {activeTab === 'profile' && (
                <Form onSubmit={handleProfileUpdate}>
                  <Alert variant="info" className="d-flex align-items-start gap-2 mb-4">
                    <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
                    <div>
                      <strong>Informasi:</strong>
                      <p className="mb-0 small">Pastikan data yang Anda masukkan sudah benar dan sesuai</p>
                    </div>
                  </Alert>

                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Nama Lengkap *</Form.Label>
                        <Form.Control
                          type="text"
                          value={profileData.namaLengkap}
                          onChange={(e) => setProfileData({ ...profileData, namaLengkap: e.target.value })}
                          placeholder="Masukkan nama lengkap"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Email *</Form.Label>
                        <Form.Control
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          placeholder="Masukkan email"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>NIP *</Form.Label>
                        <Form.Control
                          type="text"
                          value={profileData.nip}
                          onChange={(e) => setProfileData({ ...profileData, nip: e.target.value })}
                          placeholder="Masukkan NIP"
                          required
                          disabled
                        />
                        <Form.Text className="text-muted">
                          NIP tidak dapat diubah
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Jabatan</Form.Label>
                        <Form.Control
                          type="text"
                          value={profileData.jabatan}
                          onChange={(e) => setProfileData({ ...profileData, jabatan: e.target.value })}
                          placeholder="Masukkan jabatan"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Unit Kerja *</Form.Label>
                        <Form.Select
                          value={profileData.unitKerjaId}
                          onChange={(e) => setProfileData({ ...profileData, unitKerjaId: e.target.value })}
                          required
                        >
                          <option value="">Pilih Unit Kerja</option>
                          {unitKerjaList.map((unit) => (
                            <option key={unit.id} value={unit.id}>
                              {unit.kode} - {unit.nama}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <Button 
                      variant="danger" 
                      type="button"
                      onClick={() => {
                        const resetUser = currentUserData || user
                        if (resetUser) {
                          setProfileData({
                            namaLengkap: resetUser.namaLengkap || '',
                            email: resetUser.email || '',
                            nip: resetUser.nip || '',
                            jabatan: resetUser.jabatan || '',
                            unitKerjaId: resetUser.unitKerjaId || '',
                          })
                        }
                      }}
                    >
                      Batal
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <IconifyIcon icon="tabler:check" className="me-1" />
                          Simpan Perubahan
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              )}

              {activeTab === 'security' && (
                <Form onSubmit={handlePasswordChange}>
                  <Alert variant="warning" className="d-flex align-items-start gap-2 mb-4">
                    <IconifyIcon icon="tabler:alert-triangle" className="fs-5 mt-1" />
                    <div>
                      <strong>Perhatian:</strong>
                      <p className="mb-0 small">Password minimal 8 karakter dan kombinasi huruf serta angka</p>
                    </div>
                  </Alert>

                  <Row className="g-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Password Lama *</Form.Label>
                        <Form.Control
                          type="password"
                          value={securityData.oldPassword}
                          onChange={(e) => setSecurityData({ ...securityData, oldPassword: e.target.value })}
                          placeholder="Masukkan password lama"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Password Baru *</Form.Label>
                        <Form.Control
                          type="password"
                          value={securityData.newPassword}
                          onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                          placeholder="Masukkan password baru"
                          required
                          minLength={8}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Konfirmasi Password Baru *</Form.Label>
                        <Form.Control
                          type="password"
                          value={securityData.confirmPassword}
                          onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                          placeholder="Konfirmasi password baru"
                          required
                          minLength={8}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <Button 
                      variant="danger" 
                      type="button"
                      onClick={() => setSecurityData({ oldPassword: '', newPassword: '', confirmPassword: '' })}
                    >
                      Batal
                    </Button>
                    <Button variant="secondary" type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Mengubah...
                        </>
                      ) : (
                        <>
                          <IconifyIcon icon="tabler:lock" className="me-1" />
                          Ubah Password
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              )}

              {activeTab === 'notifications' && (
                <div>
                  <Alert variant="info" className="d-flex align-items-start gap-2 mb-4">
                    <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
                    <div>
                      <strong>Pengaturan Notifikasi:</strong>
                      <p className="mb-0 small">Kelola preferensi notifikasi Anda</p>
                    </div>
                  </Alert>

                  <div className="vstack gap-3">
                    <div className="d-flex justify-content-between align-items-center p-3 border rounded">
                      <div>
                        <h6 className="mb-1">Notifikasi Email</h6>
                        <p className="text-muted small mb-0">Terima notifikasi melalui email</p>
                      </div>
                      <Form.Check 
                        type="switch" 
                        id="email-notif" 
                        checked={notificationSettings.emailNotif}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNotif: e.target.checked })}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 border rounded">
                      <div>
                        <h6 className="mb-1">Notifikasi Aset Baru</h6>
                        <p className="text-muted small mb-0">Notifikasi saat ada aset baru ditambahkan</p>
                      </div>
                      <Form.Check 
                        type="switch" 
                        id="asset-notif" 
                        checked={notificationSettings.assetNotif}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, assetNotif: e.target.checked })}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 border rounded">
                      <div>
                        <h6 className="mb-1">Notifikasi Maintenance</h6>
                        <p className="text-muted small mb-0">Notifikasi jadwal maintenance aset</p>
                      </div>
                      <Form.Check 
                        type="switch" 
                        id="maintenance-notif" 
                        checked={notificationSettings.maintenanceNotif}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, maintenanceNotif: e.target.checked })}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 border rounded">
                      <div>
                        <h6 className="mb-1">Notifikasi Mutasi</h6>
                        <p className="text-muted small mb-0">Notifikasi perpindahan aset</p>
                      </div>
                      <Form.Check 
                        type="switch" 
                        id="mutation-notif" 
                        checked={notificationSettings.mutationNotif}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, mutationNotif: e.target.checked })}
                      />
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <Button 
                      variant="danger" 
                      type="button"
                      onClick={() => setNotificationSettings({
                        emailNotif: true,
                        assetNotif: true,
                        maintenanceNotif: true,
                        mutationNotif: false
                      })}
                    >
                      Batal
                    </Button>
                    <Button 
                      variant="primary" 
                      type="button"
                      onClick={handleNotificationSave}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <IconifyIcon icon="tabler:check" className="me-1" />
                          Simpan Pengaturan
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default ProfileSettingsPage