'use client'

import React, { useState } from 'react'
import { Button, Card, CardHeader, CardBody, Modal, Form, Alert, Row, Col, Badge } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { assetApi } from '@/lib/api'
import { useAlert } from '@/components/contexts/AlertContext'
import PermissionGuard from '@/components/guards/PermissionGuard'

interface Report {
  id: string
  title: string
  description: string
  icon: string
  color: string
  category: string
}

interface Asset {
  id: string
  kodeAset: string
  namaAset: string
  nomorSeri?: string
  status: string
  kondisi: string
  tahunPerolehan: number
  nilaiPerolehan: number
  sumberAnggaran: string
  assetType?: {
    id: string
    nama: string
    kategori: string
  }
  penempatan?: Array<{
    location: {
      id: string
      nama: string
    }
  }>
  penanggungJawab?: Array<{
    nip: string
    nama: string
    jabatan: string
    unitKerja: {
      id: string
      nama: string
    }
  }>
  createdAt?: string
}

interface UnitData {
  unitId: string
  unitName: string
  totalAssets: number
  totalValue: number
  assets: Asset[]
}

interface MaintenanceRecord {
  id: string
  jenisMaintenanceId: string
  jenisMaintenance?: {
    nama: string
  }
  status: string
  tanggalDijadwalkan: string
  tanggalPelaksanaan?: string
  tanggalSelesai?: string
  biaya?: number
  penyedia?: string
  catatan?: string
  asset?: Asset
}

interface MutationRecord {
  id: string
  dariUnit: {
    id: string
    nama: string
  }
  keUnit: {
    id: string
    nama: string
  }
  tanggal: string
  nomorDokumen?: string
  catatan?: string
  asset?: Asset
}

interface LifecycleRecord {
  id: string
  tahap: string
  tanggal: string
  catatan?: string
  asset?: Asset
}

interface DocumentRecord {
  id: string
  jenisDokumen: {
    id: string
    nama: string
  }
  nomorDokumen: string
  tanggal: string
  filePath: string
  asset?: Asset
}

interface FilterState {
  period: string
  assetTypeId: string
  status: string
  locationId: string
  unitKerjaId: string
}

type ReportData = Asset[] | UnitData[] | MaintenanceRecord[] | MutationRecord[] | LifecycleRecord[] | DocumentRecord[] | any[]

