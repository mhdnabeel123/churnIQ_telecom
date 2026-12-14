import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BrainCircuit,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Zap,
  UserCheck,
  ArrowRight,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { api } from '@/services/api'

const DEFAULT_FORM = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'No',
  Dependents: 'No',
  tenure: 12,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'Yes',
  StreamingMovies: 'Yes',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 85.5,
  TotalCharges: 1026.0,
}

const HIGH_RISK_PRESET = {
  gender: 'Female',
  SeniorCitizen: 1,
  Partner: 'No',
  Dependents: 'No',
  tenure: 2,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'Yes',
  StreamingMovies: 'Yes',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 95.4,
  TotalCharges: 190.8,
}

const LOYAL_PRESET = {
  gender: 'Male',
  SeniorCitizen: 0,
  Partner: 'Yes',
  Dependents: 'Yes',
  tenure: 60,
  PhoneService: 'Yes',
  MultipleLines: 'Yes',
  InternetService: 'DSL',
  OnlineSecurity: 'Yes',
  OnlineBackup: 'Yes',
  DeviceProtection: 'Yes',
  TechSupport: 'Yes',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Two year',
  PaperlessBilling: 'No',
  PaymentMethod: 'Bank transfer (automatic)',
  MonthlyCharges: 64.2,
  TotalCharges: 3852.0,
}

function ProbabilityGauge({ probability, isHighRisk }) {
  const radius = 64
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (probability / 100) * circumference

  return (
    <div className="relative flex items-center justify-center">
      <svg className="h-44 w-44 -rotate-90 transform" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth="12"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke={isHighRisk ? '#F43F5E' : '#10B981'}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold text-white tabular-nums">
          {probability.toFixed(1)}%
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Churn Prob.
        </span>
      </div>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      {children}
    </label>
  )
}

