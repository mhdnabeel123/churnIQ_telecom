import { Download, FileSpreadsheet, FileText, Lightbulb, ShieldAlert } from 'lucide-react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { DatasetEmptyState } from '@/components/DatasetEmptyState'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils'

export function ReportsPage({
  data,
  loading,
  error,
  datasetMissing,
  setUseSamplePreview,
  refresh,
}) {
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

  const kpis = data?.kpis || {}
  const highRisk = data?.high_risk_customers || []
  const topContract = [...(data?.contract_churn || [])].sort(
    (a, b) => (b.churnRate || 0) - (a.churnRate || 0)
  )[0]
  const topInternet = [...(data?.internet_churn || [])].sort(
    (a, b) => (b.churnRate || 0) - (a.churnRate || 0)
  )[0]
  const topPayment = [...(data?.payment_method_churn || [])].sort(
    (a, b) => (b.churnRate || 0) - (a.churnRate || 0)
  )[0]

  const insights = [
    topContract
      ? `${topContract.contract} contracts account for the highest attrition segment (${topContract.churnRate?.toFixed(1) ?? '—'}% churn rate). Offering 1-year upgrade incentives can stabilize revenue.`
      : 'Month-to-month subscribers consistently show elevated churn compared to annual contracts.',
    topInternet
      ? `${topInternet.service} subscribers show a ${topInternet.churnRate?.toFixed(1) ?? '—'}% churn rate. Bundling Tech Support and Online Security reduces switching.`
      : 'Fiber optic subscribers with high monthly bills benefit from proactive tech support outreach.',
    topPayment
      ? `Customers paying via ${topPayment.method} exhibit ${topPayment.churnRate?.toFixed(1) ?? '—'}% churn. Promoting autopay discounts lowers involuntary and voluntary churn.`
      : 'Electronic check payers demonstrate higher attrition than automatic payment enrollees.',
    `Early-lifecycle retention (first 12 months) is critical; average tenure across the base is ${Number(kpis.avg_tenure || 0).toFixed(1)} months.`,
  ]

  const handleDownloadCsv = () => {
    if (!highRisk.length) {
      toast.error('No high-risk records available to export.')
      return
    }
    const headers = [
      'customerID',
      'gender',
      'tenure',
      'Contract',
      'InternetService',
      'PaymentMethod',
      'MonthlyCharges',
      'TotalCharges',
      'Churn',
      'RiskScore',
    ]
    const rows = highRisk.map((c) => [
      c.customerID,
      c.gender,
      c.tenure,
      c.Contract,
      c.InternetService,
      c.PaymentMethod,
      c.MonthlyCharges,
      c.TotalCharges,
      c.Churn,
      c.risk_score,
    ])
    const csvContent = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `churniq-high-risk-report-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('CSV report downloaded')
  }

  const handleExportPdf = () => {
    try {
      const doc = new jsPDF()
      doc.setFillColor(11, 16, 32)
      doc.rect(0, 0, 210, 34, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(18)
      doc.text('ChurnIQ — Customer Churn Executive Report', 14, 16)
      doc.setFontSize(10)
      doc.setTextColor(180, 195, 220)
      doc.text(
        `Generated: ${new Date().toLocaleString()} | Source: ${data?.is_sample ? 'Sample Preview Data' : 'IBM Telco Customer Churn Dataset'}`,
        14,
        25
      )

      doc.setTextColor(20, 25, 40)
      doc.setFontSize(13)
      doc.text('1. Dataset Statistics & Churn Summary', 14, 46)

      autoTable(doc, {
        startY: 51,
        head: [['Metric', 'Value']],
        body: [
          ['Total Customers', formatNumber(kpis.total_customers)],
          ['Active (Retained) Customers', formatNumber(kpis.active_customers)],
          ['Churned Customers', formatNumber(kpis.churned_customers)],
          ['Overall Churn Rate', formatPercent(kpis.churn_rate)],
          ['Average Monthly Charges', formatCurrency(kpis.avg_monthly_charges)],
          ['Average Tenure (Months)', `${Number(kpis.avg_tenure || 0).toFixed(1)} months`],
          [
            'Random Forest Test Accuracy',
            kpis.model_accuracy !== null && kpis.model_accuracy !== undefined
              ? formatPercent(kpis.model_accuracy)
              : 'N/A (Sample Mode)',
          ],
        ],
        theme: 'grid',
        headStyles: { fillColor: [91, 33, 182] },
      })

      const afterStatsY = doc.lastAutoTable.finalY + 12
      doc.setFontSize(13)
      doc.text('2. Strategic Retention Insights', 14, afterStatsY)

      doc.setFontSize(10)
      let y = afterStatsY + 8
      insights.forEach((line, idx) => {
        const split = doc.splitTextToSize(`${idx + 1}. ${line}`, 180)
        doc.text(split, 14, y)
        y += split.length * 5.5 + 2
      })

      doc.setFontSize(13)
      doc.text('3. Top High-Risk Customers', 14, y + 6)

      autoTable(doc, {
        startY: y + 11,
        head: [['ID', 'Contract', 'Internet', 'Tenure', 'Monthly ($)', 'Risk', 'Status']],
        body: highRisk.map((c) => [
          c.customerID,
          c.Contract,
          c.InternetService,
          `${c.tenure}m`,
          `$${Number(c.MonthlyCharges).toFixed(2)}`,
          `${c.risk_score}%`,
          c.Churn === 'Yes' ? 'Churned' : 'Active',
        ]),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
      })

      doc.save(`churniq-executive-report-${new Date().toISOString().slice(0, 10)}.pdf`)
      toast.success('PDF Executive Report exported')
    } catch (err) {
      toast.error('Failed to generate PDF report')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Executive Reports
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Exportable churn summaries, retention recommendations, and high-risk subscriber lists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={handleDownloadCsv}>
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            Download CSV
          </Button>
          <Button onClick={handleExportPdf}>
            <Download className="h-4 w-4" />
            Export PDF Report
          </Button>
        </div>
      </div>

      {/* Dataset Statistics & Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-400" />
              <CardTitle>Dataset Statistics</CardTitle>
            </div>
            <CardDescription>Snapshot of the active customer dataset</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              ['Total Subscribers', formatNumber(kpis.total_customers)],
              ['Retained Subscribers', formatNumber(kpis.active_customers)],
              ['Churned Subscribers', formatNumber(kpis.churned_customers)],
              ['Churn Rate', formatPercent(kpis.churn_rate)],
              ['Average Monthly Spend', formatCurrency(kpis.avg_monthly_charges)],
              ['Average Tenure', `${Number(kpis.avg_tenure || 0).toFixed(1)} months`],
              [
                'ML Model Accuracy',
                kpis.model_accuracy !== null && kpis.model_accuracy !== undefined
                  ? formatPercent(kpis.model_accuracy)
                  : 'Sample Mode',
              ],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#0B1020]/60 px-4 py-2.5"
              >
                <span className="text-slate-400">{label}</span>
                <span className="font-mono font-semibold text-white">{val}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <CardTitle>Customer Retention Insights</CardTitle>
            </div>
            <CardDescription>Data-backed findings derived from cohort churn rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.map((text, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-[#0B1020]/60 p-4"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-300">
                  {idx + 1}
                </span>
                <p className="text-sm text-slate-200 leading-relaxed">{text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* High Risk Customer List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <CardTitle>High-Risk Customer Action List</CardTitle>
          </div>
          <CardDescription>Priority accounts included in CSV and PDF exports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Customer ID</th>
                  <th className="pb-3 pr-4 font-medium">Contract</th>
                  <th className="pb-3 pr-4 font-medium">Internet</th>
                  <th className="pb-3 pr-4 font-medium">Payment Method</th>
                  <th className="pb-3 pr-4 font-medium">Tenure</th>
                  <th className="pb-3 pr-4 font-medium">Monthly Charges</th>
                  <th className="pb-3 pr-4 font-medium">Risk Score</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {highRisk.map((c) => (
                  <tr key={c.customerID} className="hover:bg-slate-800/35">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-200">{c.customerID}</td>
                    <td className="py-3 pr-4 text-slate-300">{c.Contract}</td>
                    <td className="py-3 pr-4 text-slate-300">{c.InternetService}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{c.PaymentMethod}</td>
                    <td className="py-3 pr-4 text-slate-300">{c.tenure} mo</td>
                    <td className="py-3 pr-4 font-mono text-slate-200">
                      {formatCurrency(c.MonthlyCharges)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={c.risk_score >= 70 ? 'danger' : 'warning'}>
                        {c.risk_score}%
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Badge variant={c.Churn === 'Yes' ? 'danger' : 'success'}>
                        {c.Churn === 'Yes' ? 'Churned' : 'Active'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

