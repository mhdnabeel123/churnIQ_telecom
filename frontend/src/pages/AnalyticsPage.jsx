import { useState, useEffect, useMemo } from 'react'
import { Filter, Users, TrendingUp, DollarSign, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { DatasetEmptyState } from '@/components/DatasetEmptyState'
import {
  ChurnDistributionDonut,
  GenderChurnChart,
  ContractChurnChart,
  InternetServiceChart,
  PaymentMethodChart,
  TenureDistributionChart,
  MonthlyChargesChart,
} from '@/charts/ChurnCharts'
import { api } from '@/services/api'
import { SAMPLE_CUSTOMERS } from '@/services/sampleData'
import { formatNumber, formatPercent, formatCurrency } from '@/lib/utils'

function computeFilteredAnalytics(customers) {
  const total = customers.length
  const churned = customers.filter((c) => c.Churn === 'Yes').length
  const active = total - churned
  const churnRate = total ? (churned / total) * 100 : 0
  const avgTenure = total
    ? customers.reduce((s, c) => s + Number(c.tenure || 0), 0) / total
    : 0
  const avgMonthly = total
    ? customers.reduce((s, c) => s + Number(c.MonthlyCharges || 0), 0) / total
    : 0

  const groupBy = (key, labels) => {
    const map = {}
    labels.forEach((l) => {
      map[l] = { active: 0, churned: 0 }
    })
    customers.forEach((c) => {
      const val = c[key] || 'Other'
      if (!map[val]) map[val] = { active: 0, churned: 0 }
      if (c.Churn === 'Yes') map[val].churned += 1
      else map[val].active += 1
    })
    return Object.entries(map).map(([k, v]) => ({ label: k, ...v }))
  }

  const genderData = groupBy('gender', ['Male', 'Female']).map((g) => ({
    gender: g.label,
    active: g.active,
    churned: g.churned,
  }))

  const contractData = groupBy('Contract', ['Month-to-month', 'One year', 'Two year']).map(
    (c) => ({ contract: c.label, active: c.active, churned: c.churned })
  )

  const internetData = groupBy('InternetService', ['Fiber optic', 'DSL', 'No']).map((i) => ({
    service: i.label,
    active: i.active,
    churned: i.churned,
  }))

  const paymentData = groupBy('PaymentMethod', [
    'Electronic check',
    'Mailed check',
    'Bank transfer (automatic)',
    'Credit card (automatic)',
  ]).map((p) => ({
    method: p.label.replace(' (automatic)', ' (auto)'),
    active: p.active,
    churned: p.churned,
  }))

  const tenureBuckets = [
    { range: '0-12m', min: 0, max: 12 },
    { range: '13-24m', min: 13, max: 24 },
    { range: '25-48m', min: 25, max: 48 },
    { range: '49-72m', min: 49, max: 100 },
  ].map((b) => {
    const slice = customers.filter((c) => Number(c.tenure) >= b.min && Number(c.tenure) <= b.max)
    const ch = slice.filter((c) => c.Churn === 'Yes').length
    return { range: b.range, active: slice.length - ch, churned: ch }
  })

  const chargeBuckets = [
    { bracket: '$0-35', min: 0, max: 35 },
    { bracket: '$35-65', min: 35.01, max: 65 },
    { bracket: '$65-90', min: 65.01, max: 90 },
    { bracket: '$90+', min: 90.01, max: 9999 },
  ].map((b) => {
    const slice = customers.filter(
      (c) => Number(c.MonthlyCharges) >= b.min && Number(c.MonthlyCharges) <= b.max
    )
    const ch = slice.filter((c) => c.Churn === 'Yes').length
    return { bracket: b.bracket, active: slice.length - ch, churned: ch }
  })

  return {
    total,
    churned,
    active,
    churnRate,
    avgTenure,
    avgMonthly,
    donut: [
      { name: 'Active (Retained)', value: active, color: '#3B82F6' },
      { name: 'Churned', value: churned, color: '#F43F5E' },
    ],
    genderData,
    contractData,
    internetData,
    paymentData,
    tenureBuckets,
    chargeBuckets,
  }
}

export function AnalyticsPage({
  data,
  loading,
  error,
  datasetMissing,
  setUseSamplePreview,
  refresh,
}) {
  const [contractFilter, setContractFilter] = useState('all')
  const [internetFilter, setInternetFilter] = useState('all')
  const [genderFilter, setGenderFilter] = useState('all')
  const [records, setRecords] = useState([])
  const [loadingRecords, setLoadingRecords] = useState(false)

  const hasFilters =
    contractFilter !== 'all' || internetFilter !== 'all' || genderFilter !== 'all'

  useEffect(() => {
    if (!data) return
    if (data.is_sample) {
      setRecords(SAMPLE_CUSTOMERS)
      return
    }
    let active = true
    setLoadingRecords(true)
    api
      .getCustomers({ page: 1, page_size: 10000 })
      .then((res) => {
        if (active) setRecords(res.customers || [])
      })
      .catch(() => {
        if (active) setRecords([])
      })
      .finally(() => {
        if (active) setLoadingRecords(false)
      })
    return () => {
      active = false
    }
  }, [data])

  const filteredRecords = useMemo(() => {
    return records.filter((c) => {
      if (contractFilter !== 'all' && c.Contract !== contractFilter) return false
      if (internetFilter !== 'all' && c.InternetService !== internetFilter) return false
      if (genderFilter !== 'all' && c.gender !== genderFilter) return false
      return true
    })
  }, [records, contractFilter, internetFilter, genderFilter])

  const analytics = useMemo(() => {
    if (records.length > 0) {
      return computeFilteredAnalytics(filteredRecords)
    }
    if (!data) return null
    return {
      total: data.kpis?.total_customers || 0,
      churned: data.kpis?.churned_customers || 0,
      active: data.kpis?.active_customers || 0,
      churnRate: data.kpis?.churn_rate || 0,
      avgTenure: data.kpis?.avg_tenure || 0,
      avgMonthly: data.kpis?.avg_monthly_charges || 0,
      donut: data.churn_distribution || [],
      genderData: data.gender_distribution || [],
      contractData: data.contract_churn || [],
      internetData: data.internet_churn || [],
      paymentData: data.payment_method_churn || [],
      tenureBuckets: data.tenure_distribution || [],
      chargeBuckets: data.monthly_charges_churn || [],
    }
  }, [records, filteredRecords, data])

  if (loading && !data) return <DashboardSkeleton />

  if (datasetMissing && !data) {
    return (
      <DatasetEmptyState
        error={error}
        onUploaded={refresh}
        onEnableSamplePreview={() => setUseSamplePreview(true)}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header & Interactive Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Customer Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Segment customers dynamically by contract, internet service, demographics, and billing patterns.
          </p>
        </div>

        <Card className="p-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 px-1">
              <Filter className="h-3.5 w-3.5 text-violet-400" />
              Filters
            </div>
            <Select
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value)}
              className="h-9 w-40 text-xs"
            >
              <option value="all">All Contracts</option>
              <option value="Month-to-month">Month-to-month</option>
              <option value="One year">One year</option>
              <option value="Two year">Two year</option>
            </Select>
            <Select
              value={internetFilter}
              onChange={(e) => setInternetFilter(e.target.value)}
              className="h-9 w-40 text-xs"
            >
              <option value="all">All Internet</option>
              <option value="Fiber optic">Fiber optic</option>
              <option value="DSL">DSL</option>
              <option value="No">No Internet</option>
            </Select>
            <Select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="h-9 w-36 text-xs"
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setContractFilter('all')
                  setInternetFilter('all')
                  setGenderFilter('all')
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Segment Summary Strip */}
      {analytics && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Filtered Cohort</span>
              <Users className="h-4 w-4 text-violet-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {loadingRecords ? '...' : formatNumber(analytics.total)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.active} retained • {analytics.churned} churned
            </p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Segment Churn Rate</span>
              <TrendingUp className="h-4 w-4 text-rose-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {formatPercent(analytics.churnRate)}
            </p>
            <Badge variant={analytics.churnRate > 30 ? 'danger' : 'success'} className="mt-1">
              {analytics.churnRate > 30 ? 'Elevated Risk Segment' : 'Healthy Segment'}
            </Badge>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Avg. Tenure</span>
              <Clock className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {analytics.avgTenure.toFixed(1)} mo
            </p>
            <p className="mt-1 text-xs text-slate-500">Customer lifecycle duration</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Avg. Monthly Charge</span>
              <DollarSign className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {formatCurrency(analytics.avgMonthly)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Mean ARPU in cohort</p>
          </Card>
        </div>
      )}

      {/* Analytics Charts Grid */}
      {analytics && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card hover>
            <CardHeader>
              <CardTitle>Churn vs. Non-Churn Comparison</CardTitle>
              <CardDescription>Overall retention balance for the active filter</CardDescription>
            </CardHeader>
            <CardContent>
              <ChurnDistributionDonut data={analytics.donut} />
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Gender Distribution & Churn</CardTitle>
              <CardDescription>Comparison of churn across gender cohorts</CardDescription>
            </CardHeader>
            <CardContent>
              <GenderChurnChart data={analytics.genderData} />
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Contract Type Analysis</CardTitle>
              <CardDescription>Long-term contracts drastically lower churn risk</CardDescription>
            </CardHeader>
            <CardContent>
              <ContractChurnChart data={analytics.contractData} />
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Internet Service Analysis</CardTitle>
              <CardDescription>Service technology impact on customer attrition</CardDescription>
            </CardHeader>
            <CardContent>
              <InternetServiceChart data={analytics.internetData} />
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Tenure Cohort Analysis</CardTitle>
              <CardDescription>First 12 months represent the highest churn window</CardDescription>
            </CardHeader>
            <CardContent>
              <TenureDistributionChart data={analytics.tenureBuckets} />
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Monthly Charges Analysis</CardTitle>
              <CardDescription>Higher monthly spend correlates with increased sensitivity</CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyChargesChart data={analytics.chargeBuckets} />
            </CardContent>
          </Card>

          <Card hover className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Payment Method Analysis</CardTitle>
              <CardDescription>Churn breakdown by billing & payment channel</CardDescription>
            </CardHeader>
            <CardContent>
              <PaymentMethodChart data={analytics.paymentData} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

