import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts'

const COLORS = {
  active: '#3B82F6',
  churned: '#F43F5E',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  emerald: '#10B981',
  amber: '#F59E0B',
}

export function GlassChartTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#0B1020]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-xl">
      {label && <p className="mb-1.5 font-semibold text-slate-200">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.color || COLORS.purple }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-white">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ChurnDistributionDonut({ data = [] }) {
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0)
  return (
    <div className="relative h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={4}
            stroke="none"
          >
            {data.map((entry, idx) => (
              <Cell
                key={idx}
                fill={entry.color || (idx === 0 ? COLORS.active : COLORS.churned)}
              />
            ))}
          </Pie>
          <Tooltip content={<GlassChartTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            formatter={(val) => <span className="text-xs text-slate-300">{val}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6">
        <span className="text-2xl font-bold text-white">{total.toLocaleString()}</span>
        <span className="text-[11px] uppercase tracking-wider text-slate-400">Customers</span>
      </div>
    </div>
  )
}

export function TenureDistributionChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="range" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<GlassChartTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Bar dataKey="active" name="Retained" fill={COLORS.active} radius={[6, 6, 0, 0]} />
          <Bar dataKey="churned" name="Churned" fill={COLORS.churned} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ContractChurnChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="contract" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<GlassChartTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Bar dataKey="active" name="Retained" stackId="a" fill={COLORS.purple} radius={[0, 0, 0, 0]} />
          <Bar dataKey="churned" name="Churned" stackId="a" fill={COLORS.churned} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function InternetServiceChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="service" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<GlassChartTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Bar dataKey="active" name="Retained" fill={COLORS.cyan} radius={[6, 6, 0, 0]} />
          <Bar dataKey="churned" name="Churned" fill={COLORS.churned} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function MonthlyChargesChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="gradActive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.active} stopOpacity={0.45} />
              <stop offset="95%" stopColor={COLORS.active} stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="gradChurned" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.churned} stopOpacity={0.45} />
              <stop offset="95%" stopColor={COLORS.churned} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="bracket" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<GlassChartTooltip />} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Area
            type="monotone"
            dataKey="active"
            name="Retained"
            stroke={COLORS.active}
            strokeWidth={2}
            fill="url(#gradActive)"
          />
          <Area
            type="monotone"
            dataKey="churned"
            name="Churned"
            stroke={COLORS.churned}
            strokeWidth={2}
            fill="url(#gradChurned)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PaymentMethodChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" horizontal={false} />
          <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            dataKey="method"
            type="category"
            width={125}
            tick={{ fill: '#CBD5E1', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<GlassChartTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Bar dataKey="active" name="Retained" stackId="p" fill={COLORS.active} />
          <Bar dataKey="churned" name="Churned" stackId="p" fill={COLORS.churned} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function GenderChurnChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="gender" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<GlassChartTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }} />
          <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
          <Bar dataKey="active" name="Retained" fill={COLORS.emerald} radius={[6, 6, 0, 0]} />
          <Bar dataKey="churned" name="Churned" fill={COLORS.churned} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

