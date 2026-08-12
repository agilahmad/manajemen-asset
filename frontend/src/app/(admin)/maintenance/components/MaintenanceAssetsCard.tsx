'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardFooter, CardHeader, Badge } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useRouter } from 'next/navigation'
import { assetApi } from '@/lib/api'

interface MaintenanceStats {
  total: number
  scheduled: number
  completed: number
  inProgress: number
  lastMaintenance?: any
  nextMaintenance?: any
}

interface Asset {
  id: string
  name: string
  assetType?: { nama: string }
  serialNumber: string
  maintenanceStats: MaintenanceStats
}

const MaintenanceAssetsCard = () => {
  const router = useRouter()
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadAssets()
  }, [])

  const loadAssets = async () => {
    try {
      setLoading(true)
      const response = await assetApi.getAll()

      let assetsData = []
      if (Array.isArray(response.data)) {
        assetsData = response.data
      } else if (response.data && Array.isArray(response.data.data)) {
        assetsData = response.data.data
      } else if (response.data && response.data.assets) {
        assetsData = response.data.assets
      }

      if (assetsData.length === 0) {
        setAssets([])
        setLoading(false)
        return
      }

      const assetsWithStats = await Promise.all(
        assetsData.map(async (asset: any) => {
          try {
            const maintenanceRes = await assetApi.getMaintenance(asset.id)

            let assetMaintenance = []
            if (Array.isArray(maintenanceRes.data)) {
              assetMaintenance = maintenanceRes.data
            } else if (maintenanceRes.data && Array.isArray(maintenanceRes.data.data)) {
              assetMaintenance = maintenanceRes.data.data
            }

            const scheduled = assetMaintenance.filter((m: any) => m.status === 'scheduled').length
            const completed = assetMaintenance.filter((m: any) => m.status === 'completed').length
            const inProgress = assetMaintenance.filter((m: any) => m.status === 'in_progress').length

            const sortedByDate = [...assetMaintenance].sort((a: any, b: any) => {
              const dateA = new Date(a.tanggalDijadwalkan || a.tanggal || a.maintenanceDate).getTime()
              const dateB = new Date(b.tanggalDijadwalkan || b.tanggal || b.maintenanceDate).getTime()
              return dateB - dateA
            })

            const lastMaintenance = sortedByDate.length > 0 ? sortedByDate[0] : null

            const scheduledMaintenance = assetMaintenance
              .filter((m: any) => m.status === 'scheduled')
              .sort((a: any, b: any) => {
                const dateA = new Date(a.tanggalDijadwalkan || a.tanggal || a.maintenanceDate).getTime()
                const dateB = new Date(b.tanggalDijadwalkan || b.tanggal || b.maintenanceDate).getTime()
                return dateA - dateB
              })

            const nextMaintenance = scheduledMaintenance.length > 0 ? scheduledMaintenance[0] : null

            return {
              id: asset.id,
              name: asset.namaAset || asset.name || 'Unnamed Asset',
              assetType: asset.assetType,
              serialNumber: asset.nomorSeri || asset.serialNumber || 'No Serial',
              maintenanceStats: {
                total: assetMaintenance.length,
                scheduled,
                completed,
                inProgress,
                lastMaintenance,
                nextMaintenance,
              },
            }
          } catch (error) {
            console.error(`Error loading maintenance for asset ${asset.id}:`, error)
            return {
              id: asset.id,
              name: asset.namaAset || asset.name || 'Unnamed Asset',
              assetType: asset.assetType,
              serialNumber: asset.nomorSeri || asset.serialNumber || 'No Serial',
              maintenanceStats: { 
                total: 0, 
                scheduled: 0, 
                completed: 0, 
                inProgress: 0 
              },
            }
          }
        })
      )

      setAssets(assetsWithStats)
    } catch (error) {
      console.error('Failed to load assets:', error)
      setAssets([])
    } finally {
      setLoading(false)
    }
  }

  const getMaintenanceHealthStatus = (stats: MaintenanceStats) => {
    if (!stats.lastMaintenance) {
      return { 
        status: 'needs-attention', 
        text: 'No maintenance history', 
        color: 'secondary' 
      }
    }

    const lastMaintenanceDate = new Date(
      stats.lastMaintenance.tanggalDijadwalkan || 
      stats.lastMaintenance.tanggal || 
      stats.lastMaintenance.maintenanceDate
    )
    
    const daysSinceLastMaintenance = Math.floor(
      (Date.now() - lastMaintenanceDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (stats.scheduled > 0) {
      return { 
        status: 'good', 
        text: `${stats.scheduled} upcoming`, 
        color: 'info' 
      }
    }
    
    if (daysSinceLastMaintenance > 180) {
      return { 
        status: 'warning', 
        text: `${daysSinceLastMaintenance} days overdue`, 
        color: 'warning' 
      }
    }
    
    return { 
      status: 'good', 
      text: `Last serviced ${daysSinceLastMaintenance}d ago`, 
      color: 'success' 
    }
  }

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = searchQuery === '' ||
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.assetType?.nama || '').toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSearch
  })

  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentAssets = filteredAssets.slice(startIndex, endIndex)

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
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    }
  }, [filteredAssets, currentPage, totalPages])

  return (
    <Card>
      <CardHeader className="border-bottom d-flex flex-wrap align-items-center gap-2">
        <div className="flex-grow-1">
          <h4 className="mb-0">Assets Overview</h4>
          <p className="text-muted mb-0 fs-13">Select an asset to view and manage maintenance records</p>
        </div>
        <div className="d-flex gap-2">
          <div className="position-relative">
            <input 
              type="text" 
              className="form-control ps-4" 
              placeholder="Search assets..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
            />
            <IconifyIcon icon="tabler:search" className="position-absolute top-50 translate-middle-y start-0 ms-2" />
          </div>
        </div>
      </CardHeader>

      {loading ? (
        <div className="p-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-3">Loading assets...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="p-5 text-center">
          <IconifyIcon icon="tabler:search" className="fs-1 text-muted mb-3" />
          <h5 className="text-muted">No assets found</h5>
          <p className="text-muted mb-0">Try adjusting your search query</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover text-nowrap mb-0">
            <thead className="bg-light-subtle">
              <tr>
                <th className="ps-3 fs-12 text-uppercase text-muted" style={{ width: '60px' }}>#</th>
                <th className="fs-12 text-uppercase text-muted">Asset Name</th>
                <th className="fs-12 text-uppercase text-muted">Type</th>
                <th className="fs-12 text-uppercase text-muted">Serial Number</th>
                <th className="fs-12 text-uppercase text-muted text-center">Total</th>
                <th className="fs-12 text-uppercase text-muted text-center">Scheduled</th>
                <th className="fs-12 text-uppercase text-muted text-center">Completed</th>
                <th className="fs-12 text-uppercase text-muted">Health Status</th>
                <th className="fs-12 text-uppercase text-muted">Next Maintenance</th>
                <th className="text-center fs-12 text-uppercase text-muted" style={{ width: 100 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentAssets.map((asset, index) => {
                const health = getMaintenanceHealthStatus(asset.maintenanceStats)
                const rowNumber = startIndex + index + 1
                return (
                  <tr key={asset.id}>
                    <td className="ps-3">
                      <span className="text-muted fw-medium">{rowNumber}</span>
                    </td>
                    <td>
                      <h6 className="fs-14 mb-0">{asset.name}</h6>
                    </td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary fs-12 p-1">
                        {asset.assetType?.nama || 'No Type'}
                      </span>
                    </td>
                    <td>
                      <span className="text-muted">{asset.serialNumber}</span>
                    </td>
                    <td className="text-center">
                      <span className="fw-bold">{asset.maintenanceStats.total}</span>
                    </td>
                    <td className="text-center">
                      <Badge bg="info" className="badge-soft">
                        {asset.maintenanceStats.scheduled}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Badge bg="success" className="badge-soft">
                        {asset.maintenanceStats.completed}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={health.color} className="badge-soft">
                        {health.text}
                      </Badge>
                    </td>
                    <td>
                      {asset.maintenanceStats.nextMaintenance ? (
                        <span className="text-muted fs-13">
                          <IconifyIcon icon="tabler:calendar" className="me-1" />
                          {new Date(
                            asset.maintenanceStats.nextMaintenance.tanggalDijadwalkan || 
                            asset.maintenanceStats.nextMaintenance.tanggal || 
                            asset.maintenanceStats.nextMaintenance.maintenanceDate
                          ).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      ) : (
                        <span className="text-muted fs-13">-</span>
                      )}
                    </td>
                    <td className="pe-3">
                      <div className="hstack gap-1 justify-content-end">
                        <Button 
                          variant="soft-primary" 
                          size="sm"
                          onClick={() => router.push(`/maintenance/${asset.id}`)}
                        >
                          <IconifyIcon icon="tabler:eye" className="me-1" />
                          View Details
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {filteredAssets.length > 0 && (
        <CardFooter className="border-top">
          <div className="d-flex justify-content-between align-items-center">
            <div className="text-muted fs-13">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredAssets.length)} of {filteredAssets.length} entries
            </div>
            <ul className="pagination mb-0 justify-content-center">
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
                <li 
                  key={index} 
                  className={`page-item ${page === currentPage ? 'active' : ''} ${page === '...' ? 'disabled' : ''}`}
                >
                  {page === '...' ? (
                    <span className="page-link">...</span>
                  ) : (
                    <button 
                      className="page-link"
                      onClick={() => handlePageChange(page as number)}
                    >
                      {page}
                    </button>
                  )}
                </li>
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
  )
}

export default MaintenanceAssetsCard