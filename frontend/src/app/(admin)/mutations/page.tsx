import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import MutationStatsCards from './components/MutationStatsCards'
import MutationOverviewCard from './components/MutationOverviewCard'
import PermissionGuard from '@/components/guards/PermissionGuard'

const MutationsPage = () => {
  return (
    <PermissionGuard permissions={['asset.read', 'asset.create', 'asset.update', 'asset.delete']}>
      <PageTitle title='Mutasi Asset' subTitle='Mutation Management' />
      <MutationStatsCards />
      <Row>
        <Col xs={12}>
          <MutationOverviewCard />
        </Col>
      </Row>
    </PermissionGuard>
  )
}

export default MutationsPage