export function PredictionPage() {
  const location = useLocation()
  const [form, setForm] = useState(DEFAULT_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const incoming = location.state?.customer
    if (incoming) {
      setForm((prev) => ({
        ...prev,
        gender: incoming.gender ?? prev.gender,
        SeniorCitizen: Number(incoming.SeniorCitizen ?? prev.SeniorCitizen),
        Partner: incoming.Partner ?? prev.Partner,
        Dependents: incoming.Dependents ?? prev.Dependents,
        tenure: Number(incoming.tenure ?? prev.tenure),
        PhoneService: incoming.PhoneService ?? prev.PhoneService,
        MultipleLines: incoming.MultipleLines ?? prev.MultipleLines,
        InternetService: incoming.InternetService ?? prev.InternetService,
        OnlineSecurity: incoming.OnlineSecurity ?? prev.OnlineSecurity,
        OnlineBackup: incoming.OnlineBackup ?? prev.OnlineBackup,
        DeviceProtection: incoming.DeviceProtection ?? prev.DeviceProtection,
        TechSupport: incoming.TechSupport ?? prev.TechSupport,
        StreamingTV: incoming.StreamingTV ?? prev.StreamingTV,
        StreamingMovies: incoming.StreamingMovies ?? prev.StreamingMovies,
        Contract: incoming.Contract ?? prev.Contract,
        PaperlessBilling: incoming.PaperlessBilling ?? prev.PaperlessBilling,
        PaymentMethod: incoming.PaymentMethod ?? prev.PaymentMethod,
        MonthlyCharges: Number(incoming.MonthlyCharges ?? prev.MonthlyCharges),
        TotalCharges: Number(incoming.TotalCharges ?? prev.TotalCharges),
      }))
      toast.info(`Loaded profile for customer ${incoming.customerID}`)
    }
  }, [location.state])

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'PhoneService' && value === 'No') {
        next.MultipleLines = 'No phone service'
      } else if (key === 'PhoneService' && value === 'Yes' && prev.MultipleLines === 'No phone service') {
        next.MultipleLines = 'No'
      }

      if (key === 'InternetService' && value === 'No') {
        next.OnlineSecurity = 'No internet service'
        next.OnlineBackup = 'No internet service'
        next.DeviceProtection = 'No internet service'
        next.TechSupport = 'No internet service'
        next.StreamingTV = 'No internet service'
        next.StreamingMovies = 'No internet service'
      } else if (key === 'InternetService' && value !== 'No' && prev.InternetService === 'No') {
        next.OnlineSecurity = 'No'
        next.OnlineBackup = 'No'
        next.DeviceProtection = 'No'
        next.TechSupport = 'No'
        next.StreamingTV = 'No'
        next.StreamingMovies = 'No'
      }

      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const payload = {
        ...form,
        SeniorCitizen: Number(form.SeniorCitizen),
        tenure: Number(form.tenure),
        MonthlyCharges: Number(form.MonthlyCharges),
        TotalCharges: Number(form.TotalCharges),
      }
      const prediction = await api.predictChurn(payload)
      setResult(prediction)
      toast.success('Prediction completed by Random Forest model')
    } catch (err) {
      setError(err.message || 'Prediction failed')
      toast.error(err.message || 'Unable to run prediction')
    } finally {
      setSubmitting(false)
    }
  }

  const noInternet = form.InternetService === 'No'
  const noPhone = form.PhoneService === 'No'
  const isHighRisk = result ? result.prediction === 'Churn' || result.churn_probability >= 50 : false

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="default">Live Random Forest Inference</Badge>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Customer Churn Predictor
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Enter subscriber profile attributes to compute real-time churn probability and retention strategy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setForm(HIGH_RISK_PRESET)
              setResult(null)
              toast.info('Loaded High-Risk Subscriber Preset')
            }}
          >
            <Zap className="h-3.5 w-3.5 text-rose-400" />
            High-Risk Preset
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setForm(LOYAL_PRESET)
              setResult(null)
              toast.info('Loaded Loyal Subscriber Preset')
            }}
          >
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
            Loyal Preset
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setForm(DEFAULT_FORM)
              setResult(null)
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="xl:col-span-7 space-y-6">
          {/* Demographics */}
          <Card>
            <CardHeader>
              <CardTitle>1. Customer Demographics & Tenure</CardTitle>
              <CardDescription>Profile attributes and account age</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <FormField label="Gender">
                <Select value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </Select>
              </FormField>
              <FormField label="Senior Citizen">
                <Select
                  value={form.SeniorCitizen}
                  onChange={(e) => updateField('SeniorCitizen', Number(e.target.value))}
                >
                  <option value={0}>No (0)</option>
                  <option value={1}>Yes (1)</option>
                </Select>
              </FormField>
              <FormField label="Partner">
                <Select value={form.Partner} onChange={(e) => updateField('Partner', e.target.value)}>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </Select>
              </FormField>
              <FormField label="Dependents">
                <Select
                  value={form.Dependents}
                  onChange={(e) => updateField('Dependents', e.target.value)}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </Select>
              </FormField>
              <FormField label="Tenure (Months)">
                <Input
                  type="number"
                  min={0}
                  max={120}
                  value={form.tenure}
                  onChange={(e) => updateField('tenure', e.target.value)}
                  required
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Services */}
          <Card>
            <CardHeader>
              <CardTitle>2. Subscribed Telecom Services</CardTitle>
              <CardDescription>Voice, internet connectivity, security, and streaming add-ons</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <FormField label="Phone Service">
                <Select
                  value={form.PhoneService}
                  onChange={(e) => updateField('PhoneService', e.target.value)}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </Select>
              </FormField>
              <FormField label="Multiple Lines">
                <Select
                  value={form.MultipleLines}
                  disabled={noPhone}
                  onChange={(e) => updateField('MultipleLines', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No phone service">No phone service</option>
                </Select>
              </FormField>
              <FormField label="Internet Service">
                <Select
                  value={form.InternetService}
                  onChange={(e) => updateField('InternetService', e.target.value)}
                >
                  <option value="Fiber optic">Fiber optic</option>
                  <option value="DSL">DSL</option>
                  <option value="No">No</option>
                </Select>
              </FormField>
              <FormField label="Online Security">
                <Select
                  value={form.OnlineSecurity}
                  disabled={noInternet}
                  onChange={(e) => updateField('OnlineSecurity', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
              <FormField label="Online Backup">
                <Select
                  value={form.OnlineBackup}
                  disabled={noInternet}
                  onChange={(e) => updateField('OnlineBackup', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
              <FormField label="Device Protection">
                <Select
                  value={form.DeviceProtection}
                  disabled={noInternet}
                  onChange={(e) => updateField('DeviceProtection', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
              <FormField label="Tech Support">
                <Select
                  value={form.TechSupport}
                  disabled={noInternet}
                  onChange={(e) => updateField('TechSupport', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
              <FormField label="Streaming TV">
                <Select
                  value={form.StreamingTV}
                  disabled={noInternet}
                  onChange={(e) => updateField('StreamingTV', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
              <FormField label="Streaming Movies">
                <Select
                  value={form.StreamingMovies}
                  disabled={noInternet}
                  onChange={(e) => updateField('StreamingMovies', e.target.value)}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </Select>
              </FormField>
            </CardContent>
          </Card>

          {/* Contract & Billing */}
          <Card>
            <CardHeader>
              <CardTitle>3. Contract & Billing Details</CardTitle>
              <CardDescription>Commitment term, payment channel, and revenue metrics</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <FormField label="Contract Type">
                <Select
                  value={form.Contract}
                  onChange={(e) => updateField('Contract', e.target.value)}
                >
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </Select>
              </FormField>
              <FormField label="Paperless Billing">
                <Select
                  value={form.PaperlessBilling}
                  onChange={(e) => updateField('PaperlessBilling', e.target.value)}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </Select>
              </FormField>
              <FormField label="Payment Method">
                <Select
                  value={form.PaymentMethod}
                  onChange={(e) => updateField('PaymentMethod', e.target.value)}
                >
                  <option value="Electronic check">Electronic check</option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                  <option value="Credit card (automatic)">Credit card (automatic)</option>
                </Select>
              </FormField>
              <FormField label="Monthly Charges ($)">
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  value={form.MonthlyCharges}
                  onChange={(e) => updateField('MonthlyCharges', e.target.value)}
                  required
                />
              </FormField>
              <FormField label="Total Charges ($)">
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  value={form.TotalCharges}
                  onChange={(e) => updateField('TotalCharges', e.target.value)}
                  required
                />
              </FormField>
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full shadow-glow" disabled={submitting}>
            <BrainCircuit className="h-5 w-5" />
            {submitting ? 'Running Random Forest Inference...' : 'Predict Customer Churn'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>

        {/* Results Column */}
        <div className="xl:col-span-5">
          <div className="sticky top-6 space-y-6">
            <Card className="border-slate-700/60 overflow-hidden">
              <CardHeader className="border-b border-slate-800/70 bg-slate-900/40">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Prediction Result</CardTitle>
                    <CardDescription>Real-time Random Forest probability output</CardDescription>
                  </div>
                  <Sparkles className="h-5 w-5 text-violet-400" />
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                {error && (
                  <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
                    <p className="font-semibold">Model Error</p>
                    <p className="mt-1">{error}</p>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {!result ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-14 text-center"
                    >
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10">
                        <BrainCircuit className="h-8 w-8 text-violet-400" />
                      </div>
                      <h4 className="mt-4 text-base font-semibold text-white">
                        Ready to Score Subscriber
                      </h4>
                      <p className="mx-auto mt-1.5 max-w-xs text-xs text-slate-400 leading-relaxed">
                        Adjust the customer attributes on the left and click{' '}
                        <span className="text-violet-300 font-medium">Predict Customer Churn</span>{' '}
                        to run the trained Scikit-learn Random Forest pipeline.
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      {/* Risk Banner */}
                      <div
                        className={`flex items-center justify-between rounded-2xl border p-4 ${
                          isHighRisk
                            ? 'border-rose-500/40 bg-gradient-to-r from-rose-500/20 to-orange-500/10'
                            : 'border-emerald-500/40 bg-gradient-to-r from-emerald-500/20 to-teal-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {isHighRisk ? (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                              <AlertTriangle className="h-6 w-6" />
                            </div>
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                              <ShieldCheck className="h-6 w-6" />
                            </div>
                          )}
                          <div>
                            <p
                              className={`text-sm font-extrabold tracking-wide ${
                                isHighRisk ? 'text-rose-300' : 'text-emerald-300'
                              }`}
                            >
                              {isHighRisk ? 'HIGH CHURN RISK' : 'LOW CHURN RISK'}
                            </p>
                            <p className="text-xs text-slate-300">
                              Prediction: <strong>{result.prediction}</strong>
                            </p>
                          </div>
                        </div>
                        <Badge variant={isHighRisk ? 'danger' : 'success'}>
                          {result.risk_level} Risk
                        </Badge>
                      </div>

                      {/* Gauge */}
                      <div className="flex justify-center py-2">
                        <ProbabilityGauge
                          probability={result.churn_probability}
                          isHighRisk={isHighRisk}
                        />
                      </div>

                      {/* Dual Probability Bars */}
                      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B1020]/70 p-4">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-rose-300">Churn Probability</span>
                            <span className="font-mono font-bold text-white">
                              {result.churn_probability.toFixed(1)}%
                            </span>
                          </div>
                          <Progress
                            value={result.churn_probability}
                            barClassName="from-rose-500 to-orange-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-emerald-300">Retention Probability</span>
                            <span className="font-mono font-bold text-white">
                              {result.retention_probability.toFixed(1)}%
                            </span>
                          </div>
                          <Progress
                            value={result.retention_probability}
                            barClassName="from-emerald-500 to-cyan-500"
                          />
                        </div>
                      </div>

                      {/* Recommended Action */}
                      <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                          <CheckCircle2 className="h-4 w-4" />
                          Recommended Retention Action
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed">
                          {result.recommended_action}
                        </p>
                      </div>

                      {result.key_factors && result.key_factors.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Key Contributing Drivers
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {result.key_factors.map((factor, i) => (
                              <Badge key={i} variant="neutral">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

