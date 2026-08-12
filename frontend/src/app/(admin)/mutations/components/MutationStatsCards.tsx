'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'

const MutationStatsCards = () => {
  const [stats, setStats] = useState({
    totalMutations: 0,
    thisMonth: 0,
    last7Days: 0,
    involvedUnits: 0
  })
  const [trends, setTrends] = useState({
    totalMutations: 0,
    thisMonth: 0,
    last7Days: 0,
    involvedUnits: 0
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
      
      let totalMutations = 0 
      let thisMonth = 0
      let last7Days = 0
      const units = new Set<string>()

      let lastMonthTotal = 0
      let lastMonthThisMonth = 0
      let lastMonth7Days = 0
      const lastMonthUnits = new Set<string>()

      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const last7DaysDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      const lastMonth7DaysStart = new Date(lastMonthEnd.getTime() - 7 * 24 * 60 * 60 * 1000)

      for (const asset of assetsData) {
        try {
          const mutationsRes = await assetApi.getMutations(asset.id)
          const assetMutations = Array.isArray(mutationsRes.data) ? mutationsRes.data : []

          totalMutations += assetMutations.length

          assetMutations.forEach((mutation: any) => {
            const mutationDate = new Date(mutation.tanggal)
            
            if (mutationDate >= startOfMonth) {
              thisMonth++
            }
            
            if (mutationDate >= last7DaysDate) {
              last7Days++
            }

            if (mutation.dariUnitId) {
              units.add(mutation.dariUnitId)
            }
            if (mutation.keUnitId) {
              units.add(mutation.keUnitId)
            }

            if (mutationDate >= lastMonthStart && mutationDate <= lastMonthEnd) {
              lastMonthTotal++
              lastMonthThisMonth++

              if (mutation.dariUnitId) {
                lastMonthUnits.add(mutation.dariUnitId)
              }
              if (mutation.keUnitId) {
                lastMonthUnits.add(mutation.keUnitId)
              }
            }

            if (mutationDate >= lastMonth7DaysStart && mutationDate <= lastMonthEnd) {
              lastMonth7Days++
            }
          })
        } catch (error) {
          console.error(`Error loading mutations for asset ${asset.id}:`, error)
        }
      }

      const calculateTrend = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0
        return Math.round(((current - previous) / previous) * 100)
      }

      setStats({
        totalMutations,
        thisMonth,
        last7Days,
        involvedUnits: units.size
      })

      setTrends({
        totalMutations: calculateTrend(totalMutations, lastMonthTotal),
        thisMonth: calculateTrend(thisMonth, lastMonthThisMonth),
        last7Days: calculateTrend(last7Days, lastMonth7Days),
        involvedUnits: calculateTrend(units.size, lastMonthUnits.size)
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      icon: 'tabler:transfer',
      title: 'Total Mutasi',
      value: stats.totalMutations,
      color: 'primary',
      trend: trends.totalMutations
    },
    {
      icon: 'tabler:calendar-month',
      title: 'Mutasi Bulan Ini',
      value: stats.thisMonth,
      color: 'success',
      trend: trends.thisMonth
    },
    {
      icon: 'tabler:clock',
      title: 'Mutasi 7 Hari',
      value: stats.last7Days,
      color: 'warning',
      trend: trends.last7Days
    },
    {
      icon: 'tabler:building',
      title: 'Unit Terlibat',
      value: stats.involvedUnits,
      color: 'info',
      trend: trends.involvedUnits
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

export default MutationStatsCards