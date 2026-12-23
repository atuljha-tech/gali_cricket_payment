'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import { CheckCircle2, Clock, FileText, IndianRupee, TrendingUp, Trash2, Loader2 } from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'

interface Payment {
  _id: string; month: number; year: number
  amount: number; fine: number; total: number; paidAmount?: number
  status: 'paid' | 'pending' | 'partial'
  receiptNo?: string; paidAt?: string
  playerId: { _id: string; name: string; phone: string }
  adminId?: { name: string }
}

export default function HistoryClient({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const now = new Date()
  const [month,    setMonth]    = useState(now.getMonth() + 1)
  const [year,     setYear]     = useState(now.getFullYear())
  const [payments, setPayments] = useState<Payment[]>([])
  const [total,    setTotal]    = useState(0)
  const [loading,  setLoading]  = useState(true)
  const [page,     setPage]     = useState(1)
  const [pages,    setPages]    = useState(1)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deleting,  setDeleting]  = useState(false)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch(`/api/payments?month=${month}&year=${year}&page=${page}&limit=20`)
      const data = await res.json()
      setPayments(data.payments || [])
      setTotal(data.total || 0)
      setPages(data.pages || 1)
    } finally { setLoading(false) }
  }, [month, year, page])

  useEffect(() => { fetchHistory() }, [fetchHistory])

  async function handleDelete() {
    if (!confirmId) return
    setDeleting(true)
    try {
      await fetch(`/api/payments/${confirmId}`, { method: 'DELETE' })
      setPayments(prev => prev.filter(p => p._id !== confirmId))
      setTotal(t => t - 1)
      setConfirmId(null)
    } finally { setDeleting(false) }
  }

  const collected  = payments.filter(p => p.status === 'paid').reduce((s, p) => s + (p.paidAmount ?? p.total), 0)
  const paidCount  = payments.filter(p => p.status === 'paid').length
  const confirmPayment = payments.find(p => p._id === confirmId)

  return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="space-y-5">
        <div>
          <h1 className="section-title">Payment History</h1>
          <p className="text-sm text-slate-500 font-semibold mt-0.5">{total} records found</p>
        </div>

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <select className="input-field w-auto py-2.5 text-sm"
              value={month} onChange={e => { setMonth(Number(e.target.value)); setPage(1) }}>
              {MONTH_NAMES.slice(1).map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
            </select>
            <select className="input-field w-auto py-2.5 text-sm"
              value={year} onChange={e => { setYear(Number(e.target.value)); setPage(1) }}>
              {[2025, 2026, 2027, 2028].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <div className="ml-auto flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-2 bg-emerald-100 px-4 py-2 rounded-full">
                <IndianRupee size={14} className="text-emerald-700" />
                <span className="text-sm font-black text-emerald-700">₹{collected}</span>
                <span className="text-xs font-bold text-emerald-600">collected</span>
              </div>
              <div className="flex items-center gap-2 bg-blue-100 px-3.5 py-2 rounded-full">
                <TrendingUp size={13} className="text-[#0066ff]" />
                <span className="text-sm font-black text-[#0066ff]">{paidCount}</span>
                <span className="text-xs font-bold text-blue-600">paid</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 skeleton rounded-2xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 skeleton rounded-full w-1/3" />
                    <div className="h-2.5 skeleton rounded-full w-1/4" />
                  </div>
                  <div className="h-6 skeleton rounded-full w-16" />
                </div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="py-16 text-center">
              <Clock size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-bold">No records for {MONTH_NAMES[month]} {year}</p>
            </div>
          ) : (
            <>
              <div className="hidden md:grid md:grid-cols-[2fr_140px_90px_120px_130px_80px] gap-4 px-5 py-3 border-b border-slate-100 bg-[#f8fafd]">
                {['Player', 'Period', 'Amount', 'Status', 'Marked By', ''].map(h => (
                  <span key={h} className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{h}</span>
                ))}
              </div>

              <div className="divide-y divide-slate-100">
                {payments.map(p => (
                  <div key={p._id} className="group hover:bg-orange-50/35 transition-colors">
                    <div className="md:hidden px-4 py-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">{p.playerId?.name || '—'}</p>
                          <p className="text-xs text-slate-500 font-medium">{p.playerId?.phone} · {MONTH_NAMES[p.month]} {p.year}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-black text-slate-900">₹{p.paidAmount ?? p.total}</p>
                          {p.status === 'paid'
                            ? <span className="badge-paid"><CheckCircle2 size={10} />Paid</span>
                            : <span className="badge-pending"><Clock size={10} />{p.status === 'partial' ? 'Partial' : 'Pending'}</span>}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        {p.receiptNo ? (
                          <div className="flex items-center gap-3">
                            <p className="text-xs text-slate-400 font-mono">{p.receiptNo}</p>
                            <Link href={`/receipt/${p._id}`} className="text-xs font-bold text-emerald-600 hover:underline">Receipt →</Link>
                          </div>
                        ) : <span />}
                        <button onClick={() => setConfirmId(p._id)}
                          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-[#eef2f8] text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-full font-bold">
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </div>

                    <div className="hidden md:grid md:grid-cols-[2fr_140px_90px_120px_130px_80px] gap-4 px-5 py-3.5 items-center">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{p.playerId?.name || '—'}</p>
                        <p className="text-xs text-slate-400 font-medium">{p.playerId?.phone}</p>
                      </div>
                      <p className="text-sm font-semibold text-slate-700">{MONTH_NAMES[p.month]} {p.year}</p>
                      <p className="text-sm font-black text-slate-900">₹{p.paidAmount ?? p.total}</p>
                      <div>
                        {p.status === 'paid'
                          ? <span className="badge-paid"><CheckCircle2 size={10} />Paid</span>
                          : <span className="badge-pending"><Clock size={10} />{p.status === 'partial' ? 'Partial' : 'Pending'}</span>}
                      </div>
                      <p className="text-xs font-semibold text-slate-500">{(p.adminId as any)?.name || '—'}</p>
                      <div className="flex items-center gap-2">
                        {p.receiptNo ? (
                          <Link href={`/receipt/${p._id}`} className="text-emerald-600 hover:text-emerald-700" title={p.receiptNo}>
                            <FileText size={15} />
                          </Link>
                        ) : <span className="w-4" />}
                        <button onClick={() => setConfirmId(p._id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="btn-ghost px-5 py-2.5 text-sm disabled:opacity-40">Previous</button>
            <span className="text-sm font-bold text-slate-700 bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm">{page} / {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              className="btn-ghost px-5 py-2.5 text-sm disabled:opacity-40">Next</button>
          </div>
        )}
      </div>

      {confirmId && confirmPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-[28px] shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-black text-slate-900">Delete Payment Record?</h3>
                <p className="text-sm text-slate-500 font-medium mt-1">
                  This will remove the payment for{' '}
                  <span className="text-slate-900 font-bold">{confirmPayment.playerId?.name}</span>
                  {' '}({MONTH_NAMES[confirmPayment.month]} {confirmPayment.year} · ₹{confirmPayment.paidAmount ?? confirmPayment.total}).
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setConfirmId(null)}
                className="btn-ghost flex-1 text-sm">Cancel</button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-full text-sm font-bold">
                {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
