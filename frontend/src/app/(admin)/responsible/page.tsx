import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import StatsCards from './components/StatsCards'
import PenanggungJawabCard from './components/PenanggungJawabCard'
import { DataRefreshProvider } from '@/components/contexts/DataRefreshContext'

const PenanggungJawabPage = () => {
  return (
    <>
      <PageTitle title='Penanggung Jawab Asset' />
      <DataRefreshProvider>
      <StatsCards />
      <Row>
        <Col xs={12}>
          <PenanggungJawabCard />
        </Col>
      </Row>
      </DataRefreshProvider>
    </>
  )
}

export default PenanggungJawabPage