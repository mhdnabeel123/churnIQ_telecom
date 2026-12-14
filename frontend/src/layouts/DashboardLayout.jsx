import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Sparkles } from 'lucide-react'
import { Sidebar, MobileHeader } from '@/components/Sidebar'
import { cn } from '@/lib/utils'
import { api } from '@/services/api'

export function DashboardLayout({ children, isSampleMode, onExitSampleMode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modelReady, setModelReady] = useState(false)

  useEffect(() => {
    let active = true
    api.getHealth()
      .then((res) => {
        if (active) setModelReady(Boolean(res?.model_loaded && res?.dataset_loaded))
      })
      .catch(() => {
        if (active) setModelReady(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        modelReady={modelReady}
      />

      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        )}
      >
        <MobileHeader onOpenMenu={() => setMobileOpen(true)} />

        {isSampleMode && (
          <div className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                <strong>SAMPLE PREVIEW MODE:</strong> Displaying clearly-labelled sample preview records.
                Upload the real IBM Telco Customer Churn CSV to train the Random Forest model and view live metrics.
              </span>
            </div>
            {onExitSampleMode && (
              <button
                onClick={onExitSampleMode}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-amber-500/30"
              >
                <Sparkles className="h-3 w-3" />
                Upload Real Dataset
              </button>
            )}
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}

