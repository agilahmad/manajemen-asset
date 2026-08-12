'use client'
import React, { useEffect, useState } from 'react'
import { Button, Card, CardBody, CardFooter, CardHeader, Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import Link from 'next/link'
import { assetApi } from '@/lib/api'
import ReactApexChart from 'react-apexcharts'

interface AssetData {
  id: string
  namaAset?: string
  name?: string
  status: string
  kondisi?: string
  createdAt?: string
  created_at?: string
  assetType?: {
    nama?: string
    name?: string
  }
  penempatan?: Array<{
    sampai?: string
    location?: {
      nama?: string
      name?: string
    }
  }>
  penanggungJawab?: Array<{
    tanggalAkhir?: string
    [key: string]: any
  }>
  currentLocation?: string
}

interface MaintenanceData {
  id: string
  jenis: string
  tanggalDijadwalkan: string
  assetName?: string
}

export const BrandsListing = () => {
  const [assets, setAssets] = useState<AssetData[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  useEffect(() => {
    loadAssets()
  }, [])

  const loadAssets = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assetsData: AssetData[] = Array.isArray(rawData) ? rawData : []
      
      const assetsWithLocation = await Promise.all(
        assetsData.map(async (asset) => {
          try {
            const placementRes = await assetApi.getPlacement(asset.id)
            const placements = Array.isArray(placementRes.data) ? placementRes.data : 
                              (placementRes.data?.data && Array.isArray(placementRes.data.data)) ? placementRes.data.data : []
            
            const activePlacement = placements.find((p: any) => !p.sampai)
            const locationName = activePlacement?.location?.nama || activePlacement?.location?.name || 'Unassigned'
            
            return {
              ...asset,
              currentLocation: locationName
            }
          } catch (error) {
            console.error(`Error loading placement for asset ${asset.id}:`, error)
            return {
              ...asset,
              currentLocation: 'Unassigned'
            }
          }
        })
      )
      
      const sortedAssets = assetsWithLocation.sort((a: AssetData, b: AssetData) => {
        const dateA = new Date(a.createdAt || a.created_at || 0).getTime()
        const dateB = new Date(b.createdAt || b.created_at || 0).getTime()
        return dateB - dateA
      })

      setAssets(sortedAssets)
    } catch (error) {
      console.error('Error loading assets:', error)
    } finally {
      setLoading(false)
    }
  }

  const hasActivePJ = (asset: AssetData) => {
    if (!asset.penanggungJawab || !Array.isArray(asset.penanggungJawab) || asset.penanggungJawab.length === 0) {
      return false
    }
    return asset.penanggungJawab.some((pj: any) => !pj.tanggalAkhir)
  }

  const getStatusColor = (status: string) => {
    const statusLower = (status || '').toLowerCase()
    switch (statusLower) {
      case 'aktif':
        return 'success'
      case 'maintenance':
        return 'warning'
      case 'rusak':
        return 'danger'
      case 'dihapus':
        return 'secondary'
      default:
        return 'secondary'
    }
  }

  const totalPages = Math.ceil(assets.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentAssets = assets.slice(startIndex, endIndex)
  const activeCount = assets.filter(a => hasActivePJ(a)).length

  return (
    <Card className="h-100 d-flex flex-column">
      <CardHeader className="d-flex justify-content-between align-items-center bg-transparent border-bottom">
        <div>
          <h4 className="card-title mb-1">Recent Assets</h4>
          <p className="text-muted mb-0 fs-13">Latest registered assets</p>
        </div>
       
      </CardHeader>
      <CardBody className="p-0 flex-grow-1">
        <div className="bg-light bg-opacity-10 py-2 px-3 border-bottom">
          <p className="m-0 fs-13">
            <span className="fw-semibold text-success">{activeCount}</span> Assigned assets out of <span className="fw-semibold">{assets.length}</span> total
          </p>
        </div>
        
        {loading ? (
          <div className="p-3">
            <div className="placeholder-glow">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                  <div className="placeholder rounded-circle me-3" style={{ width: '48px', height: '48px' }}></div>
                  <div className="flex-grow-1">
                    <span className="placeholder col-6 mb-2"></span>
                    <span className="placeholder col-8"></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : currentAssets.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover table-centered mb-0">
              <thead className="table-light">
                <tr>
                  <th>Asset</th>
                  <th>Year</th>
                  <th>Location</th>
                  <th>Condition</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {currentAssets.map((asset, idx) => {
                  const assetName = asset.namaAset || asset.name || 'Unnamed Asset'
                  const assetType = asset.assetType?.nama || asset.assetType?.name || 'Uncategorized'
                  const location = asset.currentLocation || 'Unassigned'
                  const statusColor = getStatusColor(asset.status)
                  const year = new Date(asset.createdAt || asset.created_at || '').getFullYear()

                  return (
                    <tr key={idx}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="avatar-sm bg-primary bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center me-2">
                            <IconifyIcon icon="tabler:package" className="fs-4 text-primary" />
                          </div>
                          <div>
                            <h6 className="mb-0 fw-semibold">{assetName}</h6>
                            <span className="text-muted fs-12">{assetType}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="fw-medium">{year}</span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-1">
                          <IconifyIcon icon="tabler:map-pin" className="text-muted fs-5" />
                          <span>{location}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-soft-info">{asset.kondisi || 'N/A'}</span>
                      </td>
                      <td>
                        <span className={`badge badge-soft-${statusColor} d-inline-flex align-items-center gap-1`}>
                          <IconifyIcon icon='tabler:circle-filled' className="fs-6" />
                          {(asset.status || 'Unknown').charAt(0).toUpperCase() + (asset.status || 'Unknown').slice(1).toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="d-flex align-items-center justify-content-center py-5">
            <div className="text-center">
              <IconifyIcon icon="tabler:package-off" className="fs-1 text-muted mb-2" />
              <p className="text-muted mb-0">No assets found</p>
            </div>
          </div>
        )}
      </CardBody>
      {assets.length > 0 && (
        <CardFooter className="bg-transparent border-top">
          <div className="d-flex align-items-center justify-content-between">
            <div className="text-muted fs-13">
              Showing <span className="fw-semibold">{Math.min(startIndex + 1, assets.length)}</span> to <span className="fw-semibold">{Math.min(endIndex, assets.length)}</span> of <span className="fw-semibold">{assets.length}</span>
            </div>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); if (currentPage > 1) setCurrentPage(currentPage - 1) }}>
                  <IconifyIcon icon='tabler:chevron-left' />
                </Link>
              </li>
              {[...Array(Math.min(totalPages, 5))].map((_, idx) => {
                const pageNum = idx + 1
                return (
                  <li key={idx} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                    <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); setCurrentPage(pageNum) }}>
                      {pageNum}
                    </Link>
                  </li>
                )
              })}
              <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                <Link href="#" className="page-link" onClick={(e) => { e.preventDefault(); if (currentPage < totalPages) setCurrentPage(currentPage + 1) }}>
                  <IconifyIcon icon='tabler:chevron-right' />
                </Link>
              </li>
            </ul>
          </div>
        </CardFooter>
      )}
    </Card>
  )
}

