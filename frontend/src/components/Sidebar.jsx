import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  BarChart3,
  BrainCircuit,
  Users,
  Activity,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Customer Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Churn Prediction', to: '/predict', icon: BrainCircuit, highlight: true },
  { label: 'Customer Database', to: '/customers', icon: Users },
  { label: 'Model Performance', to: '/model-performance', icon: Activity },
  { label: 'Reports', to: '/reports', icon: FileText },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen, modelReady }) {
  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#080D1B]/95 backdrop-blur-2xl border-r border-slate-800/70">
      {/* Top logo & collapse toggle */}
      <div>
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 shadow-lg shadow-violet-500/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight text-white">
                  Churn<span className="gradient-text">IQ</span>
                </span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                  Retention AI
                </span>
              </div>
            )}
          </div>
          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="mt-4 space-y-1.5 px-3">
          {(!collapsed || isMobile) && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Platform
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => isMobile && setMobileOpen(false)}
                title={collapsed && !isMobile ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/15 text-white border border-violet-500/30 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 border border-transparent'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-violet-400 to-blue-400" />
                    )}
                    <Icon
                      className={cn(
                        'h-4.5 w-4.5 shrink-0 transition-colors',
                        isActive ? 'text-violet-400' : 'text-slate-400 group-hover:text-slate-200'
                      )}
                    />
                    {(!collapsed || isMobile) && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}
                    {(!collapsed || isMobile) && item.highlight && (
                      <span className="rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300 border border-violet-500/30">
                        ML
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom Profile & Engine Status */}
      <div className="border-t border-slate-800/70 p-3 space-y-3">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">ML Engine</span>
              <span className="flex items-center gap-1.5 text-[11px] font-medium">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    modelReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  )}
                />
                <span className={modelReady ? 'text-emerald-300' : 'text-amber-300'}>
                  {modelReady ? 'RF Active' : 'Awaiting Data'}
                </span>
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 truncate">Random Forest Classifier</p>
          </div>
        )}

        <div
          className={cn(
            'flex items-center gap-3 rounded-xl p-2 hover:bg-slate-800/50 transition-colors',
            collapsed && !isMobile && 'justify-center'
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 text-xs font-bold text-white ring-2 ring-violet-500/30">
            MN
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">Mohammed Nabeel</p>
              <p className="truncate text-xs text-slate-400">Retention Lead • Admin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden lg:block transition-all duration-300',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 w-72 z-10"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export function MobileHeader({ onOpenMenu }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-800/70 bg-[#0B1020]/90 px-4 backdrop-blur-xl lg:hidden">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-white">
          Churn<span className="gradient-text">IQ</span>
        </span>
      </div>
      <button
        onClick={onOpenMenu}
        className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:text-white"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
    </header>
  )
}

