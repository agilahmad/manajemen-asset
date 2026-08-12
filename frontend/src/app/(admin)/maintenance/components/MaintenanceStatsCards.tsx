'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

interface MaintenanceStats {
  totalMaintenance: number
  scheduled: number
  completed: number
  inProgress: number
}

interface TrendData {
  totalMaintenance: number
  scheduled: number
  completed: number
  inProgress: number
}

const MaintenanceStatsCards = () => {
  const [stats, setStats] = useState<MaintenanceStats>({
    totalMaintenance: 0,
    scheduled: 0,
    completed: 0,
    inProgress: 0
  })
  const [trends, setTrends] = useState({
    totalMaintenance: 0,
    scheduled: 0,
    completed: 0,
    inProgress: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const assetsRes = await assetApi.getAll()
      const rawData = assetsRes.data.data || assetsRes.data || assetsRes || []
      const assets = Array.isArray(rawData) ? rawData : []
      
      let totalMaintenance = 0
      let scheduled = 0
      let completed = 0
      let inProgress = 0

      const currentDate = new Date()
      const lastMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
      const lastMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0)

      let lastMonthTotal = 0
      let lastMonthScheduled = 0
      let lastMonthCompleted = 0
      let lastMonthInProgress = 0

      await Promise.all(
        assets.map(async (asset: any) => {
          try {
            const maintenanceRes = await assetApi.getMaintenance(asset.id)
            let assetMaintenance = []
            
            if (Array.isArray(maintenanceRes.data)) {
              assetMaintenance = maintenanceRes.data
            } else if (maintenanceRes.data && Array.isArray(maintenanceRes.data.data)) {
              assetMaintenance = maintenanceRes.data.data
            }

            totalMaintenance += assetMaintenance.length
            scheduled += assetMaintenance.filter((m: any) => m.status === 'scheduled').length
            completed += assetMaintenance.filter((m: any) => m.status === 'completed').length
            inProgress += assetMaintenance.filter((m: any) => m.status === 'in_progress').length

            const lastMonthMaintenance = assetMaintenance.filter((m: any) => {
              const maintenanceDate = new Date(m.tanggalDijadwalkan || m.tanggal || m.maintenanceDate)
              return maintenanceDate >= lastMonthDate && maintenanceDate <= lastMonthEnd
            })

            lastMonthTotal += lastMonthMaintenance.length
            lastMonthScheduled += lastMonthMaintenance.filter((m: any) => m.status === 'scheduled').length
            lastMonthCompleted += lastMonthMaintenance.filter((m: any) => m.status === 'completed').length
            lastMonthInProgress += lastMonthMaintenance.filter((m: any) => m.status === 'in_progress').length
          } catch (error) {
            console.error(`Error loading maintenance for asset ${asset.id}:`, error)
          }
        })
      )

      const calculateTrend = (current: number, lastMonth: number): number => {
        if (lastMonth === 0) return current > 0 ? 100 : 0
        return Math.round(((current - lastMonth) / lastMonth) * 100)
      }

      setStats({ totalMaintenance, scheduled, completed, inProgress })
      setTrends({
        totalMaintenance: calculateTrend(totalMaintenance, lastMonthTotal),
        scheduled: calculateTrend(scheduled, lastMonthScheduled),
        completed: calculateTrend(completed, lastMonthCompleted),
        inProgress: calculateTrend(inProgress, lastMonthInProgress)
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      icon: 'tabler:tools',
      title: 'Total Maintenance',
      value: stats.totalMaintenance,
      color: 'primary',
      trend: trends.totalMaintenance
    },
    {
      icon: 'tabler:calendar-event',
      title: 'Scheduled',
      value: stats.scheduled,
      color: 'info',
      trend: trends.scheduled
    },
    {
      icon: 'tabler:circle-check',
      title: 'Completed',
      value: stats.completed,
      color: 'success',
      trend: trends.completed
    },
    {
      icon: 'tabler:progress',
      title: 'In Progress',
      value: stats.inProgress,
      color: 'warning',
      trend: trends.inProgress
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

export default MaintenanceStatsCards