const ReportsGrid = () => {
  const { showAlert } = useAlert()
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [filterModalOpen, setFilterModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<ReportData>([])
  
  const [filters, setFilters] = useState<FilterState>({
    period: new Date().getFullYear().toString(),
    assetTypeId: '',
    status: '',
    locationId: '',
    unitKerjaId: ''
  })

  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    period: new Date().getFullYear().toString(),
    assetTypeId: '',
    status: '',
    locationId: '',
    unitKerjaId: ''
  })

  const reports: Report[] = [
    {
      id: 'daftar-aset',
      title: 'Daftar Aset',
      description: 'Inventaris resmi aset TIK lengkap dengan detail',
      icon: 'tabler:file-text',
      color: 'primary',
      category: 'inventory'
    },
    {
      id: 'aset-per-unit',
      title: 'Aset per Unit Kerja',
      description: 'Sebaran dan distribusi aset berdasarkan unit kerja',
      icon: 'tabler:building',
      color: 'success',
      category: 'distribution'
    },
    {
      id: 'tanpa-penanggung-jawab',
      title: 'Aset Tanpa Penanggung Jawab',
      description: 'Daftar aset yang belum memiliki PIC',
      icon: 'tabler:user-x',
      color: 'warning',
      category: 'alert'
    },
    {
      id: 'riwayat-maintenance',
      title: 'Riwayat Maintenance',
      description: 'Histori pemeliharaan dan perbaikan aset',
      icon: 'tabler:tool',
      color: 'info',
      category: 'maintenance'
    },
    {
      id: 'riwayat-mutasi',
      title: 'Riwayat Mutasi',
      description: 'Perpindahan dan pemindahan aset antar unit',
      icon: 'tabler:arrows-exchange',
      color: 'danger',
      category: 'mutation'
    },
    {
      id: 'siklus-hidup',
      title: 'Siklus Hidup Aset',
      description: 'Tahapan lifecycle dari pengadaan hingga penghapusan',
      icon: 'tabler:refresh-dot',
      color: 'secondary',
      category: 'lifecycle'
    },
    {
      id: 'dokumen-aset',
      title: 'Dokumen Aset',
      description: 'Kelengkapan dokumen administrasi aset',
      icon: 'tabler:file-text',
      color: 'info',
      category: 'document'
    },
    {
      id: 'rekap-nilai',
      title: 'Rekap Nilai Aset',
      description: 'Rekapitulasi total nilai kekayaan aset TIK',
      icon: 'tabler:currency-dollar',
      color: 'warning',
      category: 'financial'
    }
  ]

  const handleOpenReport = async (report: Report) => {
    setSelectedReport(report)
    setLoading(true)
    setModalOpen(true)

    try {
      let data: ReportData = []
      
      const filterParams: any = {}
      if (appliedFilters.assetTypeId) filterParams.assetTypeId = appliedFilters.assetTypeId
      if (appliedFilters.status) filterParams.status = appliedFilters.status

      switch (report.id) {
        case 'daftar-aset':
          const assetsRes = await assetApi.getAll(filterParams)
          data = Array.isArray(assetsRes.data) ? assetsRes.data : []
          break
        
        case 'aset-per-unit':
          const assetsPerUnitRes = await assetApi.getAll(filterParams)
          const assetsPerUnit: Asset[] = Array.isArray(assetsPerUnitRes.data) ? assetsPerUnitRes.data : []
          const groupedByUnit: Record<string, { unitId: string; unitName: string; assets: Asset[] }> = {}
          
          assetsPerUnit.forEach((asset: Asset) => {
            const unitId = asset.penanggungJawab?.[0]?.unitKerja?.id || 'no-unit'
            const unitName = asset.penanggungJawab?.[0]?.unitKerja?.nama || 'Tanpa Unit'
            
            if (!groupedByUnit[unitId]) {
              groupedByUnit[unitId] = {
                unitId,
                unitName,
                assets: []
              }
            }
            groupedByUnit[unitId].assets.push(asset)
          })
          
          data = Object.values(groupedByUnit).map(group => ({
            unitId: group.unitId,
            unitName: group.unitName,
            totalAssets: group.assets.length,
            totalValue: group.assets.reduce((sum: number, a: Asset) => sum + (Number(a.nilaiPerolehan) || 0), 0),
            assets: group.assets
          })).sort((a, b) => b.totalValue - a.totalValue)
          break
        
        case 'tanpa-penanggung-jawab':
          const allAssetsRes = await assetApi.getAll(filterParams)
          const allAssets: Asset[] = Array.isArray(allAssetsRes.data) ? allAssetsRes.data : []
          data = allAssets.filter((asset: Asset) => !asset.penanggungJawab || asset.penanggungJawab.length === 0)
          break
        
        case 'riwayat-maintenance':
          const assetsForMaintenance = await assetApi.getAll(filterParams)
          const assetsList: Asset[] = Array.isArray(assetsForMaintenance.data) ? assetsForMaintenance.data : []
          const maintenancePromises = assetsList.map(asset => 
            assetApi.getMaintenance(asset.id).catch(() => ({ data: [] }))
          )
          const maintenanceResults = await Promise.all(maintenancePromises)
          const allMaintenance: MaintenanceRecord[] = []
          maintenanceResults.forEach((result, index) => {
            const records = Array.isArray(result.data) ? result.data : []
            records.forEach((record: any) => {
              allMaintenance.push({
                ...record,
                asset: assetsList[index]
              })
            })
          })
          data = allMaintenance.sort((a, b) => 
            new Date(b.tanggalDijadwalkan).getTime() - new Date(a.tanggalDijadwalkan).getTime()
          )
          break
        
        case 'riwayat-mutasi':
          const assetsForMutation = await assetApi.getAll(filterParams)
          const assetsListMutation: Asset[] = Array.isArray(assetsForMutation.data) ? assetsForMutation.data : []
          const mutationPromises = assetsListMutation.map(asset => 
            assetApi.getMutations(asset.id).catch(() => ({ data: [] }))
          )
          const mutationResults = await Promise.all(mutationPromises)
          const allMutations: MutationRecord[] = []
          mutationResults.forEach((result, index) => {
            const records = Array.isArray(result.data) ? result.data : []
            records.forEach((record: any) => {
              allMutations.push({
                ...record,
                asset: assetsListMutation[index]
              })
            })
          })
          data = allMutations.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
          break
        
        case 'siklus-hidup':
          const assetsForLifecycle = await assetApi.getAll(filterParams)
          const assetsListLifecycle: Asset[] = Array.isArray(assetsForLifecycle.data) ? assetsForLifecycle.data : []
          const lifecyclePromises = assetsListLifecycle.map(asset => 
            assetApi.getLifecycle(asset.id).catch(() => ({ data: [] }))
          )
          const lifecycleResults = await Promise.all(lifecyclePromises)
          const allLifecycle: LifecycleRecord[] = []
          lifecycleResults.forEach((result, index) => {
            const records = Array.isArray(result.data) ? result.data : []
            records.forEach((record: any) => {
              allLifecycle.push({
                ...record,
                asset: assetsListLifecycle[index]
              })
            })
          })
          data = allLifecycle.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
          break
        
        case 'dokumen-aset':
          const assetsForDocs = await assetApi.getAll(filterParams)
          const assetsListDocs: Asset[] = Array.isArray(assetsForDocs.data) ? assetsForDocs.data : []
          const docsPromises = assetsListDocs.map(asset => 
            assetApi.getDocuments(asset.id).catch(() => ({ data: [] }))
          )
          const docsResults = await Promise.all(docsPromises)
          const allDocs: DocumentRecord[] = []
          docsResults.forEach((result, index) => {
            const records = Array.isArray(result.data) ? result.data : []
            records.forEach((record: any) => {
              allDocs.push({
                ...record,
                asset: assetsListDocs[index]
              })
            })
          })
          data = allDocs.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
          break
        
        case 'rekap-nilai':
          const assetsForRekap = await assetApi.getAll(filterParams)
          const assetsDataRekap: Asset[] = Array.isArray(assetsForRekap.data) ? assetsForRekap.data : []
          const assetsByType: Record<string, { count: number; total: number }> = {}
          
          const totalAllAssets = assetsDataRekap.reduce((sum: number, a: Asset) => 
            sum + (Number(a.nilaiPerolehan) || 0), 0
          )
          
          assetsDataRekap.forEach((asset: Asset) => {
            const typeName = asset.assetType?.nama || 'Tidak Terkategori'
            if (!assetsByType[typeName]) {
              assetsByType[typeName] = { count: 0, total: 0 }
            }
            assetsByType[typeName].count++
            assetsByType[typeName].total += Number(asset.nilaiPerolehan) || 0
          })
          
          data = Object.entries(assetsByType).map(([type, info]) => ({
            type,
            count: info.count,
            total: info.total,
            percentage: totalAllAssets > 0 ? (info.total / totalAllAssets) * 100 : 0
          })).sort((a, b) => b.total - a.total)
          break
      }
      
      setReportData(data)
    } catch (error) {
      console.error('Error loading report data:', error)
      showAlert('error', 'Gagal memuat data laporan')
      setReportData([])
    } finally {
      setLoading(false)
    }
  }

  const flattenDataForExport = (data: any[]) => {
    if (!selectedReport) return data

    switch (selectedReport.id) {
      case 'daftar-aset':
        return (data as Asset[]).map(asset => ({
          'Kode Aset': asset.kodeAset,
          'Nama Aset': asset.namaAset,
          'Nomor Seri': asset.nomorSeri || '-',
          'Jenis': asset.assetType?.nama || '-',
          'Kategori': asset.assetType?.kategori || '-',
          'Status': asset.status,
          'Kondisi': asset.kondisi,
          'Tahun Perolehan': asset.tahunPerolehan,
          'Nilai Perolehan': Number(asset.nilaiPerolehan) || 0,
          'Sumber Anggaran': asset.sumberAnggaran,
          'Unit Kerja': asset.penanggungJawab?.[0]?.unitKerja?.nama || '-',
          'Penanggung Jawab': asset.penanggungJawab?.[0]?.nama || '-',
          'Lokasi': asset.penempatan?.[0]?.location?.nama || '-'
        }))

      case 'aset-per-unit':
        return (data as UnitData[]).map(unit => ({
          'Unit Kerja': unit.unitName,
          'Total Aset': unit.totalAssets,
          'Total Nilai': Number(unit.totalValue) || 0
        }))

      case 'tanpa-penanggung-jawab':
        return (data as Asset[]).map(asset => ({
          'Kode Aset': asset.kodeAset,
          'Nama Aset': asset.namaAset,
          'Jenis': asset.assetType?.nama || '-',
          'Status': asset.status,
          'Kondisi': asset.kondisi,
          'Nilai Perolehan': Number(asset.nilaiPerolehan) || 0
        }))

      case 'riwayat-maintenance':
        return (data as MaintenanceRecord[]).map(record => ({
          'Kode Aset': record.asset?.kodeAset || '-',
          'Nama Aset': record.asset?.namaAset || '-',
          'Jenis Maintenance': record.jenisMaintenance?.nama || '-',
          'Status': record.status,
          'Tanggal Dijadwalkan': formatDate(record.tanggalDijadwalkan),
          'Tanggal Pelaksanaan': record.tanggalPelaksanaan ? formatDate(record.tanggalPelaksanaan) : '-',
          'Tanggal Selesai': record.tanggalSelesai ? formatDate(record.tanggalSelesai) : '-',
          'Penyedia': record.penyedia || '-',
          'Biaya': record.biaya ? Number(record.biaya) : 0,
          'Catatan': record.catatan || '-'
        }))

      case 'riwayat-mutasi':
        return (data as MutationRecord[]).map(record => ({
          'Kode Aset': record.asset?.kodeAset || '-',
          'Nama Aset': record.asset?.namaAset || '-',
          'Dari Unit': record.dariUnit?.nama || '-',
          'Ke Unit': record.keUnit?.nama || '-',
          'Tanggal': formatDate(record.tanggal),
          'Nomor Dokumen': record.nomorDokumen || '-',
          'Catatan': record.catatan || '-'
        }))

      case 'siklus-hidup':
        return (data as LifecycleRecord[]).map(record => ({
          'Kode Aset': record.asset?.kodeAset || '-',
          'Nama Aset': record.asset?.namaAset || '-',
          'Tahap': record.tahap,
          'Tanggal': formatDate(record.tanggal),
          'Catatan': record.catatan || '-'
        }))

      case 'dokumen-aset':
        return (data as DocumentRecord[]).map(record => ({
          'Kode Aset': record.asset?.kodeAset || '-',
          'Nama Aset': record.asset?.namaAset || '-',
          'Jenis Dokumen': record.jenisDokumen?.nama || '-',
          'Nomor Dokumen': record.nomorDokumen,
          'Tanggal': formatDate(record.tanggal)
        }))

      case 'rekap-nilai':
        return (data as any[]).map(item => ({
          'Jenis Aset': item.type,
          'Jumlah Aset': item.count,
          'Total Nilai': Number(item.total) || 0,
          'Persentase': `${(Number(item.percentage) || 0).toFixed(2)}%`
        }))

      default:
        return data
    }
  }

  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
      showAlert('warning', 'Tidak ada data untuk diexport')
      return
    }

    const flatData = flattenDataForExport(data)
    const headers = Object.keys(flatData[0])
    const csvContent = [
      headers.join(','),
      ...flatData.map(row => 
        headers.map(header => {
          const value = row[header]
          if (value === null || value === undefined) return ''
          return `"${String(value).replace(/"/g, '""')}"`
        }).join(',')
      )
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    showAlert('success', 'File CSV berhasil diunduh')
  }

  const exportToExcel = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
      showAlert('warning', 'Tidak ada data untuk diexport')
      return
    }

    const flatData = flattenDataForExport(data)
    const headers = Object.keys(flatData[0])
    let html = '<table border="1"><thead><tr>'
    headers.forEach(header => {
      html += `<th style="background-color: #f0f0f0; font-weight: bold; padding: 8px;">${header}</th>`
    })
    html += '</tr></thead><tbody>'
    
    flatData.forEach(row => {
      html += '<tr>'
      headers.forEach(header => {
        const value = row[header]
        if (value === null || value === undefined) {
          html += '<td style="padding: 5px;"></td>'
        } else {
          html += `<td style="padding: 5px;">${value}</td>`
        }
      })
      html += '</tr>'
    })
    html += '</tbody></table>'

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.xls`
    link.click()
    showAlert('success', 'File Excel berhasil diunduh')
  }

  const exportToPDF = async (filename: string) => {
    if (!reportData || reportData.length === 0) {
      showAlert('warning', 'Tidak ada data untuk diexport')
      return
    }

    try {
      const flatData = flattenDataForExport(reportData)
      const headers = Object.keys(flatData[0])
      
      let html = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h2 { color: #333; margin-bottom: 10px; }
              .meta { color: #666; margin-bottom: 20px; font-size: 12px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th { background-color: #4a5568; color: white; padding: 12px 8px; text-align: left; font-size: 11px; }
              td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; font-size: 10px; }
              tr:nth-child(even) { background-color: #f7fafc; }
              .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #666; }
            </style>
          </head>
          <body>
            <h2>${selectedReport?.title || 'Laporan'}</h2>
            <div class="meta">
              <div>Tanggal Export: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
              <div>Total Data: ${flatData.length} items</div>
            </div>
            <table>
              <thead>
                <tr>
                  ${headers.map(h => `<th>${h}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${flatData.map(row => `
                  <tr>
                    ${headers.map(h => `<td>${row[h] || '-'}</td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="footer">
              <p>Dokumen ini digenerate secara otomatis oleh Sistem Manajemen Aset TIK</p>
            </div>
          </body>
        </html>
      `

      const html2pdf = (await import('html2pdf.js')).default
      
      const opt = {
        margin: 10,
        filename: `${filename}_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
      }

      const element = document.createElement('div')
      element.innerHTML = html
      document.body.appendChild(element)
      
      await html2pdf().set(opt).from(element).save()
      
      document.body.removeChild(element)
      showAlert('success', 'File PDF berhasil diunduh')
    } catch (error) {
      console.error('Error exporting PDF:', error)
      showAlert('error', 'Gagal mengexport PDF. Pastikan library html2pdf tersedia')
    }
  }

  const handleExport = (format: string) => {
    if (!selectedReport) return

    const filename = selectedReport.title.toLowerCase().replace(/\s+/g, '_')

    switch (format) {
      case 'csv':
        exportToCSV(reportData, filename)
        break
      case 'excel':
        exportToExcel(reportData, filename)
        break
      case 'pdf':
        exportToPDF(filename)
        break
      default:
        showAlert('error', 'Format export tidak valid')
    }
  }

  const handleApplyFilters = () => {
    setAppliedFilters({ ...filters })
    setFilterModalOpen(false)
    showAlert('success', 'Filter berhasil diterapkan')
    if (selectedReport) {
      handleOpenReport(selectedReport)
    }
  }

  const handleResetFilters = () => {
    const defaultFilters = {
      period: new Date().getFullYear().toString(),
      assetTypeId: '',
      status: '',
      locationId: '',
      unitKerjaId: ''
    }
    setFilters(defaultFilters)
    setAppliedFilters(defaultFilters)
    showAlert('success', 'Filter berhasil direset')
  }

  const formatCurrency = (value: number) => {
    const numValue = Number(value) || 0
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numValue)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (appliedFilters.assetTypeId) count++
    if (appliedFilters.status) count++
    if (appliedFilters.locationId) count++
    if (appliedFilters.unitKerjaId) count++
    return count
  }

  const renderReportContent = () => {
    if (loading) {
      return (
        <div className="p-5 text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mb-0">Memuat data laporan...</p>
        </div>
      )
    }

    if (!selectedReport) return null

    switch (selectedReport.id) {
      case 'daftar-aset':
        return (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
                  <th className="fs-12 text-uppercase text-muted">Nama Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Jenis</th>
                  <th className="fs-12 text-uppercase text-muted">Status</th>
                  <th className="fs-12 text-uppercase text-muted">Kondisi</th>
                  <th className="fs-12 text-uppercase text-muted text-end pe-3">Nilai</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as Asset[]).map((asset) => (
                  <tr key={asset.id}>
                    <td className="ps-3">
                      <code className="text-primary">{asset.kodeAset}</code>
                    </td>
                    <td className="fw-semibold">{asset.namaAset}</td>
                    <td>
                      <Badge bg="secondary" pill>
                        {asset.assetType?.nama || '-'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="success" pill>
                        {asset.status}
                      </Badge>
                    </td>
                    <td className="text-muted">{asset.kondisi}</td>
                    <td className="text-end pe-3 fw-semibold">
                      {formatCurrency(Number(asset.nilaiPerolehan) || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'aset-per-unit':
        return (
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            <Row className="g-3">
              {(reportData as UnitData[]).map((unitData, index) => (
                <Col key={index} xs={12}>
                  <Card className="border shadow-sm">
                    <CardBody>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="flex-grow-1">
                          <h5 className="mb-2 fw-bold d-flex align-items-center gap-2">
                            <IconifyIcon icon="tabler:building" className="text-primary" />
                            {unitData.unitName}
                          </h5>
                          <div className="d-flex gap-3">
                            <span className="text-muted small">
                              <IconifyIcon icon="tabler:package" className="me-1" />
                              {unitData.totalAssets} aset
                            </span>
                            <span className="text-muted small">
                              <IconifyIcon icon="tabler:coin" className="me-1" />
                              {formatCurrency(Number(unitData.totalValue) || 0)}
                            </span>
                          </div>
                        </div>
                        <Badge bg="primary" pill className="fs-5 px-3">
                          {unitData.totalAssets}
                        </Badge>
                      </div>
                      <div className="vstack gap-2">
                        {unitData.assets.slice(0, 5).map((asset: Asset, idx: number) => (
                          <div key={idx} className="d-flex justify-content-between align-items-center p-2 bg-light rounded">
                            <div>
                              <span className="fw-semibold d-block">{asset.namaAset}</span>
                              <span className="text-muted small">{asset.kodeAset}</span>
                            </div>
                            <span className="text-muted small">
                              {formatCurrency(Number(asset.nilaiPerolehan) || 0)}
                            </span>
                          </div>
                        ))}
                        {unitData.assets.length > 5 && (
                          <p className="text-muted text-center small mb-0 mt-2">
                            <IconifyIcon icon="tabler:dots" className="me-1" />
                            +{unitData.assets.length - 5} aset lainnya
                          </p>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )

      case 'tanpa-penanggung-jawab':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-success text-success rounded-circle">
                <IconifyIcon icon="tabler:circle-check" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Semua Aset Sudah Memiliki Penanggung Jawab</h5>
            <p className="text-muted mb-0">Tidak ada aset yang perlu ditindaklanjuti</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Kode</th>
                  <th className="fs-12 text-uppercase text-muted">Nama Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Jenis</th>
                  <th className="fs-12 text-uppercase text-muted">Status</th>
                  <th className="fs-12 text-uppercase text-muted pe-3">Aksi Diperlukan</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as Asset[]).map((asset) => (
                  <tr key={asset.id}>
                    <td className="ps-3">
                      <code className="text-primary">{asset.kodeAset}</code>
                    </td>
                    <td className="fw-semibold">{asset.namaAset}</td>
                    <td>
                      <Badge bg="secondary" pill>
                        {asset.assetType?.nama || '-'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="warning" pill>
                        {asset.status}
                      </Badge>
                    </td>
                    <td className="pe-3">
                      <Badge bg="danger" pill>
                        <IconifyIcon icon="tabler:alert-circle" className="me-1" />
                        Assign PIC
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'riwayat-maintenance':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-info text-info rounded-circle">
                <IconifyIcon icon="tabler:tool" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Belum Ada Riwayat Maintenance</h5>
            <p className="text-muted mb-0">Data maintenance akan muncul di sini</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Jenis</th>
                  <th className="fs-12 text-uppercase text-muted">Status</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal</th>
                  <th className="fs-12 text-uppercase text-muted">Penyedia</th>
                  <th className="fs-12 text-uppercase text-muted text-end pe-3">Biaya</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as MaintenanceRecord[]).map((record, index) => (
                  <tr key={index}>
                    <td className="ps-3 fw-semibold">{record.asset?.namaAset || '-'}</td>
                    <td>
                      <Badge bg="info" pill>
                        {record.jenisMaintenance?.nama || '-'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="primary" pill>
                        {record.status}
                      </Badge>
                    </td>
                    <td className="text-muted">{formatDate(record.tanggalDijadwalkan)}</td>
                    <td className="text-muted">{record.penyedia || '-'}</td>
                    <td className="text-end pe-3 fw-semibold">
                      {record.biaya ? formatCurrency(Number(record.biaya)) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'riwayat-mutasi':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-danger text-danger rounded-circle">
                <IconifyIcon icon="tabler:arrows-exchange" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Belum Ada Riwayat Mutasi</h5>
            <p className="text-muted mb-0">Data mutasi akan muncul di sini</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Dari Unit</th>
                  <th className="fs-12 text-uppercase text-muted">Ke Unit</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal</th>
                  <th className="fs-12 text-uppercase text-muted pe-3">No. Dokumen</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as MutationRecord[]).map((record, index) => (
                  <tr key={index}>
                    <td className="ps-3 fw-semibold">{record.asset?.namaAset || '-'}</td>
                    <td>
                      <Badge bg="danger" pill>
                        <IconifyIcon icon="tabler:building-warehouse" className="me-1" />
                        {record.dariUnit?.nama || '-'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="success" pill>
                        <IconifyIcon icon="tabler:building" className="me-1" />
                        {record.keUnit?.nama || '-'}
                      </Badge>
                    </td>
                    <td className="text-muted">{formatDate(record.tanggal)}</td>
                    <td className="text-muted pe-3">{record.nomorDokumen || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'siklus-hidup':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-purple text-purple rounded-circle">
                <IconifyIcon icon="tabler:refresh" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Belum Ada Data Siklus Hidup</h5>
            <p className="text-muted mb-0">Data lifecycle akan muncul di sini</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Tahap</th>
                  <th className="fs-12 text-uppercase text-muted">Tanggal</th>
                  <th className="fs-12 text-uppercase text-muted pe-3">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as LifecycleRecord[]).map((record, index) => (
                  <tr key={index}>
                    <td className="ps-3 fw-semibold">{record.asset?.namaAset || '-'}</td>
                    <td>
                      <Badge bg="primary" pill>
                        {record.tahap}
                      </Badge>
                    </td>
                    <td className="text-muted">{formatDate(record.tanggal)}</td>
                    <td className="text-muted pe-3">{record.catatan || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'dokumen-aset':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-indigo text-indigo rounded-circle">
                <IconifyIcon icon="tabler:file-check" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Belum Ada Dokumen Aset</h5>
            <p className="text-muted mb-0">Data dokumen akan muncul di sini</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ maxHeight: '500px' }}>
            <table className="table table-hover table-nowrap align-middle mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th className="fs-12 text-uppercase text-muted ps-3">Aset</th>
                  <th className="fs-12 text-uppercase text-muted">Jenis Dokumen</th>
                  <th className="fs-12 text-uppercase text-muted">Nomor</th>
                  <th className="fs-12 text-uppercase text-muted pe-3">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {(reportData as DocumentRecord[]).map((record, index) => (
                  <tr key={index}>
                    <td className="ps-3 fw-semibold">{record.asset?.namaAset || '-'}</td>
                    <td>
                      <Badge bg="success" pill>
                        {record.jenisDokumen?.nama || '-'}
                      </Badge>
                    </td>
                    <td>
                      <code className="text-primary">{record.nomorDokumen}</code>
                    </td>
                    <td className="text-muted pe-3">{formatDate(record.tanggal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'rekap-nilai':
        return reportData.length === 0 ? (
          <div className="p-5 text-center">
            <div className="avatar avatar-xl mx-auto mb-3">
              <span className="avatar-title bg-soft-teal text-teal rounded-circle">
                <IconifyIcon icon="tabler:report-money" className="fs-1" />
              </span>
            </div>
            <h5 className="mb-2">Belum Ada Data Rekap Nilai</h5>
            <p className="text-muted mb-0">Data rekapitulasi akan muncul di sini</p>
          </div>
        ) : (
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            <Row className="g-3">
              {(reportData as any[]).map((item, index) => (
                <Col key={index} xs={12}>
                  <Card className="border shadow-sm">
                    <CardBody>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="mb-0 fw-bold">{item.type}</h5>
                        <Badge bg="primary" pill className="px-3">
                          {item.count} aset
                        </Badge>
                      </div>
                      <div className="d-flex justify-content-between align-items-baseline mb-3">
                        <h3 className="mb-0 fw-bold text-primary">
                          {formatCurrency(Number(item.total) || 0)}
                        </h3>
                        <span className="text-muted">
                          {(Number(item.percentage) || 0).toFixed(1)}% dari total
                        </span>
                      </div>
                      <div className="progress" style={{ height: '10px' }}>
                        <div 
                          className="progress-bar bg-primary" 
                          role="progressbar" 
                          style={{ width: `${Number(item.percentage) || 0}%` }}
                          aria-valuenow={Number(item.percentage) || 0} 
                          aria-valuemin={0} 
                          aria-valuemax={100}
                        />
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <>
      <Card className="shadow-sm">
        <CardHeader className="border-bottom">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h5 className="mb-1 fw-bold">Laporan Tersedia</h5>
              <p className="text-muted mb-0 small">
                Pilih jenis laporan yang ingin Anda lihat dan analisis
              </p>
            </div>
            <div className="d-flex gap-2 align-items-center">
              {getActiveFiltersCount() > 0 && (
                <Badge bg="primary" pill className="px-3 py-2">
                  <IconifyIcon icon="tabler:filter" className="me-1" />
                  {getActiveFiltersCount()} filter aktif
                </Badge>
              )}
              <Button 
                variant="primary"
                size="sm"
                onClick={() => setFilterModalOpen(true)}
              >
                <IconifyIcon icon="tabler:filter" className="me-1" />
                Filter Laporan
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-3">
          <Row className="g-3">
            {reports.map((report) => (
              <Col key={report.id} xs={12} md={6} lg={4} xl={3}>
                <PermissionGuard permissions={['report.read']}>
                  <Card 
                    className="border h-100 cursor-pointer hover-shadow-lg transition-all"
                    onClick={() => handleOpenReport(report)}
                  >
                    <CardBody>
                      <div className="d-flex align-items-start gap-3 mb-3">
                        <div className="avatar-md flex-shrink-0">
                          <span className={`avatar-title bg-soft-${report.color} text-${report.color} rounded-circle`}>
                            <IconifyIcon icon={report.icon} className="fs-3" />
                          </span>
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-1 fw-bold">{report.title}</h6>
                          <p className="text-muted mb-0 small">{report.description}</p>
                        </div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Badge bg="secondary" pill className="px-2">
                          {report.category}
                        </Badge>
                        <IconifyIcon icon="tabler:chevron-right" className="text-muted" />
                      </div>
                    </CardBody>
                  </Card>
                </PermissionGuard>
              </Col>
            ))}
          </Row>
        </CardBody>
      </Card>

      <Modal show={modalOpen} onHide={() => setModalOpen(false)} size="xl">
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>
            <div className="d-flex align-items-center gap-2">
              {selectedReport && (
                <span className="avatar-sm">
                  <span className={`avatar-title bg-soft-${selectedReport.color} text-${selectedReport.color} rounded-circle`}>
                    <IconifyIcon icon={selectedReport.icon} />
                  </span>
                </span>
              )}
              <div>
                <div className="fw-bold">{selectedReport?.title}</div>
                <small className="text-muted fw-normal">{selectedReport?.description}</small>
              </div>
            </div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          {getActiveFiltersCount() > 0 && (
            <div className="px-3 pt-3 pb-2 bg-light border-bottom">
              <div className="d-flex gap-2 flex-wrap align-items-center">
                <span className="text-muted small">
                  <IconifyIcon icon="tabler:filter" className="me-1" />
                  Filter aktif:
                </span>
                {appliedFilters.status && (
                  <Badge bg="primary" className="px-2 py-1">
                    Status: {appliedFilters.status}
                  </Badge>
                )}
                {appliedFilters.period && (
                  <Badge bg="primary" className="px-2 py-1">
                    Periode: {appliedFilters.period}
                  </Badge>
                )}
              </div>
            </div>
          )}

          <div className="p-3 bg-light border-bottom">
            <div className="d-flex flex-wrap gap-2">
              <Button variant="success" size="sm" onClick={() => handleExport('pdf')}>
                <IconifyIcon icon="tabler:file-type-pdf" className="me-1" />
                Export PDF
              </Button>
              <Button variant="primary" size="sm" onClick={() => handleExport('excel')}>
                <IconifyIcon icon="tabler:file-spreadsheet" className="me-1" />
                Export Excel
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleExport('csv')}>
                <IconifyIcon icon="tabler:file-text" className="me-1" />
                Export CSV
              </Button>
            </div>
          </div>
          
          {renderReportContent()}
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <div className="d-flex justify-content-between align-items-center w-100">
            <span className="text-muted small">
              <IconifyIcon icon="tabler:database" className="me-1" />
              {reportData.length} {reportData.length === 1 ? 'item' : 'items'} ditemukan
            </span>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              <IconifyIcon icon="tabler:x" className="me-1" />
              Tutup
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal show={filterModalOpen} onHide={() => setFilterModalOpen(false)} centered>
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="d-flex align-items-center gap-2">
            <IconifyIcon icon="tabler:filter" className="text-primary" />
            Filter Laporan
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <Alert variant="info" className="d-flex align-items-start gap-2 mb-4 border-0">
            <IconifyIcon icon="tabler:info-circle" className="fs-5 mt-1" />
            <div>
              <div className="fw-semibold mb-1">Informasi Filter</div>
              <small className="text-muted">
                Filter akan diterapkan pada semua jenis laporan yang Anda buka
              </small>
            </div>
          </Alert>

          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <IconifyIcon icon="tabler:calendar" className="me-1" />
              Periode Tahun
            </Form.Label>
            <Form.Control
              type="number"
              value={filters.period}
              onChange={(e) => setFilters({ ...filters, period: e.target.value })}
              placeholder="Masukkan tahun"
              min="2000"
              max={new Date().getFullYear()}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <IconifyIcon icon="tabler:checkbox" className="me-1" />
              Status Aset
            </Form.Label>
            <Form.Select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="maintenance">Maintenance</option>
              <option value="rusak">Rusak</option>
              <option value="dihapus">Dihapus</option>
            </Form.Select>
          </Form.Group>

          <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
            <Button variant="light" onClick={handleResetFilters}>
              <IconifyIcon icon="tabler:refresh" className="me-1" />
              Reset
            </Button>
            <Button variant="danger" onClick={() => setFilterModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleApplyFilters}>
              <IconifyIcon icon="tabler:check" className="me-1" />
              Terapkan Filter
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default ReportsGrid