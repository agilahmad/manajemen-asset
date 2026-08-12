'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'
import { useDataRefresh } from '@/components/contexts/DataRefreshContext'

interface Responsibility {
  tanggalAkhir?: string
  tanggalMulai: string
  unitKerjaId: string
}

interface StatData {
  current: number
  previous: number
}

const StatsCards = () => {
  const { refreshKey } = useDataRefresh()
  const [stats, setStats] = useState({
    activeCount: { current: 0, previous: 0 },
    withoutPJCount: { current: 0, previous: 0 },
    uniqueUnits: { current: 0, previous: 0 }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [refreshKey])

  const loadStats = async () => {
    try {
      setLoading(true)
      const assetsRes = await assetApi.getAll()
      const rawData = assetsRes.data.data || assetsRes.data || assetsRes || []
      const assets = Array.isArray(rawData) ? rawData : []
      
      const currentDate = new Date()
      currentDate.setHours(0, 0, 0, 0)
      
      const lastMonthDate = new Date(currentDate)
      lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)
      
      let currentActiveCount = 0
      let currentWithoutPJCount = 0
      const currentUnits = new Set<string>()

      let previousActiveCount = 0
      let previousWithoutPJCount = 0
      const previousUnits = new Set<string>()

      assets.forEach((asset: any) => {
        const penanggungJawab = asset.penanggungJawab && Array.isArray(asset.penanggungJawab) 
          ? asset.penanggungJawab 
          : []

        const currentActivePJ = penanggungJawab.filter((pj: Responsibility) => {
          const startDate = new Date(pj.tanggalMulai)
          startDate.setHours(0, 0, 0, 0)
          
          if (pj.tanggalAkhir) {
            const endDate = new Date(pj.tanggalAkhir)
            endDate.setHours(0, 0, 0, 0)
            return startDate <= currentDate && endDate >= currentDate
          }
          return startDate <= currentDate
        })

        const previousActivePJ = penanggungJawab.filter((pj: Responsibility) => {
          const startDate = new Date(pj.tanggalMulai)
          startDate.setHours(0, 0, 0, 0)
          
          if (pj.tanggalAkhir) {
            const endDate = new Date(pj.tanggalAkhir)
            endDate.setHours(0, 0, 0, 0)
            return startDate <= lastMonthDate && endDate >= lastMonthDate
          }
          return startDate <= lastMonthDate
        })

        currentActiveCount += currentActivePJ.length
        currentActivePJ.forEach((pj: Responsibility) => {
          if (pj.unitKerjaId) currentUnits.add(pj.unitKerjaId)
        })

        if (currentActivePJ.length === 0) {
          currentWithoutPJCount++
        }

        previousActiveCount += previousActivePJ.length
        previousActivePJ.forEach((pj: Responsibility) => {
          if (pj.unitKerjaId) previousUnits.add(pj.unitKerjaId)
        })

        if (previousActivePJ.length === 0) {
          previousWithoutPJCount++
        }
      })

      setStats({
        activeCount: { current: currentActiveCount, previous: previousActiveCount },
        withoutPJCount: { current: currentWithoutPJCount, previous: previousWithoutPJCount },
        uniqueUnits: { current: currentUnits.size, previous: previousUnits.size }
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculatePercentageChange = (current: number, previous: number): { value: string, isPositive: boolean } => {
    if (previous === 0 && current === 0) {
      return { value: '0%', isPositive: true }
    }
    
    if (previous === 0) {
      return { value: '100%', isPositive: true }
    }
    
    const change = ((current - previous) / previous) * 100
    const absChange = Math.abs(change)
    
    return {
      value: `${absChange.toFixed(1)}%`,
      isPositive: change >= 0
    }
  }

  const activeChange = calculatePercentageChange(stats.activeCount.current, stats.activeCount.previous)
  const withoutPJChange = calculatePercentageChange(stats.withoutPJCount.current, stats.withoutPJCount.previous)
  const unitsChange = calculatePercentageChange(stats.uniqueUnits.current, stats.uniqueUnits.previous)

  const statCards = [
    {
      icon: 'tabler:users',
      title: 'Penanggung Jawab Aktif',
      value: stats.activeCount.current,
      color: 'primary',
      trend: activeChange.value,
      isPositive: activeChange.isPositive
    },
    {
      icon: 'tabler:alert-circle',
      title: 'Asset Tanpa PJ Aktif',
      value: stats.withoutPJCount.current,
      color: 'warning',
      trend: withoutPJChange.value,
      isPositive: !withoutPJChange.isPositive
    },
    {
      icon: 'tabler:building',
      title: 'Unit Kerja Terdaftar',
      value: stats.uniqueUnits.current,
      color: 'info',
      trend: unitsChange.value,
      isPositive: unitsChange.isPositive
    }
  ]

  if (loading) {
    return (
      <Row className="row-cols-xxl-3 row-cols-md-3 row-cols-1">
        {[1, 2, 3].map((i) => (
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
    <Row className="row-cols-xxl-3 row-cols-md-3 row-cols-1">
      {statCards.map((stat, idx) => (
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
                <span className={`text-${stat.isPositive ? 'success' : 'danger'} me-2`}>
                  {stat.trend} 
                  <IconifyIcon 
                    icon={stat.isPositive ? 'tabler:caret-up-filled' : 'tabler:caret-down-filled'} 
                  />
                </span>
                <span className="text-nowrap">Since last month</span>
              </p>
            </CardBody>
          </Card>
        </Col>
      ))}
    </Row>
  )
}

export default StatsCards