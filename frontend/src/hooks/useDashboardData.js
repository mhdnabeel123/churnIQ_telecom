import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { SAMPLE_DASHBOARD_DATA } from '@/services/sampleData'

export function useDashboardData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [datasetMissing, setDatasetMissing] = useState(false)
  const [useSamplePreview, setUseSamplePreview] = useState(false)

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getDashboard()
      if (res?.dataset_loaded === false) {
        setDatasetMissing(true)
        setData(null)
      } else {
        setDatasetMissing(false)
        setUseSamplePreview(false)
        setData(res)
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to ChurnIQ API')
      setDatasetMissing(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const effectiveData = useSamplePreview && !data ? SAMPLE_DASHBOARD_DATA : data

  return {
    data: effectiveData,
    loading,
    error,
    datasetMissing,
    useSamplePreview,
    setUseSamplePreview,
    refresh: fetchDashboard,
  }
}

