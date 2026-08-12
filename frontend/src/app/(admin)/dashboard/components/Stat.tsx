'use client'
import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

interface AssetData {
  id: string
  status: string
  nilaiPerolehan?: number
}

interface StatType {
  title: string
  count: number
  icon: string
  variant: 'primary' | 'success' | 'warning' | 'danger'
  change: number
}

const StatCard = ({ change, count, icon, title, variant }: StatType) => {
  const isNegative = change < 0
  const isPositive = change > 0
  const trendColor = isNegative ? 'danger' : isPositive ? 'success' : 'muted'
  const trendIcon = isNegative ? 'tabler:caret-down-filled' : isPositive ? 'tabler:caret-up-filled' : 'tabler:minus'
  const trendText = change === 0 ? 'No change' : `${Math.abs(change)}%`

  return (
    <Card className="overflow-hidden">
      <CardBody>
        <h5 className="text-muted fs-13 text-uppercase" title={title}>
          {title}
        </h5>
        <div className="d-flex align-items-center gap-2 my-2 py-1">
          <div className="user-img fs-42 flex-shrink-0">
            <span className={`avatar-title text-bg-${variant} rounded-circle fs-22`}>
              <IconifyIcon icon={icon} />
            </span>
          </div>
          <h3 className="mb-0 fw-bold">{count.toLocaleString()}</h3>
          <IconifyIcon 
            icon={icon} 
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
  )
}

const Stat = () => {
  const [statData, setStatData] = useState<StatType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const assetsResponse = await assetApi.getAll()
      const rawData = assetsResponse.data.data || assetsResponse.data || assetsResponse || []
      const assets: AssetData[] = Array.isArray(rawData) ? rawData : []

      const statusCounts = assets.reduce((acc: Record<string, number>, asset: AssetData) => {
        const status = (asset.status || 'unknown').toLowerCase()
        acc[status] = (acc[status] || 0) + 1
        return acc
      }, {})

      const stats: StatType[] = [
        {
          title: 'Total Assets',
          count: assets.length,
          icon: 'tabler:package',
          variant: 'primary',
          change: 8.5
        },
        {
          title: 'Active Assets',
          count: statusCounts.aktif || 0,
          icon: 'tabler:circle-check',
          variant: 'success',
          change: 12.3
        },
        {
          title: 'In Maintenance',
          count: statusCounts.maintenance || 0,
          icon: 'tabler:tool',
          variant: 'warning',
          change: 5.2
        },
        {
          title: 'Aset Rusak',
          count: statusCounts.rusak || 0,
          icon: 'tabler:alert-triangle',
          variant: 'danger',
          change: -3.1
        }
      ]

      setStatData(stats)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Row className="row-cols-xxl-4 row-cols-md-2 row-cols-1">
        {[1, 2, 3, 4].map((idx) => (
          <Col key={idx}>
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
      {statData.map((item, idx) => (
        <Col key={idx}>
          <StatCard {...item} />
        </Col>
      ))}
    </Row>
  )
}

export default Stat