import { useState, useEffect, useRef } from 'react'
import { Server, Database, RefreshCw, UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { api } from '@/services/api'

export function SettingsPage({ onDatasetUpdated }) {
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [confirmRetrain, setConfirmRetrain] = useState(false)
  const [retraining, setRetraining] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const checkHealth = async () => {
    setLoading(true)
    try {
      const res = await api.getHealth()
      setHealth(res)
    } catch {
      setHealth(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkHealth()
  }, [])

  const handleRetrain = async () => {
    setConfirmRetrain(false)
    setRetraining(true)
    try {
      const res = await api.retrainModel()
      toast.success(`Model retrained (${(res.accuracy * 100).toFixed(2)}% accuracy)`)
      checkHealth()
      onDatasetUpdated?.()
    } catch (err) {
      toast.error(err.message || 'Retrain failed')
    } finally {
      setRetraining(false)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await api.uploadDataset(file)
      toast.success(`Uploaded ${res.rows_loaded} rows & retrained model`)
      checkHealth()
      onDatasetUpdated?.()
    } catch (err) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage dataset ingestion, Random Forest training pipeline, and FastAPI backend diagnostics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Backend Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-violet-400" />
                <CardTitle>FastAPI & ML Runtime Status</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={checkHealth} disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <CardDescription>Live health check against /api/health</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1020]/70 px-4 py-3">
              <span className="text-slate-400">Backend API</span>
              {health ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> Connected
                </Badge>
              ) : (
                <Badge variant="danger">
                  <AlertCircle className="h-3 w-3" /> Offline
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1020]/70 px-4 py-3">
              <span className="text-slate-400">Telco Dataset Loaded</span>
              <Badge variant={health?.dataset_loaded ? 'success' : 'warning'}>
                {health?.dataset_loaded ? `${health.dataset_rows} rows` : 'Not Loaded'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1020]/70 px-4 py-3">
              <span className="text-slate-400">Joblib Random Forest Artifact</span>
              <Badge variant={health?.model_loaded ? 'success' : 'warning'}>
                {health?.model_loaded ? 'Ready for Inference' : 'Not Trained'}
              </Badge>
            </div>
            {health?.dataset_path && (
              <div className="rounded-xl border border-slate-800 bg-[#0B1020]/70 px-4 py-3 text-xs">
                <span className="text-slate-500 block">Active Dataset File</span>
                <span className="font-mono text-slate-300 break-all">{health.dataset_path}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dataset & Training Controls */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-400" />
              <CardTitle>Dataset & Model Controls</CardTitle>
            </div>
            <CardDescription>
              Replace the active Telco CSV or retrain the 80:20 Random Forest pipeline
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleUpload}
            />
            <div className="rounded-xl border border-slate-800 bg-[#0B1020]/70 p-4 space-y-3">
              <p className="text-sm font-medium text-white">Upload New Telco Churn CSV</p>
              <p className="text-xs text-slate-400">
                Uploading a CSV automatically cleans TotalCharges, encodes categorical variables, splits 80:20, retrains Random Forest, and persists Joblib artifacts.
              </p>
              <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
                <UploadCloud className="h-4 w-4" />
                {uploading ? 'Uploading & Training...' : 'Upload CSV File'}
              </Button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B1020]/70 p-4 space-y-3">
              <p className="text-sm font-medium text-white">Retrain Classifier</p>
              <p className="text-xs text-slate-400">
                Re-run preprocessing and Random Forest training on the currently active dataset.
              </p>
              <Button
                variant="secondary"
                onClick={() => setConfirmRetrain(true)}
                disabled={retraining || !health?.dataset_loaded}
              >
                <RefreshCw className={`h-4 w-4 ${retraining ? 'animate-spin' : ''}`} />
                {retraining ? 'Retraining...' : 'Retrain Random Forest'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmRetrain}
        onClose={() => setConfirmRetrain(false)}
        title="Retrain Random Forest Classifier?"
        description="This will re-run the 80:20 train-test split, fit a fresh 200-tree Random Forest, and overwrite saved Joblib artifacts."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={() => setConfirmRetrain(false)}>
            Cancel
          </Button>
          <Button onClick={handleRetrain}>Confirm Retrain</Button>
        </div>
      </Dialog>
    </div>
  )
}

