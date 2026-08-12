import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import MaintenanceDetailCard from './components/MaintenanceDetailCard'
import PermissionGuard from '@/components/guards/PermissionGuard'

interface MaintenanceDetailPageProps {
  params: {
    id: string
  }
}

const MaintenanceDetailPage = ({ params }: MaintenanceDetailPageProps) => {
  return (
    <PermissionGuard permissions={['asset.read', 'asset.create', 'asset.update', 'asset.delete']}>
      <PageTitle title='Maintenance Records' subTitle='Asset Maintenance Details' />
      <Row>
        <Col xs={12}>
          <MaintenanceDetailCard assetId={params.id} />
        </Col>
      </Row>
    </PermissionGuard>
  )
}

export default MaintenanceDetailPage