import { useState, useRef } from 'react'
import { UploadCloud, FileSpreadsheet, ExternalLink, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { api } from '@/services/api'
import { SAMPLE_DATASET_INSTRUCTIONS } from '@/services/sampleData'

export function DatasetEmptyState({ onUploaded, onEnableSamplePreview, error }) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a valid .csv file (IBM Telco Customer Churn dataset).')
      return
    }
    setUploading(true)
    try {
      const result = await api.uploadDataset(file)
      toast.success(
        `Dataset uploaded & Random Forest trained (${result.rows_loaded} customers, ${result.accuracy_pct}% test accuracy)`
      )
      onUploaded?.()
    } catch (err) {
      toast.error(err.message || 'Failed to upload dataset')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Backend connection notice</p>
            <p className="text-xs text-rose-300/80 mt-0.5">
              {error}. Make sure the FastAPI server is running on port 8000, or preview the interface with clearly-labelled sample data.
            </p>
          </div>
        </div>
      )}

      <Card className="border-violet-500/30 bg-gradient-to-br from-[#111933]/90 to-[#0C1224]/95">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="default" className="mb-2">IBM Telco Customer Churn Dataset Required</Badge>
              <CardTitle className="text-xl text-white">Connect Your Customer Churn Dataset</CardTitle>
              <CardDescription className="mt-1 text-sm text-slate-300">
                ChurnIQ never fabricates statistics or model metrics. Upload the IBM Telco Customer Churn CSV to train the Random Forest model and unlock live analytics.
              </CardDescription>
            </div>
            {onEnableSamplePreview && (
              <Button variant="outline" onClick={onEnableSamplePreview}>
                <Sparkles className="h-4 w-4" />
                Preview with Sample Data
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Upload dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handleFile(e.dataTransfer.files?.[0])
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              dragging
                ? 'border-violet-400 bg-violet-500/15'
                : 'border-slate-700 bg-[#0B1020]/70 hover:border-violet-500/60 hover:bg-slate-900/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/25 to-blue-600/25 border border-violet-500/30">
              <UploadCloud className="h-7 w-7 text-violet-300" />
            </div>
            <p className="mt-4 text-base font-semibold text-white">
              {uploading ? 'Processing dataset & training Random Forest...' : 'Drop Telco Customer Churn CSV here'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              or click to browse for <code className="text-violet-300">WA_Fn-UseC_-Telco-Customer-Churn.csv</code>
            </p>
            <Button className="mt-5" disabled={uploading}>
              <FileSpreadsheet className="h-4 w-4" />
              {uploading ? 'Training Model...' : 'Select CSV File'}
            </Button>
          </div>

          {/* Instructions */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1020]/80 p-6 space-y-4">
            <h4 className="text-sm font-semibold text-white">How to Download the Dataset</h4>
            <ol className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[11px] font-bold text-violet-300">
                  1
                </span>
                <span>
                  Download the official <strong>IBM Telco Customer Churn</strong> CSV from Kaggle or IBM Watson sample datasets.
                  <a
                    href={SAMPLE_DATASET_INSTRUCTIONS.kaggleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-1.5 inline-flex items-center gap-1 text-blue-400 hover:underline"
                  >
                    Open Kaggle Dataset <ExternalLink className="h-3 w-3" />
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[11px] font-bold text-violet-300">
                  2
                </span>
                <span>
                  Either upload the CSV directly using the dropzone on the left, or save it to{' '}
                  <code className="rounded bg-slate-800 px-1.5 py-0.5 text-violet-300">
                    churniq/dataset/WA_Fn-UseC_-Telco-Customer-Churn.csv
                  </code>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[11px] font-bold text-violet-300">
                  3
                </span>
                <span>
                  The backend automatically cleans missing <code className="text-cyan-300">TotalCharges</code> values, encodes categorical columns, splits 80:20, trains the Random Forest Classifier, and saves artifacts with Joblib.
                </span>
              </li>
            </ol>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Expected 21 Telco columns (customerID, tenure, Contract, MonthlyCharges, Churn, etc.)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

