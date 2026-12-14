import { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { Activity, Target, CheckCircle2, Layers, BookOpen, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { KpiCard } from '@/components/KpiCard'
import { GlassChartTooltip } from '@/charts/ChurnCharts'
import { DatasetEmptyState } from '@/components/DatasetEmptyState'
import { api } from '@/services/api'
import { formatPercent } from '@/lib/utils'

export function ModelPerformancePage({ onUploaded, onEnableSamplePreview }) {
  const [metrics, setMetrics] = useState(null)
  const [importance, setImportance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadMetrics = async () => {
    setLoading(true)
    setError(null)
    try {
      const [mRes, fRes] = await Promise.all([
        api.getModelMetrics(),
        api.getFeatureImportance(),
      ])
      if (mRes?.model_trained === false) {
        setMetrics(null)
        setImportance([])
      } else {
        setMetrics(mRes)
        setImportance(fRes?.features || [])
      }
    } catch (err) {
      setError(err.message || 'Failed to load model metrics')
      setMetrics(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMetrics()
  }, [])

  const handleRetrain = async () => {
    try {
      toast.loading('Retraining Random Forest Classifier...', { id: 'retrain' })
      await api.retrainModel()
      toast.success('Model retrained and artifacts updated', { id: 'retrain' })
      loadMetrics()
    } catch (err) {
      toast.error(err.message || 'Retraining failed', { id: 'retrain' })
    }
  }

  if (loading) return <DashboardSkeleton />

  if (!metrics) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Model Performance
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real evaluation metrics from your trained Random Forest Classifier will appear once the IBM Telco dataset is uploaded.
          </p>
        </div>
        <DatasetEmptyState
          error={error}
          onUploaded={() => {
            onUploaded?.()
            loadMetrics()
          }}
          onEnableSamplePreview={onEnableSamplePreview}
        />
      </div>
    )
  }

  const cm = metrics.confusion_matrix || [[0, 0], [0, 0]]
  const tn = cm[0]?.[0] ?? 0
  const fp = cm[0]?.[1] ?? 0
  const fn = cm[1]?.[0] ?? 0
  const tp = cm[1]?.[1] ?? 0
  const cmTotal = Math.max(1, tn + fp + fn + tp)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="success">Trained & Evaluated on 20% Holdout</Badge>
            <Badge variant="blue">{metrics.algorithm || 'RandomForestClassifier'}</Badge>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Model Performance & Explainability
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Genuine Scikit-learn evaluation metrics generated from {metrics.train_size} train / {metrics.test_size} test records.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleRetrain}>
          <RefreshCw className="h-4 w-4" />
          Retrain Model
        </Button>
      </div>

      {/* 4 Evaluation KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Model Accuracy"
          value={formatPercent(metrics.accuracy * 100)}
          description="Overall correct predictions"
          trend="Test Split"
          icon={Target}
          accentColor="emerald"
        />
        <KpiCard
          title="Precision (Churn)"
          value={formatPercent(metrics.precision * 100)}
          description="Accuracy of churn alerts"
          trend="Positive PPV"
          icon={CheckCircle2}
          accentColor="blue"
        />
        <KpiCard
          title="Recall (Churn)"
          value={formatPercent(metrics.recall * 100)}
          description="Churners successfully caught"
          trend="Sensitivity"
          icon={Activity}
          accentColor="violet"
        />
        <KpiCard
          title="F1 Score"
          value={formatPercent(metrics.f1_score * 100)}
          description="Harmonic mean of P & R"
          trend="Balanced"
          icon={Layers}
          accentColor="amber"
        />
      </div>

      {/* Confusion Matrix + Plain-Language Explanation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Confusion Matrix (Test Set)</CardTitle>
            <CardDescription>
              Actual vs. Predicted outcomes across {cmTotal.toLocaleString()} held-out customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3 text-center text-xs font-medium text-slate-400">
                <div />
                <div className="rounded-lg bg-slate-900/70 py-2">Predicted: Stay</div>
                <div className="rounded-lg bg-slate-900/70 py-2">Predicted: Churn</div>
              </div>

              <div className="grid grid-cols-3 gap-3 items-center">
                <div className="text-xs font-medium text-slate-400 text-right pr-2">
                  Actual: Stay
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-5 text-center">
                  <p className="text-2xl font-bold text-emerald-300 tabular-nums">{tn}</p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-200/80">
                    True Negative ({((tn / cmTotal) * 100).toFixed(1)}%)
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-center">
                  <p className="text-2xl font-bold text-amber-300 tabular-nums">{fp}</p>
                  <p className="mt-1 text-[11px] font-medium text-amber-200/80">
                    False Positive ({((fp / cmTotal) * 100).toFixed(1)}%)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 items-center">
                <div className="text-xs font-medium text-slate-400 text-right pr-2">
                  Actual: Churn
                </div>
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-center">
                  <p className="text-2xl font-bold text-rose-300 tabular-nums">{fn}</p>
                  <p className="mt-1 text-[11px] font-medium text-rose-200/80">
                    False Negative ({((fn / cmTotal) * 100).toFixed(1)}%)
                  </p>
                </div>
                <div className="rounded-2xl border border-blue-500/30 bg-blue-500/15 p-5 text-center">
                  <p className="text-2xl font-bold text-blue-300 tabular-nums">{tp}</p>
                  <p className="mt-1 text-[11px] font-medium text-blue-200/80">
                    True Positive ({((tp / cmTotal) * 100).toFixed(1)}%)
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-400" />
              <CardTitle>How the Random Forest Model Works</CardTitle>
            </div>
            <CardDescription>Simple-language overview of the ML pipeline</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Instead of relying on a single decision rule, a{' '}
              <strong className="text-white">Random Forest Classifier</strong> trains an ensemble of{' '}
              <strong className="text-violet-300">200 independent decision trees</strong> on random
              subsets of subscriber data and combines their votes.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#0B1020]/70 p-3.5">
                <p className="font-semibold text-white">Preprocessing Pipeline</p>
                <p className="mt-1 text-slate-400">
                  Converts <code className="text-cyan-300">TotalCharges</code> to numeric, imputes missing values with medians, scales numeric features, and one-hot encodes categorical columns.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B1020]/70 p-3.5">
                <p className="font-semibold text-white">80:20 Stratified Split</p>
                <p className="mt-1 text-slate-400">
                  Preserves the exact churn-to-retention ratio across training ({metrics.train_size} rows) and testing ({metrics.test_size} rows) for unbiased validation.
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              In churn retention, <strong>Recall</strong> tells us what percentage of actual leavers we catch early, while <strong>Precision</strong> ensures retention incentives go to genuinely at-risk customers.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Classification Report + Feature Importance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Classification Report</CardTitle>
            <CardDescription>Per-class precision, recall, F1, and support counts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <th className="pb-3 font-medium">Class / Avg</th>
                    <th className="pb-3 font-medium">Precision</th>
                    <th className="pb-3 font-medium">Recall</th>
                    <th className="pb-3 font-medium">F1-Score</th>
                    <th className="pb-3 text-right font-medium">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                  {(metrics.classification_report || []).map((row) => (
                    <tr key={row.label} className="hover:bg-slate-800/35">
                      <td className="py-3 font-sans font-medium text-slate-200">{row.label}</td>
                      <td className="py-3 text-slate-300">{(row.precision * 100).toFixed(1)}%</td>
                      <td className="py-3 text-slate-300">{(row.recall * 100).toFixed(1)}%</td>
                      <td className="py-3 text-violet-300 font-semibold">
                        {(row.f1_score * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-right text-slate-400">{row.support}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Top Feature Importances</CardTitle>
            <CardDescription>
              Features contributing most strongly to Random Forest split decisions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={importance.slice(0, 12)}
                  layout="vertical"
                  margin={{ top: 5, right: 24, left: 30, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="feature"
                    type="category"
                    width={160}
                    tick={{ fill: '#E2E8F0', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<GlassChartTooltip suffix="%" />}
                    formatter={(value) => [Number((value * 100).toFixed(2)), 'Importance']}
                  />
                  <Bar dataKey="importance" name="Relative Weight" radius={[0, 6, 6, 0]}>
                    {importance.slice(0, 12).map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={idx < 3 ? '#8B5CF6' : idx < 7 ? '#3B82F6' : '#06B6D4'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

