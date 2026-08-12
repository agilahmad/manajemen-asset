import PageTitle from '@/components/PageTitle'
import AssetManager from './components/AssetManager'
import { Metadata } from 'next'
import PermissionGuard from '@/components/guards/PermissionGuard'

export const metadata: Metadata = { title: 'Asset Management' }

const AssetsPage = () => {
  return (
    <PermissionGuard roles={['superadmin']}>
      <PageTitle title='Manajemen Asset' subTitle='Apps' />
      <AssetManager />
    </PermissionGuard>
  )
}

export default AssetsPage