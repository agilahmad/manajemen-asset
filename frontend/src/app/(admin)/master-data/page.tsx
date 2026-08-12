'use client'

import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import MasterDataStatsCards from './components/MasterDataStatsCards'
import MasterDataTabs from './components/MasterDataTabs'
import PermissionGuard from '@/components/guards/PermissionGuard'
import { useAuth } from '@/components/contexts/AuthContext'


const MasterDataPage = () => {
  return (
    <PermissionGuard roles={["superadmin"]}>
      <PageTitle title='Master Data' subTitle='Manajemen Data Master Sistem' />
      <MasterDataStatsCards />
      <Row>
        <Col xs={12}>
          <MasterDataTabs />
        </Col>
      </Row>
    </PermissionGuard>
  )
}

export default MasterDataPage