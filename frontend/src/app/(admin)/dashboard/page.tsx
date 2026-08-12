'use client'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import PageTitle from '@/components/PageTitle'
import Stat from './components/Stat'
import { DailySales, Statistics, TotalRevenue } from './components/Charts'
import { BrandsListing, NewSignup, VisitorTraffics, DataUsesChart } from './components/Tables'

const DashboardPage = () => {
  return (
    <>
      <PageTitle title='Dashboard' />
      <Stat />
      <Row className="g-3">
        <Col xl={4}>
          <DailySales />
        </Col>
        <Col xl={4}>
          <Statistics />
        </Col>
        <Col xl={4}>
          <TotalRevenue />
        </Col>
      </Row>
      <Row className="g-3 mt-1">
        <Col xxl={6}>
          <BrandsListing />
        </Col>
        <Col xxl={6}>
          <NewSignup />
        </Col>
      </Row>
      <Row className="g-3 mt-1">
        <Col xl={8}>
          <VisitorTraffics />
        </Col>
        <Col xl={4}>
          <DataUsesChart />
        </Col>
      </Row>
    </>
  )
}

export default DashboardPage