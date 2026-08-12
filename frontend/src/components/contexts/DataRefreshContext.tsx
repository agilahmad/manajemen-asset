'use client'

import React, { createContext, useContext, useState } from 'react'

interface DataRefreshContextType {
  refreshKey: number
  triggerRefresh: () => void
}

const DataRefreshContext = createContext<DataRefreshContextType>({
  refreshKey: 0,
  triggerRefresh: () => {}
})

export const DataRefreshProvider = ({ children }: { children: React.ReactNode }) => {
  const [refreshKey, setRefreshKey] = useState(0)

  const triggerRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <DataRefreshContext.Provider value={{ refreshKey, triggerRefresh }}>
      {children}
    </DataRefreshContext.Provider>
  )
}

export const useDataRefresh = () => useContext(DataRefreshContext)