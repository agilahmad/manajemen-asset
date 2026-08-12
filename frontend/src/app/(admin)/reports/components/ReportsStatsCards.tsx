'use client'

import React, { useEffect, useState } from 'react'
import { Badge, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

interface StatCard {
  icon: string
  title: string
  value: string
  color: string
  trend: number
  trendLabel: string
}

const ReportsStatsCards = () => {
  const [stats, setStats] = useState<StatCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      
      const assetsRes = await assetApi.getAll()
      const assets = Array.isArray(assetsRes.data) ? assetsRes.data : []
      
      const totalAssets = assets.length
      const totalValue = assets.reduce((sum, asset) => sum + (Number(asset.nilaiPerolehan) || 0), 0)
      const needsAttention = assets.filter(a => !a.penanggungJawab || a.penanggungJawab.length === 0).length

      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

      const assetsThisMonth = assets.filter((asset: any) => {
        if (!asset.createdAt) return false
        const date = new Date(asset.createdAt)
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear
      }).length

      const assetsLastMonth = assets.filter((asset: any) => {
        if (!asset.createdAt) return false
        const date = new Date(asset.createdAt)
        return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear
      }).length

      const valueThisMonth = assets
        .filter((asset: any) => {
          if (!asset.createdAt) return false
          const date = new Date(asset.createdAt)
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear
        })
        .reduce((sum, asset) => sum + (Number(asset.nilaiPerolehan) || 0), 0)

      const valueLastMonth = assets
        .filter((asset: any) => {
          if (!asset.createdAt) return false
          const date = new Date(asset.createdAt)
          return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear
        })
        .reduce((sum, asset) => sum + (Number(asset.nilaiPerolehan) || 0), 0)

      const calculateGrowth = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0
        return Math.round(((current - previous) / previous) * 100)
      }

      const formatCurrency = (value: number) => {
        if (value >= 1000000000) {
          return `Rp ${(value / 1000000000).toFixed(1)}M`
        } else if (value >= 1000000) {
          return `Rp ${(value / 1000000).toFixed(1)}Jt`
        } else if (value >= 1000) {
          return `Rp ${(value / 1000).toFixed(0)}K`
        }
        return `Rp ${value.toFixed(0)}`
      }

      const needsAttentionPercentage = totalAssets > 0 ? ((needsAttention / totalAssets) * 100).toFixed(1) : 0

      const statsData: StatCard[] = [
        {
          icon: 'tabler:package',
          title: 'Total Aset',
          value: totalAssets.toString(),
          color: 'primary',
          trend: calculateGrowth(assetsThisMonth, assetsLastMonth),
          trendLabel: 'vs bulan lalu'
        },
        {
          icon: 'tabler:coin',
          title: 'Nilai Aset',
          value: formatCurrency(totalValue),
          color: 'success',
          trend: calculateGrowth(valueThisMonth, valueLastMonth),
          trendLabel: 'vs bulan lalu'
        },
        {
          icon: 'tabler:alert-triangle',
          title: 'Butuh Perhatian',
          value: needsAttention.toString(),
          color: 'warning',
          trend: 0,
          trendLabel: `${needsAttentionPercentage}% dari total aset`
        },
        {
          icon: 'tabler:file-text',
          title: 'Total Laporan',
          value: '8',
          color: 'info',
          trend: 0,
          trendLabel: 'Jenis laporan tersedia'
        }
      ]

      setStats(statsData)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Row className="g-3 mb-4">
        {[1, 2, 3, 4].map((i) => (
          <Col key={i} xl={3} lg={6} md={6}>
            <Card className="shadow-sm">
              <CardBody>
                <div className="placeholder-glow">
                  <span className="placeholder col-6 mb-2"></span>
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
    <Row className="g-3 mb-4">
      {stats.map((stat, idx) => (
        <Col key={idx} xl={3} lg={6} md={6}>
          <Card className="shadow-sm hover-shadow-lg transition-all">
            <CardBody>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="flex-grow-1">
                  <h6 className="text-muted text-uppercase fs-12 mb-1">{stat.title}</h6>
                  <h3 className="mb-0 fw-bold">{stat.value}</h3>
                </div>
                <div className="avatar avatar-lg flex-shrink-0">
                  <span className={`avatar-title bg-soft-${stat.color} text-${stat.color} rounded-circle`}>
                    <IconifyIcon icon={stat.icon} className="fs-2" />
                  </span>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                {stat.trend !== 0 ? (
                  <>
                    <Badge bg={stat.trend >= 0 ? 'success' : 'danger'} pill>
                      <IconifyIcon 
                        icon={stat.trend >= 0 ? 'tabler:trending-up' : 'tabler:trending-down'} 
                        className="me-1"
                      />
                      {stat.trend >= 0 ? '+' : ''}{stat.trend}%
                    </Badge>
                    <span className="text-muted fs-13">{stat.trendLabel}</span>
                  </>
                ) : (
                  <span className="text-muted fs-13">{stat.trendLabel}</span>
                )}
              </div>
            </CardBody>
          </Card>
        </Col>
      ))}
    </Row>
  )
}

export default ReportsStatsCards