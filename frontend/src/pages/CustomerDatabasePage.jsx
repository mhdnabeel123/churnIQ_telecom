import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  UploadCloud,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  BrainCircuit,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/services/api'
import { SAMPLE_CUSTOMERS } from '@/services/sampleData'
import { formatCurrency, formatNumber } from '@/lib/utils'

export function CustomerDatabasePage({ isSampleMode, onDatasetUploaded }) {
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [customers, setCustomers] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const pageSize = 15
  const [search, setSearch] = useState('')
  const [churnFilter, setChurnFilter] = useState('all')
  const [sortBy, setSortBy] = useState('customerID')
  const [sortOrder, setSortOrder] = useState('asc')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  const loadCustomers = useCallback(async () => {
    if (isSampleMode) {
      let filtered = [...SAMPLE_CUSTOMERS]
      if (search.trim()) {
        const q = search.toLowerCase()
        filtered = filtered.filter(
          (c) =>
            c.customerID.toLowerCase().includes(q) ||
            c.Contract.toLowerCase().includes(q) ||
            c.InternetService.toLowerCase().includes(q)
        )
      }
      if (churnFilter !== 'all') {
        filtered = filtered.filter((c) => c.Churn === churnFilter)
      }
      setCustomers(filtered)
      setTotal(filtered.length)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const res = await api.getCustomers({
        page,
        page_size: pageSize,
        search,
        churn: churnFilter,
        sort_by: sortBy,
        sort_order: sortOrder,
      })
      setCustomers(res.customers || [])
      setTotal(res.total || 0)
    } catch (err) {
      toast.error(err.message || 'Failed to load customers')
      setCustomers([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [isSampleMode, page, search, churnFilter, sortBy, sortOrder])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
    setPage(1)
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await api.uploadDataset(file)
      toast.success(
        `Uploaded ${res.rows_loaded} records & retrained Random Forest (${res.accuracy_pct}% accuracy)`
      )
      onDatasetUploaded?.()
      setPage(1)
      loadCustomers()
    } catch (err) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Customer Database
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, sort, and inspect {formatNumber(total)} subscriber records.
          </p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleUpload}
          />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <UploadCloud className="h-4 w-4" />
            {uploading ? 'Uploading & Training...' : 'Upload CSV Dataset'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by Customer ID, Contract, or Internet Service..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-3">
              <Select
                value={churnFilter}
                onChange={(e) => {
                  setChurnFilter(e.target.value)
                  setPage(1)
                }}
                className="w-44"
              >
                <option value="all">All Churn Status</option>
                <option value="Yes">Churned Only</option>
                <option value="No">Active (Retained)</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Subscriber Directory</CardTitle>
          <CardDescription>Click any column header to sort or inspect full subscriber details</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No customers match your current search or filter criteria.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      {[
                        { key: 'customerID', label: 'Customer ID' },
                        { key: 'gender', label: 'Gender' },
                        { key: 'tenure', label: 'Tenure' },
                        { key: 'Contract', label: 'Contract' },
                        { key: 'InternetService', label: 'Internet Service' },
                        { key: 'MonthlyCharges', label: 'Monthly Charges' },
                        { key: 'TotalCharges', label: 'Total Charges' },
                        { key: 'Churn', label: 'Churn Status' },
                      ].map((col) => (
                        <th key={col.key} className="pb-3 pr-4 font-medium">
                          <button
                            onClick={() => handleSort(col.key)}
                            className="inline-flex items-center gap-1 hover:text-white transition-colors"
                          >
                            {col.label}
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </button>
                        </th>
                      ))}
                      <th className="pb-3 text-right font-medium">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {customers.map((c) => (
                      <tr key={c.customerID} className="hover:bg-slate-800/35 transition-colors">
                        <td className="py-3.5 pr-4 font-mono text-xs text-slate-200">
                          {c.customerID}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-300">{c.gender}</td>
                        <td className="py-3.5 pr-4 text-slate-300">{c.tenure} mo</td>
                        <td className="py-3.5 pr-4 text-slate-300">{c.Contract}</td>
                        <td className="py-3.5 pr-4 text-slate-300">{c.InternetService}</td>
                        <td className="py-3.5 pr-4 font-mono text-slate-200">
                          {formatCurrency(c.MonthlyCharges)}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-slate-300">
                          {formatCurrency(c.TotalCharges)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={c.Churn === 'Yes' ? 'danger' : 'success'}>
                            {c.Churn === 'Yes' ? 'Churned' : 'Active'}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCustomer(c)}
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4 text-xs text-slate-400">
                <span>
                  Page <strong className="text-slate-200">{page}</strong> of{' '}
                  <strong className="text-slate-200">{totalPages}</strong> ({formatNumber(total)}{' '}
                  total records)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Customer Details Modal */}
      <Dialog
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={`Subscriber ${selectedCustomer?.customerID || ''}`}
        description="Full account profile and service subscription breakdown"
      >
        {selectedCustomer && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <div>
                <p className="text-xs text-slate-400">Account Status</p>
                <p className="mt-0.5 text-base font-semibold text-white">
                  {selectedCustomer.Contract} • {selectedCustomer.tenure} months tenure
                </p>
              </div>
              <Badge variant={selectedCustomer.Churn === 'Yes' ? 'danger' : 'success'}>
                {selectedCustomer.Churn === 'Yes' ? 'Churned' : 'Active'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {Object.entries(selectedCustomer)
                .filter(([key]) => key !== 'risk_score')
                .map(([key, val]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-slate-800/80 bg-[#0B1020]/70 px-3 py-2"
                  >
                    <span className="block text-[11px] text-slate-500">{key}</span>
                    <span className="font-medium text-slate-200">{String(val)}</span>
                  </div>
                ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedCustomer(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const cust = selectedCustomer
                  setSelectedCustomer(null)
                  navigate('/predict', { state: { customer: cust } })
                }}
              >
                <BrainCircuit className="h-4 w-4" />
                Run Churn Prediction
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}

