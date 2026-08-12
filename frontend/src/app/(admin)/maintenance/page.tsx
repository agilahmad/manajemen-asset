import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import MaintenanceStatsCards from './components/MaintenanceStatsCards'
import MaintenanceAssetsCard from './components/MaintenanceAssetsCard'
import PermissionGuard from '@/components/guards/PermissionGuard'

const MaintenancePage = () => {
  return (
    <PermissionGuard permissions={['asset.read', 'asset.create', 'asset.update', 'asset.delete']}>
      <PageTitle title='Asset Maintenance' subTitle='Maintenance Management' />
      <MaintenanceStatsCards />
      <Row>
        <Col xs={12}>
          <MaintenanceAssetsCard />
        </Col>
      </Row>
    </PermissionGuard>
  )
}

export default MaintenancePage