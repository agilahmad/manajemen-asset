'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { locationApi, assetApi } from '@/lib/api'

const LocationStatsCards = () => {
  const [stats, setStats] = useState({
    totalLocations: 0,
    rootLocations: 0,
    totalAssets: 0,
    assetsWithLocation: 0
  })
  const [trends, setTrends] = useState({
    totalLocations: 0,
    rootLocations: 0,
    totalAssets: 0,
    assetsWithLocation: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      
      const [locationsRes, assetsRes] = await Promise.all([
        locationApi.getAll(),
        assetApi.getAll()
      ])

      const locationsData = Array.isArray(locationsRes.data) ? locationsRes.data : 
                           (locationsRes.data?.data && Array.isArray(locationsRes.data.data)) ? locationsRes.data.data : []
      
      const assetsData = Array.isArray(assetsRes.data) ? assetsRes.data : 
                        (assetsRes.data?.data && Array.isArray(assetsRes.data.data)) ? assetsRes.data.data : []

      const rootLocations = locationsData.filter((loc: any) => !loc.parentId)
      
      let assetsWithLocation = 0
      let lastMonthAssetsWithLocation = 0

      const now = new Date()
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

      for (const asset of assetsData) {
        try {
          const placementRes = await assetApi.getPlacement(asset.id)
          const placements = Array.isArray(placementRes.data) ? placementRes.data : []
          const hasActivePlacement = placements.some((p: any) => !p.sampai)
          if (hasActivePlacement) {
            assetsWithLocation++
          }

          const hadPlacementLastMonth = placements.some((p: any) => {
            const placementStart = new Date(p.sejak)
            const placementEnd = p.sampai ? new Date(p.sampai) : new Date()
            return placementStart <= lastMonthEnd && placementEnd >= lastMonthStart
          })
          if (hadPlacementLastMonth) {
            lastMonthAssetsWithLocation++
          }
        } catch (error) {
          console.error(`Error checking placement for asset ${asset.id}:`, error)
        }
      }

      const lastMonthLocations = locationsData.filter((loc: any) => {
        const createdDate = new Date(loc.createdAt || now)
        return createdDate <= lastMonthEnd
      }).length

      const lastMonthRootLocations = locationsData.filter((loc: any) => {
        if (loc.parentId) return false
        const createdDate = new Date(loc.createdAt || now)
        return createdDate <= lastMonthEnd
      }).length

      const lastMonthAssets = assetsData.filter((asset: any) => {
        const createdDate = new Date(asset.createdAt || now)
        return createdDate <= lastMonthEnd
      }).length

      const calculateTrend = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0
        return Math.round(((current - previous) / previous) * 100)
      }

      setStats({
        totalLocations: locationsData.length,
        rootLocations: rootLocations.length,
        totalAssets: assetsData.length,
        assetsWithLocation
      })

      setTrends({
        totalLocations: calculateTrend(locationsData.length, lastMonthLocations),
        rootLocations: calculateTrend(rootLocations.length, lastMonthRootLocations),
        totalAssets: calculateTrend(assetsData.length, lastMonthAssets),
        assetsWithLocation: calculateTrend(assetsWithLocation, lastMonthAssetsWithLocation)
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      icon: 'tabler:building',
      title: 'Total Lokasi',
      value: stats.totalLocations,
      color: 'primary',
      trend: trends.totalLocations
    },
    {
      icon: 'tabler:sitemap',
      title: 'Lokasi Root',
      value: stats.rootLocations,
      color: 'info',
      trend: trends.rootLocations
    },
    {
      icon: 'tabler:server',
      title: 'Total Asset',
      value: stats.totalAssets,
      color: 'success',
      trend: trends.totalAssets
    },
    {
      icon: 'tabler:map-pin-filled',
      title: 'Asset Ditempatkan',
      value: stats.assetsWithLocation,
      color: 'warning',
      trend: trends.assetsWithLocation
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

export default LocationStatsCards