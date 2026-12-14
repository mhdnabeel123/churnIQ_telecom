import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { OverviewPage } from '@/pages/OverviewPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { PredictionPage } from '@/pages/PredictionPage'
import { CustomerDatabasePage } from '@/pages/CustomerDatabasePage'
import { ModelPerformancePage } from '@/pages/ModelPerformancePage'
import { ReportsPage } from '@/pages/ReportsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useDashboardData } from '@/hooks/useDashboardData'

export default function App() {
  const {
    data,
    loading,
    error,
    datasetMissing,
    useSamplePreview,
    setUseSamplePreview,
    refresh,
  } = useDashboardData()

  const isSampleMode = Boolean(data?.is_sample)

  return (
    <BrowserRouter>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: '#10172B',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            color: '#F8FAFC',
          },
        }}
      />
      <DashboardLayout
        isSampleMode={isSampleMode}
        onExitSampleMode={() => setUseSamplePreview(false)}
      >
        <Routes>
          <Route
            path="/"
            element={
              <OverviewPage
                data={data}
                loading={loading}
                error={error}
                datasetMissing={datasetMissing}
                setUseSamplePreview={setUseSamplePreview}
                refresh={refresh}
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <AnalyticsPage
                data={data}
                loading={loading}
                error={error}
                datasetMissing={datasetMissing}
                setUseSamplePreview={setUseSamplePreview}
                refresh={refresh}
              />
            }
          />
          <Route path="/predict" element={<PredictionPage />} />
          <Route
            path="/customers"
            element={
              <CustomerDatabasePage
                isSampleMode={isSampleMode}
                onDatasetUploaded={refresh}
              />
            }
          />
          <Route
            path="/model-performance"
            element={
              <ModelPerformancePage
                onUploaded={refresh}
                onEnableSamplePreview={() => setUseSamplePreview(true)}
              />
            }
          />
          <Route
            path="/reports"
            element={
              <ReportsPage
                data={data}
                loading={loading}
                error={error}
                datasetMissing={datasetMissing}
                setUseSamplePreview={setUseSamplePreview}
                refresh={refresh}
              />
            }
          />
          <Route path="/settings" element={<SettingsPage onDatasetUpdated={refresh} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DashboardLayout>
    </BrowserRouter>
  )
}