export const NewSignup = () => {
  const [upcomingMaintenance, setUpcomingMaintenance] = useState<MaintenanceData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMaintenance()
  }, [])

  const loadMaintenance = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: any[] = Array.isArray(rawData) ? rawData : []

      const maintenancePromises = assets.slice(0, 20).map((asset: any) =>
        assetApi.getMaintenance(asset.id).catch(() => ({ data: [] }))
      )
      const maintenanceResults = await Promise.all(maintenancePromises)

      const allMaintenance = maintenanceResults.flatMap((result: any, index: number) => {
        const maintenanceData = result.data.data || result.data || []
        return maintenanceData.map((m: any) => ({
          ...m,
          assetName: assets[index]?.namaAset || assets[index]?.name || 'Unknown Asset'
        }))
      })

      const upcoming = allMaintenance
        .filter((m: MaintenanceData) => {
          const maintenanceDate = new Date(m.tanggalDijadwalkan)
          const today = new Date()
          const diffDays = Math.ceil((maintenanceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          return diffDays >= 0 && diffDays <= 30
        })
        .sort((a: MaintenanceData, b: MaintenanceData) => new Date(a.tanggalDijadwalkan).getTime() - new Date(b.tanggalDijadwalkan).getTime())
        .slice(0, 5)

      setUpcomingMaintenance(upcoming)
    } catch (error) {
      console.error('Error loading maintenance:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysUntil = (date: string) => {
    const maintenanceDate = new Date(date)
    const today = new Date()
    return Math.ceil((maintenanceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  }

  return (
    <Card className="h-100 d-flex flex-column">
      <CardHeader className="d-flex justify-content-between align-items-center bg-transparent border-bottom">
        <div>
          <h4 className="card-title mb-1">Upcoming Maintenance</h4>
          <p className="text-muted mb-0 fs-13">Scheduled in next 30 days</p>
        </div>
        <Dropdown align={'end'}>
          <DropdownToggle as={'a'} className="text-muted cursor-pointer">
            <IconifyIcon icon='tabler:dots-vertical' className="fs-5" />
          </DropdownToggle>
          <DropdownMenu>
            <DropdownItem as={Link} href="/maintenance">View All</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </CardHeader>
      <CardBody className="flex-grow-1">
        {loading ? (
          <div className="placeholder-glow">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                <div className="placeholder rounded-circle me-3" style={{ width: '40px', height: '40px' }}></div>
                <div className="flex-grow-1">
                  <span className="placeholder col-6 mb-2"></span>
                  <span className="placeholder col-8"></span>
                </div>
              </div>
            ))}
          </div>
        ) : upcomingMaintenance.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover table-centered mb-0">
              <tbody>
                {upcomingMaintenance.map((maintenance, idx) => {
                  const daysUntil = getDaysUntil(maintenance.tanggalDijadwalkan)
                  return (
                    <tr key={idx}>
                      <td style={{ width: '50px' }}>
                        <div className="avatar-sm bg-warning bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center">
                          <IconifyIcon icon="tabler:tool" className="fs-4 text-warning" />
                        </div>
                      </td>
                      <td>
                        <h6 className="mb-1 fw-semibold">{maintenance.assetName}</h6>
                        <span className="text-muted fs-12">{maintenance.jenis}</span>
                      </td>
                      <td className="text-end">
                        <div className="mb-1">
                          <span className={`badge ${daysUntil <= 7 ? 'badge-soft-danger' : 'badge-soft-warning'} fs-12`}>
                            {daysUntil} {daysUntil === 1 ? 'day' : 'days'}
                          </span>
                        </div>
                        <span className="text-muted fs-11">
                          {new Date(maintenance.tanggalDijadwalkan).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="d-flex align-items-center justify-content-center h-100 py-5">
            <div className="text-center">
              <IconifyIcon icon="tabler:calendar-check" className="fs-1 text-muted mb-2" />
              <p className="text-muted mb-0">No upcoming maintenance</p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

export const VisitorTraffics = () => {
  const [topLocations, setTopLocations] = useState<Array<{ location: string; locationId: string; count: number }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLocations()
  }, [])

  const loadLocations = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: any[] = Array.isArray(rawData) ? rawData : []

      const assetsByLocation = new Map<string, { name: string; count: number }>()
      
      for (const asset of assets) {
        try {
          const placementRes = await assetApi.getPlacement(asset.id)
          const placements = Array.isArray(placementRes.data) ? placementRes.data : 
                            (placementRes.data?.data && Array.isArray(placementRes.data.data)) ? placementRes.data.data : []
          
          const activePlacement = placements.find((p: any) => !p.sampai)
          
          if (activePlacement && activePlacement.locationId) {
            const locationName = activePlacement.location?.nama || activePlacement.location?.name || 'Unknown Location'
            const existing = assetsByLocation.get(activePlacement.locationId) || { name: locationName, count: 0 }
            assetsByLocation.set(activePlacement.locationId, {
              name: locationName,
              count: existing.count + 1
            })
          }
        } catch (error) {
          console.error(`Error loading placement for asset ${asset.id}:`, error)
        }
      }

      const locations = Array.from(assetsByLocation.entries())
        .map(([locationId, data]) => ({
          location: data.name,
          locationId,
          count: data.count
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6)

      setTopLocations(locations)
    } catch (error) {
      console.error('Error loading locations:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProgressColor = (index: number) => {
    const colors = ['primary', 'success', 'warning', 'info', 'danger', 'secondary']
    return colors[index] || 'secondary'
  }

  const totalAssets = topLocations.reduce((sum, loc) => sum + loc.count, 0)

  return (
    <Card className="h-100">
      <CardHeader className="d-flex justify-content-between align-items-center bg-transparent border-bottom">
        <div>
          <h4 className="card-title mb-1">Top Locations</h4>
          <p className="text-muted mb-0 fs-13">Asset distribution by location</p>
        </div>
        <Dropdown align={'end'}>
          <DropdownToggle as={'a'} className="text-muted cursor-pointer">
            <IconifyIcon icon='tabler:dots-vertical' className="fs-5" />
          </DropdownToggle>
          <DropdownMenu>
            <DropdownItem as={Link} href="/locations">View All</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="placeholder-glow">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="mb-4">
                <span className="placeholder col-6 mb-2"></span>
                <span className="placeholder col-12"></span>
              </div>
            ))}
          </div>
        ) : topLocations.length > 0 ? (
          <>
            {topLocations.map((location, idx) => {
              const percentage = Math.round((location.count / totalAssets) * 100)
              const color = getProgressColor(idx)
              return (
                <div key={idx} className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <div className={`badge bg-${color} bg-opacity-10 text-${color} rounded-circle d-flex align-items-center justify-content-center`} style={{ width: '32px', height: '32px' }}>
                        <IconifyIcon icon="tabler:map-pin" className="fs-5" />
                      </div>
                      <h6 className="mb-0 fw-semibold">{location.location}</h6>
                    </div>
                    <div className="text-end">
                      <span className="fw-semibold">{location.count}</span>
                      <span className="text-muted fs-12 ms-1">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className={`progress-bar bg-${color}`}
                      role="progressbar"
                      style={{ width: `${percentage}%` }}
                      aria-valuenow={percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    ></div>
                  </div>
                </div>
              )
            })}
          </>
        ) : (
          <div className="d-flex align-items-center justify-content-center py-5">
            <div className="text-center">
              <IconifyIcon icon="tabler:map-off" className="fs-1 text-muted mb-2" />
              <p className="text-muted mb-0">No location data available</p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

export const DataUsesChart = () => {
  const [chartData, setChartData] = useState<any>({ series: [], labels: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: any[] = Array.isArray(rawData) ? rawData : []

      const kondisiCounts = assets.reduce((acc: Record<string, number>, asset: any) => {
        const kondisi = asset.kondisi || 'Unknown'
        acc[kondisi] = (acc[kondisi] || 0) + 1
        return acc
      }, {})

      const labels = Object.keys(kondisiCounts)
      const series = Object.values(kondisiCounts)

      setChartData({ series, labels })
    } catch (error) {
      console.error('Error loading data uses:', error)
    } finally {
      setLoading(false)
    }
  }

  const chartOptions: any = {
    chart: {
      height: 380,
      type: 'donut',
    },
    series: chartData.series,
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '13px',
      markers: {
        width: 10,
        height: 10,
        radius: 12,
      },
    },
    labels: chartData.labels,
    colors: ["#6c5ffc", "#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#06b6d4"],
    dataLabels: {
      enabled: true,
      formatter: function (val: number) {
        return Math.round(val) + "%"
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total Assets',
              formatter: function (w: any) {
                return w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)
              }
            }
          }
        }
      }
    },
  }

  return (
    <Card className="h-100">
      <CardHeader className="d-flex justify-content-between align-items-center bg-transparent border-bottom">
        <div>
          <h4 className="card-title mb-1">Asset Condition</h4>
          <p className="text-muted mb-0 fs-13">Condition breakdown</p>
        </div>
        <Button variant='outline-primary' size='sm' onClick={loadData} className="d-flex align-items-center gap-1">
          <IconifyIcon icon='tabler:refresh' className="fs-5" />
        </Button>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="placeholder-glow">
            <div className="placeholder col-12" style={{ height: '380px' }}></div>
          </div>
        ) : chartData.series.length > 0 ? (
          <div dir="ltr">
            <ReactApexChart height={380} options={chartOptions} series={chartOptions.series} type="donut" className="apex-charts" />
          </div>
        ) : (
          <div className="d-flex align-items-center justify-content-center" style={{ height: '380px' }}>
            <div className="text-center">
              <IconifyIcon icon="tabler:chart-pie-off" className="fs-1 text-muted mb-2" />
              <p className="text-muted mb-0">No condition data available</p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}