'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

const LifecycleStatsCards = () => {
  const [stats, setStats] = useState({
    activeAssets: 0,
    deletedAssets: 0,
    totalEvents: 0,
    avgLifespan: 0
  })
  const [trends, setTrends] = useState({
    activeAssets: 0,
    deletedAssets: 0,
    totalEvents: 0,
    avgLifespan: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const assetsRes = await assetApi.getAll()
      const assetsData = Array.isArray(assetsRes.data) ? assetsRes.data : 
                        (assetsRes.data?.data && Array.isArray(assetsRes.data.data)) ? assetsRes.data.data : []
      
      let totalEvents = 0
      let lastMonthTotalEvents = 0
      const activeAssets = assetsData.filter((a: any) => a.status !== 'dihapus').length
      const deletedAssets = assetsData.filter((a: any) => a.status === 'dihapus').length

      const now = new Date()
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

      const lastMonthActiveAssets = assetsData.filter((a: any) => {
        if (a.status !== 'dihapus') return false
        const createdDate = new Date(a.createdAt || now)
        return createdDate >= lastMonthStart && createdDate <= lastMonthEnd
      }).length

      const lastMonthDeletedAssets = assetsData.filter((a: any) => {
        if (a.status === 'dihapus') return false
        const deletedDate = new Date(a.updatedAt || now)
        return deletedDate >= lastMonthStart && deletedDate <= lastMonthEnd
      }).length

      for (const asset of assetsData) {
        try {
          const lifecycleRes = await assetApi.getLifecycle(asset.id)
          const assetEvents = Array.isArray(lifecycleRes.data) ? lifecycleRes.data : []
          totalEvents += assetEvents.length

          assetEvents.forEach((event: any) => {
            const eventDate = new Date(event.tanggal)
            if (eventDate >= lastMonthStart && eventDate <= lastMonthEnd) {
              lastMonthTotalEvents++
            }
          })
        } catch (error) {
          console.error(`Error loading lifecycle for asset ${asset.id}:`, error)
        }
      }

      const deletedAssetsWithYear = assetsData.filter((a: any) => a.status === 'dihapus' && a.tahunPerolehan)
      let avgLifespan = 0
      let lastMonthAvgLifespan = 0

      if (deletedAssetsWithYear.length > 0) {
        const totalYears = deletedAssetsWithYear.reduce((sum: number, asset: any) => {
          return sum + (new Date().getFullYear() - asset.tahunPerolehan)
        }, 0)
        avgLifespan = Math.round(totalYears / deletedAssetsWithYear.length)
      }

      const lastMonthDeletedWithYear = assetsData.filter((a: any) => {
        if (a.status !== 'dihapus' || !a.tahunPerolehan) return false
        const deletedDate = new Date(a.updatedAt || now)
        return deletedDate >= lastMonthStart && deletedDate <= lastMonthEnd
      })

      if (lastMonthDeletedWithYear.length > 0) {
        const totalYears = lastMonthDeletedWithYear.reduce((sum: number, asset: any) => {
          return sum + (new Date().getFullYear() - asset.tahunPerolehan)
        }, 0)
        lastMonthAvgLifespan = Math.round(totalYears / lastMonthDeletedWithYear.length)
      }

      const calculateTrend = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0
        return Math.round(((current - previous) / previous) * 100)
      }

      setStats({
        activeAssets,
        deletedAssets,
        totalEvents,
        avgLifespan
      })

      setTrends({
        activeAssets: calculateTrend(activeAssets, lastMonthActiveAssets),
        deletedAssets: calculateTrend(deletedAssets, lastMonthDeletedAssets),
        totalEvents: calculateTrend(totalEvents, lastMonthTotalEvents),
        avgLifespan: calculateTrend(avgLifespan, lastMonthAvgLifespan)
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      icon: 'tabler:circle-check',
      title: 'Asset Aktif',
      value: stats.activeAssets,
      color: 'success',
      trend: trends.activeAssets
    },
    {
      icon: 'tabler:circle-x',
      title: 'Asset Dihapus',
      value: stats.deletedAssets,
      color: 'danger',
      trend: trends.deletedAssets
    },
    {
      icon: 'tabler:activity',
      title: 'Total Event',
      value: stats.totalEvents,
      color: 'primary',
      trend: trends.totalEvents
    },
    {
      icon: 'tabler:clock',
      title: 'Rata-rata Usia (Tahun)',
      value: stats.avgLifespan,
      color: 'warning',
      trend: trends.avgLifespan
    }
  ]

  if (loading) {
    return (
      <Row className="row-cols-xxl-4 row-cols-md-2 row-cols-1">
        {[1, 2, 3, 4].map((i) => (
          <Col key={i}>
            <Card className="overflow-hidden">
              <CardBody>
                <div className="placeholder-glow">
                  <span className="placeholder col-6"></span>
                  <div className="placeholder placeholder-lg col-12 my-3"></div>
                  <span className="placeholder col-8"></span>
                </div>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>
    )
  }

  return (
    <Row className="row-cols-xxl-4 row-cols-md-2 row-cols-1">
      {statCards.map((stat, idx) => {
        const isNegative = stat.trend < 0
        const isPositive = stat.trend > 0
        const trendColor = isNegative ? 'danger' : isPositive ? 'success' : 'muted'
        const trendIcon = isNegative ? 'tabler:caret-down-filled' : isPositive ? 'tabler:caret-up-filled' : 'tabler:minus'
        const trendText = stat.trend === 0 ? 'No change' : `${Math.abs(stat.trend)}%`

        return (
          <Col key={idx}>
            <Card className="overflow-hidden">
              <CardBody>
                <h5 className="text-muted fs-13 text-uppercase" title={stat.title}>
                  {stat.title}
                </h5>
                <div className="d-flex align-items-center gap-2 my-2 py-1">
                  <div className="user-img fs-42 flex-shrink-0">
                    <span className={`avatar-title text-bg-${stat.color} rounded-circle fs-22`}>
                      <IconifyIcon icon={stat.icon} />
                    </span>
                  </div>
                  <h3 className="mb-0 fw-bold">{stat.value}</h3>
                  <IconifyIcon 
                    icon={stat.icon} 
                    className="ms-auto display-1 position-absolute opacity-25 text-muted widget-icon" 
                  />
                </div>
                <p className="mb-0 text-muted">
                  <span className={`text-${trendColor} me-2`}>
                    {trendText} 
                    <IconifyIcon icon={trendIcon} />
                  </span>
                  <span className="text-nowrap">Since last month</span>
                </p>
              </CardBody>
            </Card>
          </Col>
        )
      })}
    </Row>
  )
}

export default LifecycleStatsCards