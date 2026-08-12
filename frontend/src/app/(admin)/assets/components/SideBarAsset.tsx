'use client';

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import Link from 'next/link'
import { assetTypeApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'

interface SideBarAssetProps {
  onFilterChange?: (type: string, status: string) => void
}

const SideBarAsset: React.FC<SideBarAssetProps> = ({ onFilterChange }) => {
  const { showAlert } = useAlert()
  const [assetTypes, setAssetTypes] = useState<any[]>([])
  const [activeFilter, setActiveFilter] = useState({ type: '', status: '' })

  useEffect(() => {
    loadAssetTypes()
  }, [])

  const loadAssetTypes = async () => {
    try {
      const res = await assetTypeApi.getAll()
      const data = res.data.data || res.data
      setAssetTypes(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error loading asset types:', error)
      showAlert('error', 'Gagal memuat tipe asset')
      setAssetTypes([])
    }
  }

  const handleFilterClick = (type: string, status: string) => {
    setActiveFilter({ type, status })
    if (onFilterChange) {
      onFilterChange(type, status)
    }
  }

  return (
    <div className="offcanvas-xl offcanvas-start file-manager" tabIndex={-1} id="assetManagerSidebar" aria-labelledby="assetManagerSidebarLabel">
      <div className="d-flex flex-column">
        <div className="p-3">
          <div className="d-flex flex-column">
            <div className="file-menu mb-4">
              <h6 className="text-uppercase text-muted fs-12 mb-2 px-3">Status</h6>
              <Link 
                href="#" 
                onClick={(e) => { e.preventDefault(); handleFilterClick('', '') }} 
                className={`list-group-item d-flex align-items-center ${activeFilter.type === '' && activeFilter.status === '' ? 'active' : ''}`}
              >
                <IconifyIcon icon='tabler:layout-grid' className="fs-18 align-middle me-2" />
                Semua Asset
              </Link>
              <Link 
                href="#" 
                onClick={(e) => { e.preventDefault(); handleFilterClick('', 'ACTIVE') }} 
                className={`list-group-item d-flex align-items-center ${activeFilter.status === 'ACTIVE' ? 'active' : ''}`}
              >
                <IconifyIcon icon='tabler:circle-check' className="fs-18 align-middle me-2" />
                Aktif
              </Link>
              <Link 
                href="#" 
                onClick={(e) => { e.preventDefault(); handleFilterClick('', 'MAINTENANCE') }} 
                className={`list-group-item d-flex align-items-center ${activeFilter.status === 'MAINTENANCE' ? 'active' : ''}`}
              >
                <IconifyIcon icon='tabler:tool' className="fs-18 align-middle me-2" />
                Maintenance
              </Link>
              <Link
                href="#"
                onClick={(e) => { e.preventDefault(); handleFilterClick('', 'RUSAK') }}
                className={`list-group-item d-flex align-items-center ${activeFilter.status === 'RUSAK' ? 'active' : ''}`}
              >
                <IconifyIcon icon='tabler:alert-triangle' className="fs-18 align-middle me-2" />
                Rusak
              </Link>
              <Link
                href="#"
                onClick={(e) => { e.preventDefault(); handleFilterClick('', 'DIHAPUS') }}
                className={`list-group-item d-flex align-items-center ${activeFilter.status === 'DIHAPUS' ? 'active' : ''}`}
              >
                <IconifyIcon icon='tabler:trash' className="fs-18 align-middle me-2" />
                Dihapus
              </Link>
            </div>

            <div className="file-menu">
              <h6 className="text-uppercase text-muted fs-12 mb-2 px-3">Tipe Asset</h6>
              {assetTypes.map((type) => (
                <Link 
                  key={type.id}
                  href="#" 
                  onClick={(e) => { e.preventDefault(); handleFilterClick(type.id, '') }} 
                  className={`list-group-item d-flex align-items-center ${activeFilter.type === type.id ? 'active' : ''}`}
                >
                  <IconifyIcon 
                    icon={
                      type.kategori?.toLowerCase() === 'server' ? 'tabler:server' :
                      type.kategori?.toLowerCase() === 'network' ? 'tabler:network' :
                      type.kategori?.toLowerCase() === 'storage' ? 'tabler:database' :
                      type.kategori?.toLowerCase() === 'workstation' ? 'tabler:device-desktop' :
                      'tabler:box'
                    } 
                    className="fs-18 align-middle me-2" 
                  />
                  {type.nama}
                </Link>
              ))}
            </div>

           
          </div>
        </div>
      </div>
    </div>
  )
}

export default SideBarAsset