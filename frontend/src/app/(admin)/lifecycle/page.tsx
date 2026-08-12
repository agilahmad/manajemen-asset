import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import LifecycleStatsCards from './components/LifecycleStatsCards'
import LifecycleOverviewCard from './components/LifecycleOverviewCard'

const LifecyclePage = () => {
  return (
    <>
      <PageTitle title='Siklus Hidup Asset' />
      <LifecycleStatsCards />
      <Row>
        <Col xs={12}>
          <LifecycleOverviewCard />
        </Col>
      </Row>
    </>
  )
}

export default LifecyclePage