'use client'

import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import ReportsStatsCards from './components/ReportsStatsCards'
import ReportsGrid from './components/ReportsGrid'
import PermissionGuard from '@/components/guards/PermissionGuard'

const ReportsAuditPage = () => {
  return (
    <PermissionGuard permissions={['report.read']}>
      <PageTitle title='Laporan & Audit' subTitle='Laporan dan Analisis Aset TIK' />
      <ReportsStatsCards />
      <Row>
        <Col xs={12}>
          <ReportsGrid />
        </Col>
      </Row>
    </PermissionGuard>
  )
}

export default ReportsAuditPage