export const formatCurrency = (value: number | string | null | undefined): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value
  if (!numValue || isNaN(numValue)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(numValue)
}

export const formatDate = (date: string | null | undefined): string => {
  if (!date) return '-'
  try {
    return new Date(date).toLocaleDateString('id-ID', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  } catch (e) {
    return '-'
  }
}

export const safeString = (value: any, fallback: string = '-'): string => {
  if (value === null || value === undefined) return fallback
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return String(value)
  return fallback
}

export const getLocationName = (location: any): string => {
  if (!location) return '-'
  if (typeof location === 'string') return location
  if (typeof location === 'object' && location.nama) return safeString(location.nama)
  return '-'
}

export const getAssetTypeName = (assetType: any): string => {
  if (!assetType) return '-'
  if (typeof assetType === 'string') return assetType
  if (typeof assetType === 'object' && assetType.nama) return safeString(assetType.nama)
  return '-'
}

export const getAssetTypeCategory = (assetType: any): string => {
  if (!assetType) return '-'
  if (typeof assetType === 'string') return '-'
  if (typeof assetType === 'object' && assetType.kategori) return safeString(assetType.kategori)
  return '-'
}

export const getStatusBadge = (status: string | null | undefined): string => {
  const badges: Record<string, string> = {
    ACTIVE: 'success',
    MAINTENANCE: 'warning',
    RETIRED: 'secondary',
    DISPOSED: 'danger'
  }
  return badges[status || ''] || 'secondary'
}