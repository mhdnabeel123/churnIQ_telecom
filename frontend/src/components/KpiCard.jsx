import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

export function KpiCard({
  title,
  value,
  description,
  trend,
  trendDirection = 'neutral', // 'up' | 'down' | 'neutral'
  trendGood = true,
  icon: Icon,
  accentColor = 'violet',
  delay = 0,
}) {
  const accentMap = {
    violet: 'from-violet-500/20 to-indigo-500/5 text-violet-400 border-violet-500/25',
    blue: 'from-blue-500/20 to-cyan-500/5 text-blue-400 border-blue-500/25',
    emerald: 'from-emerald-500/20 to-teal-500/5 text-emerald-400 border-emerald-500/25',
    rose: 'from-rose-500/20 to-orange-500/5 text-rose-400 border-rose-500/25',
    amber: 'from-amber-500/20 to-yellow-500/5 text-amber-400 border-amber-500/25',
  }

  const trendBadgeColor =
    trendDirection === 'neutral'
      ? 'border-slate-700 bg-slate-800/70 text-slate-300'
      : trendGood
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
        : 'border-rose-500/30 bg-rose-500/10 text-rose-300'

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-card-hover relative overflow-hidden p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br',
              accentMap[accentColor] || accentMap.violet
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-400 truncate">{description}</p>
        {trend && (
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-medium',
              trendBadgeColor
            )}
          >
            {trendDirection === 'up' && <ArrowUpRight className="h-3 w-3" />}
            {trendDirection === 'down' && <ArrowDownRight className="h-3 w-3" />}
            {trendDirection === 'neutral' && <Minus className="h-3 w-3" />}
            {trend}
          </span>
        )}
      </div>
    </motion.div>
  )
}

