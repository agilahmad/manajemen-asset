'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Card, Col, Row, Alert } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { userApi } from '@/lib/api'
import logoDark from '@/assets/images/logo-dark.png'
import logo from '@/assets/images/logo.png'

const LoginPage = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  try {
    const response = await userApi.login({
      username: email,
      password
    })

    const data = response.data
    const token = data.access_token || data.token
    let user = data.user || data

    if (!token) {
      setError('Login gagal, token tidak ditemukan')
      return
    }

    // SIMPAN SEMUA DULU
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))

    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email)
    } else {
      localStorage.removeItem('rememberedEmail')
    }

    // RELOAD PAGE supaya token fresh
    window.location.href = '/dashboard'  // <-- PAKAI INI BUKAN router.push

  } catch (err: any) {
    console.error('Login error:', err)
    const errorMessage = err.response?.data?.message ||
      err.response?.data?.error ||
      'Username atau password salah'
    setError(errorMessage)
  } finally {
    setLoading(false)
  }
}

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const rememberedEmail = localStorage.getItem('rememberedEmail')
      if (rememberedEmail) {
        setEmail(rememberedEmail)
        setRememberMe(true)
      }
    }
  }, [])

  const currentYear = new Date().getFullYear()

  return (
    <div className="auth-bg d-flex min-vh-100 justify-content-center align-items-center">
      <Row className="g-0 justify-content-center w-100 m-xxl-5 px-xxl-4 m-3">
        <Col xl={4} lg={5} md={6}>
          <Card className="overflow-hidden text-center h-100 p-xxl-4 p-3 mb-0">
            <Link href="/" className="auth-brand mb-4">
              <Image
                src={logoDark}
                alt="dark logo"
                height={26}
                className="logo-dark"
              />
              <Image
                src={logo}
                alt="logo light"
                height={26}
                className="logo-light"
              />
            </Link>

            <div className="mb-4">
              <div
                className="avatar-lg mx-auto mb-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.1) 0%, rgba(95, 114, 255, 0.1) 100%)',
                  border: '1px solid rgba(13, 110, 253, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%'
                }}
              >
                <IconifyIcon
                  icon="tabler:login"
                  className="text-primary"
                  style={{ fontSize: '32px' }}
                />
              </div>
              <h4 className="fw-semibold mb-2 fs-18">Masuk ke Akun Anda</h4>
              <p className="text-muted mb-0 fs-14">
                Masukkan email dan password untuk mengakses sistem
              </p>
            </div>

            {error && (
              <Alert
                variant="danger"
                className="d-flex align-items-center gap-2 mb-3 py-2"
                dismissible
                onClose={() => setError('')}
              >
                <IconifyIcon icon="tabler:alert-circle" />
                <span className="small">{error}</span>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="text-start mb-3">
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email / Username
                </label>
                <div className="position-relative">
                  <input
                    type="text"
                    id="email"
                    className="form-control bg-light bg-opacity-50 border-light py-2 ps-5"
                    placeholder="Masukkan email atau username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <IconifyIcon
                    icon="tabler:mail"
                    className="position-absolute top-50 translate-middle-y ms-3 text-muted"
                    style={{ left: '4px' }}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="position-relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="form-control bg-light bg-opacity-50 border-light py-2 ps-5 pe-5"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <IconifyIcon
                    icon="tabler:lock"
                    className="position-absolute top-50 translate-middle-y ms-3 text-muted"
                    style={{ left: '4px' }}
                  />
                  <button
                    type="button"
                    className="btn btn-link position-absolute top-50 translate-middle-y end-0 text-muted p-0 me-3"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    tabIndex={-1}
                  >
                    <IconifyIcon
                      icon={showPassword ? 'tabler:eye-off' : 'tabler:eye'}
                    />
                  </button>
                </div>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="checkbox-signin"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="checkbox-signin">
                    Ingat saya
                  </label>
                </div>
                <Link
                  href="/auth/recover-password"
                  className="text-muted border-bottom border-dashed fs-14"
                >
                  Lupa Password?
                </Link>
              </div>

              <div className="d-grid">
                <button
                  disabled={loading}
                  className="btn btn-primary fw-semibold py-2"
                  type="submit"
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <IconifyIcon icon="tabler:login" className="me-1" />
                      Masuk
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="text-muted fs-14 mb-4">
              Belum punya akun?
              <Link href="/auth/register" className="fw-semibold text-primary ms-1">
                Daftar Sekarang!
              </Link>
            </p>

            <div className="mt-auto">
              <p className="text-muted small mb-1">
                Sistem Informasi Manajemen Aset IT
              </p>
              <p className="mb-0 small text-muted">
                {currentYear} © IT Asset Management - By
                <span className="fw-bold text-decoration-underline text-uppercase text-reset ms-1">
                  SPBE System
                </span>
              </p>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default LoginPage