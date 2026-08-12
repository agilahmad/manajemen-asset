'use client'
import { ApexOptions } from 'apexcharts'
import React, { useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import { Card, CardBody, Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

interface AssetData {
  id: string
  status: string
  nilaiPerolehan?: number
  createdAt?: string
  created_at?: string
}

export const DailySales = () => {
  const [chartData, setChartData] = useState<any>({ categories: [], orders: [], delivered: [] })
  const [totalValue, setTotalValue] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: AssetData[] = Array.isArray(rawData) ? rawData : []

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      
      const assetsByMonth: Record<string, { orders: number; delivered: number }> = {}
      
      months.forEach(month => {
        assetsByMonth[month] = { orders: 0, delivered: 0 }
      })

      assets.forEach((asset: AssetData) => {
        const date = new Date(asset.createdAt || asset.created_at || '')
        const monthIndex = date.getMonth()
        const monthKey = months[monthIndex]
        const status = (asset.status || '').toLowerCase()
        
        if (assetsByMonth[monthKey]) {
          assetsByMonth[monthKey].orders++
          
          if (status === 'active') {
            assetsByMonth[monthKey].delivered++
          }
        }
      })

      const ordersData = months.map(month => assetsByMonth[month]?.orders || 0)
      const deliveredData = months.map(month => assetsByMonth[month]?.delivered || 0)

      const totalVal = assets.reduce((sum: number, asset: AssetData) => {
        const nilai = Number(asset.nilaiPerolehan) || 0
        return sum + nilai
      }, 0)

      setChartData({
        categories: months,
        orders: ordersData,
        delivered: deliveredData
      })

      setTotalValue(totalVal)
    } catch (error) {
      console.error('Error loading daily sales:', error)
      setTotalValue(0)
    } finally {
      setLoading(false)
    }
  }

  const DailySalesOpts: ApexOptions = {
    series: [
      {
        name: "Total Assets",
        type: "line",
        data: chartData.orders,
      },
      {
        name: "Active Assets",
        type: "line",
        data: chartData.delivered,
      }
    ],
    chart: {
      height: 320,
      type: "line",
      toolbar: {
        show: false,
      },
    },
    stroke: {
      dashArray: [0, 5],
      width: [3, 3],
      curve: 'smooth'
    },
    markers: {
      size: [0, 0],
      strokeWidth: 2,
      hover: {
        size: 5,
      },
    },
    xaxis: {
      categories: chartData.categories,
      axisTicks: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
    },
    yaxis: {
      min: 0,
      labels: {
        formatter: function (val) {
          return Math.round(val).toString()
        },
      },
    },
    grid: {
      strokeDashArray: 3,
      borderColor: 'var(--bs-border-color)',
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
    },
    colors: ["#6c5ffc", "#10b981"],
    tooltip: {
      shared: true,
      y: [{
        formatter: function (y) {
          if (typeof y !== "undefined") {
            return y + " assets"
          }
          return y
        },
      },
      {
        formatter: function (y) {
          if (typeof y !== "undefined") {
            return y + " assets"
          }
          return y
        },
      }],
    },
  }

  return (
    <Card className="h-100">
      <CardBody className="p-3">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h4 className="card-title mb-1">Asset Acquisition</h4>
            <p className="text-muted mb-0 fs-13">Monthly overview</p>
          </div>
         
        </div>
        
        {loading ? (
          <div className="placeholder-glow">
            <div className="placeholder col-12" style={{ height: '320px' }}></div>
          </div>
        ) : (
          <>
            <div className="mb-3">
              <h2 className="fw-bold mb-0">
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0
                }).format(totalValue)}
              </h2>
              <p className="text-muted fs-13 mb-0">Total Asset Value</p>
            </div>
            <div dir="ltr">
              <ReactApexChart height={320} options={DailySalesOpts} series={DailySalesOpts.series} type="line" className="apex-charts" />
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}

