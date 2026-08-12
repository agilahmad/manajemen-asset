'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import {
  assetTypeApi,
  locationApi,
  jenisDokumenApi,
  jenisMaintenanceApi,
  unitKerjaApi,
  rolePermissionApi
} from '@/lib/api'

interface StatCard {
  icon: string
  title: string
  value: number
  color: string
  trend: number
}

const MasterDataStatsCards = () => {
  const [stats, setStats] = useState<StatCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)

      const [
        assetTypesRes,
        locationsRes,
        documentTypesRes,
        maintenanceTypesRes,
        unitKerjaRes,
        rolesRes,
        permissionsRes
      ] = await Promise.all([
        assetTypeApi.getAll(),
        locationApi.getAll(),
        jenisDokumenApi.getAll(),
        jenisMaintenanceApi.getAll(),
        unitKerjaApi.getAll(),
        rolePermissionApi.getRoles(),
        rolePermissionApi.getPermissions()
      ])

      const assetTypesData = Array.isArray(assetTypesRes.data) ? assetTypesRes.data : []
      const locationsData = Array.isArray(locationsRes.data) ? locationsRes.data : []
      const documentTypesData = Array.isArray(documentTypesRes.data) ? documentTypesRes.data : []
      const maintenanceTypesData = Array.isArray(maintenanceTypesRes.data) ? maintenanceTypesRes.data : []
      const unitKerjaData = Array.isArray(unitKerjaRes.data) ? unitKerjaRes.data : []
      const rolesData = Array.isArray(rolesRes.data) ? rolesRes.data : []
      const permissionsData = Array.isArray(permissionsRes.data) ? permissionsRes.data : []

      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

      const calculateGrowth = (data: any[], currentM: number, currentY: number, lastM: number, lastY: number) => {
        const thisMonth = data.filter((item: any) => {
          if (!item.createdAt) return false
          const date = new Date(item.createdAt)
          return date.getMonth() === currentM && date.getFullYear() === currentY
        }).length

        const previousMonth = data.filter((item: any) => {
          if (!item.createdAt) return false
          const date = new Date(item.createdAt)
          return date.getMonth() === lastM && date.getFullYear() === lastY
        }).length

        if (previousMonth === 0) return thisMonth > 0 ? 100 : 0
        return Math.round(((thisMonth - previousMonth) / previousMonth) * 100)
      }

      const statsData: StatCard[] = [
        {
          icon: 'tabler:database',
          title: 'Tipe Aset',
          value: assetTypesData.length,
          color: 'primary',
          trend: calculateGrowth(assetTypesData, currentMonth, currentYear, lastMonth, lastMonthYear)
        },
        {
          icon: 'tabler:map-pin',
          title: 'Lokasi',
          value: locationsData.length,
          color: 'success',
          trend: calculateGrowth(locationsData, currentMonth, currentYear, lastMonth, lastMonthYear)
        },
        {
          icon: 'tabler:file-text',
          title: 'Jenis Dokumen',
          value: documentTypesData.length,
          color: 'warning',
          trend: calculateGrowth(documentTypesData, currentMonth, currentYear, lastMonth, lastMonthYear)
        },
        {
          icon: 'tabler:tool',
          title: 'Jenis Maintenance',
          value: maintenanceTypesData.length,
          color: 'info',
          trend: calculateGrowth(maintenanceTypesData, currentMonth, currentYear, lastMonth, lastMonthYear)
        },
        {
          icon: 'tabler:building',
          title: 'Unit Kerja',
          value: unitKerjaData.length,
          color: 'danger',
          trend: calculateGrowth(unitKerjaData, currentMonth, currentYear, lastMonth, lastMonthYear)
        },
        {
          icon: 'tabler:shield',
          title: 'Roles',
          value: rolesData.length,
          color: 'secondary',
          trend: 0
        },
        {
          icon: 'tabler:lock',
          title: 'Permissions',
          value: permissionsData.length,
          color: 'dark',
          trend: 0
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
      <Row className="row-cols-xxl-4 row-cols-lg-3 row-cols-md-2 row-cols-1">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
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
    <Row className="row-cols-xxl-4 row-cols-lg-3 row-cols-md-2 row-cols-1">
      {stats.map((stat, idx) => {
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
    </Row >
  )
}

export default MasterDataStatsCards