import { useNavigate } from 'react-router-dom'
import {
  Users,
  UserMinus,
  UserCheck,
  TrendingDown,
  Cpu,
  ArrowRight,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { KpiCard } from '@/components/KpiCard'
import { DatasetEmptyState } from '@/components/DatasetEmptyState'
import {
  ChurnDistributionDonut,
  TenureDistributionChart,
  ContractChurnChart,
  InternetServiceChart,
  MonthlyChargesChart,
  PaymentMethodChart,
} from '@/charts/ChurnCharts'
import { formatNumber, formatCurrency, formatPercent } from '@/lib/utils'

export function OverviewPage({
  data,
  loading,
  error,
  datasetMissing,
  setUseSamplePreview,
  refresh,
}) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Customer Intelligence Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor customer retention, identify churn risks, and make data-driven decisions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={refresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => navigate('/predict')}>
            Run Prediction
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading && !data ? (
        <DashboardSkeleton />
      ) : datasetMissing && !data ? (
        <DatasetEmptyState
          error={error}
          onUploaded={refresh}
          onEnableSamplePreview={() => setUseSamplePreview(true)}
        />
      ) : data ? (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <KpiCard
              title="Total Customers"
              value={formatNumber(data.kpis?.total_customers)}
              description={data.is_sample ? 'Sample preview records' : 'Loaded telecom accounts'}
              trend="Active Base"
              trendDirection="neutral"
              icon={Users}
              accentColor="violet"
              delay={0.0}
            />
            <KpiCard
              title="Churned Customers"
              value={formatNumber(data.kpis?.churned_customers)}
              description="Accounts lost to churn"
              trend={formatPercent(data.kpis?.churn_rate)}
              trendDirection="up"
              trendGood={false}
              icon={UserMinus}
              accentColor="rose"
              delay={0.05}
            />
            <KpiCard
              title="Active Customers"
              value={formatNumber(data.kpis?.active_customers)}
              description="Retained subscribers"
              trend={formatPercent(100 - (data.kpis?.churn_rate || 0))}
              trendDirection="up"
              trendGood={true}
              icon={UserCheck}
              accentColor="blue"
              delay={0.1}
            />
            <KpiCard
              title="Churn Rate"
              value={formatPercent(data.kpis?.churn_rate)}
              description="Overall attrition ratio"
              trend={`Avg $${Number(data.kpis?.avg_monthly_charges || 0).toFixed(0)}/mo`}
              trendDirection="neutral"
              icon={TrendingDown}
              accentColor="amber"
              delay={0.15}
            />
            <KpiCard
              title="Model Accuracy"
              value={
                data.kpis?.model_accuracy !== null && data.kpis?.model_accuracy !== undefined
                  ? formatPercent(data.kpis.model_accuracy)
                  : 'N/A'
              }
              description={
                data.is_sample
                  ? 'Train on real CSV for accuracy'
                  : 'Random Forest (80/20 split)'
              }
              trend={data.is_sample ? 'Sample Mode' : 'Verified'}
              trendDirection={data.is_sample ? 'neutral' : 'up'}
              trendGood={true}
              icon={Cpu}
              accentColor="emerald"
              delay={0.2}
            />
          </div>

          {/* Primary Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card hover className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Customer Churn Distribution</CardTitle>
                <CardDescription>Retained vs. churned subscriber share</CardDescription>
              </CardHeader>
              <CardContent>
                <ChurnDistributionDonut data={data.churn_distribution} />
              </CardContent>
            </Card>

            <Card hover className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Monthly Tenure Distribution</CardTitle>
                <CardDescription>Churn concentration across customer lifecycle stages</CardDescription>
              </CardHeader>
              <CardContent>
                <TenureDistributionChart data={data.tenure_distribution} />
              </CardContent>
            </Card>
          </div>

          {/* Secondary Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card hover>
              <CardHeader>
                <CardTitle>Churn by Contract Type</CardTitle>
                <CardDescription>Month-to-month vs. annual commitment retention</CardDescription>
              </CardHeader>
              <CardContent>
                <ContractChurnChart data={data.contract_churn} />
              </CardContent>
            </Card>

            <Card hover>
              <CardHeader>
                <CardTitle>Churn by Internet Service</CardTitle>
                <CardDescription>Fiber optic vs. DSL churn behavior</CardDescription>
              </CardHeader>
              <CardContent>
                <InternetServiceChart data={data.internet_churn} />
              </CardContent>
            </Card>

            <Card hover>
              <CardHeader>
                <CardTitle>Monthly Charges vs. Churn</CardTitle>
                <CardDescription>Impact of monthly billing tier on attrition</CardDescription>
              </CardHeader>
              <CardContent>
                <MonthlyChargesChart data={data.monthly_charges_churn} />
              </CardContent>
            </Card>

            <Card hover>
              <CardHeader>
                <CardTitle>Payment Method Analysis</CardTitle>
                <CardDescription>Electronic check vs. automated billing churn patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <PaymentMethodChart data={data.payment_method_churn} />
              </CardContent>
            </Card>
          </div>

          {/* Recent High-Risk Customers Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <CardTitle>Recent High-Risk Customers</CardTitle>
                </div>
                <CardDescription className="mt-1">
                  Subscribers exhibiting strong churn indicators (short tenure, month-to-month, high monthly spend)
                </CardDescription>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/customers')}>
                View All Customers
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="pb-3 pr-4 font-medium">Customer ID</th>
                      <th className="pb-3 pr-4 font-medium">Contract</th>
                      <th className="pb-3 pr-4 font-medium">Internet</th>
                      <th className="pb-3 pr-4 font-medium">Tenure</th>
                      <th className="pb-3 pr-4 font-medium">Monthly</th>
                      <th className="pb-3 pr-4 font-medium">Risk Score</th>
                      <th className="pb-3 pr-4 font-medium">Status</th>
                      <th className="pb-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {(data.high_risk_customers || []).map((customer) => (
                      <tr
                        key={customer.customerID}
                        className="transition-colors hover:bg-slate-800/35"
                      >
                        <td className="py-3.5 pr-4 font-mono text-xs font-medium text-slate-200">
                          {customer.customerID}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-300">{customer.Contract}</td>
                        <td className="py-3.5 pr-4 text-slate-300">{customer.InternetService}</td>
                        <td className="py-3.5 pr-4 text-slate-300">{customer.tenure} mo</td>
                        <td className="py-3.5 pr-4 font-mono text-slate-200">
                          {formatCurrency(customer.MonthlyCharges)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={customer.risk_score >= 70 ? 'danger' : 'warning'}>
                            {customer.risk_score}% Risk
                          </Badge>
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={customer.Churn === 'Yes' ? 'danger' : 'success'}>
                            {customer.Churn === 'Yes' ? 'Churned' : 'Active'}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate('/predict', { state: { customer } })}
                          >
                            Score
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}