export const Statistics = () => {
  const [chartData, setChartData] = useState<any>({ categories: [], active: [], maintenance: [] })
  const [stats, setStats] = useState({ totalAssets: 0, activeAssets: 0, maintenanceAssets: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: AssetData[] = Array.isArray(rawData) ? rawData : []

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      
      const assetsByMonth: Record<string, { active: number; maintenance: number }> = {}
      
      months.forEach(month => {
        assetsByMonth[month] = { active: 0, maintenance: 0 }
      })

      assets.forEach((asset: AssetData) => {
        const date = new Date(asset.createdAt || asset.created_at || '')
        const monthIndex = date.getMonth()
        const monthKey = months[monthIndex]
        const status = (asset.status || '').toLowerCase()
        
        if (assetsByMonth[monthKey]) {
          if (status === 'active') {
            assetsByMonth[monthKey].active++
          } else if (status === 'maintenance') {
            assetsByMonth[monthKey].maintenance++
          }
        }
      })

      const activeData = months.map(month => assetsByMonth[month]?.active || 0)
      const maintenanceData = months.map(month => assetsByMonth[month]?.maintenance || 0)

      const statusCounts = assets.reduce((acc: Record<string, number>, asset: AssetData) => {
        const status = (asset.status || 'unknown').toLowerCase()
        acc[status] = (acc[status] || 0) + 1
        return acc
      }, {})

      setChartData({
        categories: months,
        active: activeData,
        maintenance: maintenanceData
      })

      setStats({
        totalAssets: assets.length,
        activeAssets: statusCounts.active || 0,
        maintenanceAssets: statusCounts.maintenance || 0
      })
    } catch (error) {
      console.error('Error loading statistics:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatisticsOpts: ApexOptions = {
    series: [
      {
        name: "Active Assets",
        type: "bar",
        data: chartData.active,
      },
      {
        name: "Maintenance",
        type: "bar",
        data: chartData.maintenance,
      }
    ],
    chart: {
      height: 320,
      type: "line",
      toolbar: {
        show: false,
      },
    },
    stroke: {
      width: [0, 0],
    },
    plotOptions: {
      bar: {
        columnWidth: "45%",
        borderRadius: 4,
      },
    },
    xaxis: {
      categories: chartData.categories,
      axisTicks: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
    },
    yaxis: {
      min: 0,
      labels: {
        formatter: function (val) {
          return Math.round(val).toString()
        },
      },
    },
    grid: {
      strokeDashArray: 3,
      borderColor: 'var(--bs-border-color)',
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
    },
    colors: ["#6c5ffc", "#f59e0b"],
    tooltip: {
      shared: true,
      y: [{
        formatter: function (y) {
          if (typeof y !== "undefined") {
            return y + " assets"
          }
          return y
        },
      },
      {
        formatter: function (y) {
          if (typeof y !== "undefined") {
            return y + " assets"
          }
          return y
        },
      }],
    },
  }

  return (
    <Card className="h-100">
      <CardBody className="p-3">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h4 className="card-title mb-1">Asset Statistics</h4>
            <p className="text-muted mb-0 fs-13">Monthly trends</p>
          </div>
          
        </div>

        {loading ? (
          <div className="placeholder-glow">
            <div className="placeholder col-12" style={{ height: '320px' }}></div>
          </div>
        ) : (
          <>
            <div className="row text-center mb-3">
              <div className="col-4">
                <h3 className="fw-bold mb-1">{stats.totalAssets}</h3>
                <p className="text-muted fs-12 mb-0">Total</p>
              </div>
              <div className="col-4">
                <h3 className="fw-bold mb-1 text-success">{stats.activeAssets}</h3>
                <p className="text-muted fs-12 mb-0">Active</p>
              </div>
              <div className="col-4">
                <h3 className="fw-bold mb-1 text-warning">{stats.maintenanceAssets}</h3>
                <p className="text-muted fs-12 mb-0">Maintenance</p>
              </div>
            </div>
            <div dir="ltr">
              <ReactApexChart height={320} options={StatisticsOpts} series={StatisticsOpts.series} type="line" className="apex-charts" />
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}

export const TotalRevenue = () => {
  const [chartData, setChartData] = useState<any>({ series: [], labels: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: AssetData[] = Array.isArray(rawData) ? rawData : []

      const statusCounts = assets.reduce((acc: Record<string, number>, asset: AssetData) => {
        const status = (asset.status || 'unknown').toLowerCase()
        const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1)
        acc[capitalizedStatus] = (acc[capitalizedStatus] || 0) + 1
        return acc
      }, {})

      const labels = Object.keys(statusCounts)
      const series = Object.values(statusCounts)

      setChartData({ series, labels })
    } catch (error) {
      console.error('Error loading total revenue:', error)
    } finally {
      setLoading(false)
    }
  }

  const TotalRevenueOpts: ApexOptions = {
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
              formatter: function (w) {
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
      <CardBody className="p-3">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h4 className="card-title mb-1">Status Distribution</h4>
            <p className="text-muted mb-0 fs-13">Asset status breakdown</p>
          </div>
         
        </div>

        {loading ? (
          <div className="placeholder-glow">
            <div className="placeholder col-12" style={{ height: '380px' }}></div>
          </div>
        ) : chartData.series.length > 0 ? (
          <div dir="ltr">
            <ReactApexChart height={380} options={TotalRevenueOpts} series={TotalRevenueOpts.series} type="donut" className="apex-charts" />
          </div>
        ) : (
          <div className="d-flex align-items-center justify-content-center" style={{ height: '380px' }}>
            <div className="text-center">
              <IconifyIcon icon="tabler:chart-pie-off" className="fs-1 text-muted mb-2" />
              <p className="text-muted mb-0">No status data available</p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}