import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import UsersManagementCard from './components/UsersManagementCard'

const UsersManagementPage = () => {
  return (
    <>
      <PageTitle title='Manajemen Pengguna'/>
      <Row>
        <Col xs={12}>
          <UsersManagementCard />
        </Col>
      </Row>
    </>
  )
}

export default UsersManagementPage