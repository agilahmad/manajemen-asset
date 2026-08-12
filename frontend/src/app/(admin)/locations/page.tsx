import PageTitle from '@/components/PageTitle'
import React from 'react'
import { Col, Row } from 'react-bootstrap'
import LocationStatsCards from './components/LocationStatsCards'
import LocationManagementCard from './components/LocationManagementCard'
import PermissionGuard from '@/components/guards/PermissionGuard'

const AssetLocationPage = () => {
  return (
     <PermissionGuard permissions={['asset.read', 'asset.create', 'asset.update', 'asset.delete']}>
      <PageTitle title='Asset Locations'/>
      
          <LocationStatsCards />
          <LocationManagementCard />
       
    </PermissionGuard>
  )
}

export default AssetLocationPage