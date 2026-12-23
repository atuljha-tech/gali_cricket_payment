'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import {
  ArrowLeft, IndianRupee, Plus, Pencil, Trash2, Loader2,
  Wallet, ShoppingBag, MapPin, Utensils, Trophy, Package,
  MoreHorizontal, X, Check, AlertTriangle, TrendingDown,
  Calendar, User
} from 'lucide-react'

type Category = 'equipment' | 'ground' | 'food' | 'travel' | 'award' | 'other'

interface Transaction {
  _id: string
  amount: number
  reason: string
  details: string
  date: string
  adminName: string
  category: Category
}

interface FormState {
  amount: string
  reason: string
  details: string
  date: string
  category: Category
}

const CATEGORIES: Record<Category, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  equipment: { label: 'Equipment', icon: <Package size={14} />,        color: 'text-[#0066ff]',   bg: 'bg-blue-50 border-blue-200' },
  ground:    { label: 'Ground',    icon: <MapPin size={14} />,         color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  food:      { label: 'Food',      icon: <Utensils size={14} />,       color: 'text-[#ff5e14]',   bg: 'bg-orange-50 border-orange-200' },
  travel:    { label: 'Travel',    icon: <ArrowLeft size={14} />,      color: 'text-violet-600',  bg: 'bg-violet-50 border-violet-200' },
  award:     { label: 'Award',     icon: <Trophy size={14} />,         color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  other:     { label: 'Other',     icon: <MoreHorizontal size={14} />, color: 'text-slate-600',   bg: 'bg-slate-100 border-slate-200' },
}

const BLANK: FormState = { amount: '', reason: '', details: '', date: new Date().toISOString().split('T')[0], category: 'other' }

function TransactionModal({
  initial, onClose, onSaved,
}: {
  initial?: Transaction
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<FormState>(
    initial
      ? {
          amount:   String(initial.amount),
          reason:   initial.reason,
          details:  initial.details,
          date:     initial.date.split('T')[0],
          category: initial.category,
        }
      : BLANK
  )
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const set = (k: keyof FormState, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function submit() {
    if (!form.amount || !form.reason || !form.date) { setError('Amount, reason and date are required'); return }
    if (isNaN(Number(form.amount)) || Number(form.amount) <= 0) { setError('Enter a valid amount'); return }
    setLoading(true); setError('')
    try {
      const url    = initial ? `/api/transactions/${initial._id}` : '/api/transactions'
      const method = initial ? 'PUT' : 'POST'
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Failed') }
      onSaved(); onClose()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-lg bg-white border border-slate-200/80 rounded-[28px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center">
              <TrendingDown size={15} className="text-[#ff5e14]" />
            </div>
            <h2 className="font-black text-slate-900 text-sm">{initial ? 'Edit Expense' : 'Log Expense'}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-500 hover:text-slate-900 transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="label">Amount (₹) *</label>
              <div className="relative">
                <IndianRupee size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="number" min="1" placeholder="0"
                  className="input-field pl-9 py-2.5 text-sm"
                  value={form.amount} onChange={e => set('amount', e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="label">Date *</label>
              <input type="date"
                className="input-field py-2.5 text-sm"
                value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="label">Title / Reason *</label>
            <input type="text" placeholder="e.g. Cricket bat purchase" maxLength={100}
              className="input-field py-2.5 text-sm"
              value={form.reason} onChange={e => set('reason', e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CATEGORIES) as Category[]).map(cat => (
                <button key={cat} type="button"
                  onClick={() => set('category', cat)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${
                    form.category === cat
                      ? `${CATEGORIES[cat].bg} ${CATEGORIES[cat].color} ring-2 ring-current/25`
                      : 'bg-[#f1f5f9] border-slate-200 text-slate-500 hover:text-slate-800'
                  }`}>
                  {CATEGORIES[cat].icon}
                  {CATEGORIES[cat].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="label">Details <span className="normal-case font-normal">(optional, 3–4 lines)</span></label>
            <textarea rows={3} placeholder="Describe what was purchased / why money was spent..." maxLength={500}
              className="input-field py-2.5 text-sm resize-none"
              value={form.details} onChange={e => set('details', e.target.value)} />
            <p className="text-[10px] text-slate-400 text-right font-semibold">{form.details.length}/500</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">
              <AlertTriangle size={13} /> {error}
            </div>
          )}
        </div>

        <div className="flex gap-3 px-6 pb-5 pt-3 border-t border-slate-100 flex-shrink-0">
          <button onClick={onClose} className="btn-ghost flex-1 text-sm">Cancel</button>
          <button onClick={submit} disabled={loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm disabled:opacity-50">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            {initial ? 'Save Changes' : 'Log Expense'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PublicFundHeader() {
  return (
    <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-20 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center gap-3">
        <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-[#ff7024] to-[#ff4d00] rounded-2xl flex items-center justify-center shadow-sm">
            <Wallet size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900">Fund Spending</p>
            <p className="text-[11px] text-slate-500 font-semibold">Gali Online Cricket · Expenses</p>
          </div>
        </div>
      </div>
    </header>
  )
}

function TxnCard({
  txn, isAdmin, onEdit, onDelete,
}: {
  txn: Transaction
  isAdmin: boolean
  onEdit: (t: Transaction) => void
  onDelete: (id: string) => void
}) {
  const cat = CATEGORIES[txn.category] ?? CATEGORIES.other
  const [confirming, setConfirming] = useState(false)
  const [deleting,   setDeleting]   = useState(false)

  async function handleDelete() {
    setDeleting(true)
    await onDelete(txn._id)
    setDeleting(false)
    setConfirming(false)
  }

  return (
    <div className="card card-hover p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center flex-shrink-0 ${cat.bg} ${cat.color}`}>
            {cat.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <p className="text-sm font-extrabold text-slate-900">{txn.reason}</p>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${cat.bg} ${cat.color}`}>
                {cat.icon} {cat.label}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 font-semibold mb-2">
              <span className="flex items-center gap-1"><Calendar size={11} />{new Date(txn.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span className="flex items-center gap-1"><User size={11} />{txn.adminName}</span>
            </div>
            {txn.details && (
              <p className="text-xs text-slate-600 font-medium leading-relaxed">{txn.details}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <p className="text-lg font-black text-[#ff5e14]">−₹{txn.amount.toLocaleString('en-IN')}</p>
          {isAdmin && (
            <div className="flex items-center gap-1.5">
              {confirming ? (
                <>
                  <button onClick={() => setConfirming(false)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-[#eef2f8] text-slate-600 hover:text-slate-900 font-bold transition-all">
                    Cancel
                  </button>
                  <button onClick={handleDelete} disabled={deleting}
                    className="text-[11px] px-3 py-1 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1 transition-all disabled:opacity-50">
                    {deleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />} Delete
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => onEdit(txn)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-[#eef2f8] hover:bg-blue-100 text-slate-500 hover:text-[#0066ff] transition-all">
                    <Pencil size={12} />
                  </button>
                  <button onClick={() => setConfirming(true)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-[#eef2f8] hover:bg-red-100 text-slate-500 hover:text-red-600 transition-all">
                    <Trash2 size={12} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function FundClient() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading,      setLoading]      = useState(true)
  const [totalSpent,   setTotalSpent]   = useState(0)
  const [totalPages,   setTotalPages]   = useState(1)
  const [page,         setPage]         = useState(1)
  const [isAdmin,      setIsAdmin]      = useState(false)
  const [adminName,    setAdminName]    = useState<string | undefined>()
  const [adminEmail,   setAdminEmail]   = useState<string | undefined>()
  const [showModal,    setShowModal]    = useState(false)
  const [editTxn,      setEditTxn]      = useState<Transaction | undefined>()
  const [activeFilter, setActiveFilter] = useState<Category | 'all'>('all')

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const res  = await fetch(`/api/transactions?page=${p}&limit=20`)
      const data = await res.json()
      setTransactions(p === 1 ? (data.transactions || []) : prev => [...prev, ...(data.transactions || [])])
      setTotalSpent(data.totalSpent || 0)
      setTotalPages(data.pages || 1)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchData(1)
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.admin) { setIsAdmin(true); setAdminName(d.admin.name); setAdminEmail(d.admin.email) } })
      .catch(() => {})
  }, [fetchData])

  const deleteTransaction = async (id: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) throw new Error('Delete failed')
      setTransactions(prev => prev.filter(t => t._id !== id))
      setTotalSpent(prev => {
        const removed = transactions.find(t => t._id === id)
        return removed ? prev - removed.amount : prev
      })
    } catch (e) { console.error(e) }
  }

  const filtered = activeFilter === 'all' ? transactions : transactions.filter(t => t.category === activeFilter)

  const breakdown = (Object.keys(CATEGORIES) as Category[]).map(cat => ({
    cat,
    total: transactions.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0),
  })).filter(x => x.total > 0).sort((a, b) => b.total - a.total)

  const Content = (
    <div className="min-h-screen">
      {/* Neo-Bubble Orange Hero */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 pt-6 pb-8">
        <div className="relative overflow-hidden rounded-[32px] bubble-orange p-7 md:p-10">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/15" />
          <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-[#ffc700]/30" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff5e14] bg-white px-3.5 py-1 rounded-full mb-3 shadow-sm">
                <TrendingDown size={12} /> Fund Expenses
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                GOC Spending
              </h1>
              <p className="text-white/90 mt-2 text-sm sm:text-base font-semibold max-w-md">
                Transparent record of how the collected fund is being used.
              </p>
              <div className="flex items-center gap-3 mt-5 flex-wrap">
                <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white/20 backdrop-blur-sm border border-white/25 rounded-2xl">
                  <TrendingDown size={16} className="text-white" />
                  <div>
                    <p className="text-[10px] text-white/80 font-bold uppercase tracking-wider">Total Spent</p>
                    <p className="text-xl font-black text-white">₹{totalSpent.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white/20 backdrop-blur-sm border border-white/25 rounded-2xl">
                  <ShoppingBag size={16} className="text-white" />
                  <div>
                    <p className="text-[10px] text-white/80 font-bold uppercase tracking-wider">Transactions</p>
                    <p className="text-xl font-black text-white">{transactions.length}</p>
                  </div>
                </div>
              </div>
            </div>
            {isAdmin && (
              <button onClick={() => { setEditTxn(undefined); setShowModal(true) }}
                className="flex items-center gap-2.5 px-6 py-3.5 bg-slate-950 hover:bg-slate-900 text-[#ffc700] font-black rounded-full shadow-xl transition-all duration-200 active:scale-95 text-sm self-start md:self-auto">
                <Plus size={18} /> Log Expense
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 pb-12">
        {breakdown.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {breakdown.map(({ cat, total }) => {
              const meta = CATEGORIES[cat]
              return (
                <div key={cat} className={`flex items-center gap-3 p-4 rounded-2xl border bg-white shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${activeFilter === cat ? 'ring-2 ring-[#ff5e14]' : 'border-slate-200/80'}`}
                  onClick={() => setActiveFilter(activeFilter === cat ? 'all' : cat)}>
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${meta.bg} ${meta.color}`}>{meta.icon}</div>
                  <div className="min-w-0">
                    <p className={`text-xs font-extrabold ${meta.color}`}>{meta.label}</p>
                    <p className="text-sm font-black text-slate-900">₹{total.toLocaleString('en-IN')}</p>
                  </div>
                  {activeFilter === cat && <Check size={13} className={`ml-auto ${meta.color}`} />}
                </div>
              )
            })}
          </div>
        )}

        {transactions.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-5">
            <button onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${activeFilter === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'}`}>
              All ({transactions.length})
            </button>
            {(Object.keys(CATEGORIES) as Category[]).filter(cat => transactions.some(t => t.category === cat)).map(cat => (
              <button key={cat} onClick={() => setActiveFilter(activeFilter === cat ? 'all' : cat)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                  activeFilter === cat
                    ? `${CATEGORIES[cat].bg} ${CATEGORIES[cat].color} ring-2 ring-current/20`
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}>
                {CATEGORIES[cat].icon} {CATEGORIES[cat].label}
              </button>
            ))}
          </div>
        )}

        {loading && transactions.length === 0 ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card p-5 h-24 skeleton" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-orange-50 border-2 border-dashed border-orange-200 rounded-3xl flex items-center justify-center mb-5">
              <Wallet size={32} className="text-[#ff5e14]" />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {activeFilter === 'all' ? 'No expenses logged yet' : `No ${CATEGORIES[activeFilter].label} expenses`}
            </h3>
            <p className="text-slate-500 text-sm font-medium max-w-xs">
              {isAdmin && activeFilter === 'all'
                ? 'Start logging fund expenses so everyone can see how the money is being used.'
                : 'Try selecting a different category filter.'}
            </p>
            {isAdmin && activeFilter === 'all' && (
              <button onClick={() => { setEditTxn(undefined); setShowModal(true) }}
                className="mt-6 btn-primary flex items-center gap-2 text-sm">
                <Plus size={16} /> Log First Expense
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(txn => (
              <TxnCard key={txn._id} txn={txn} isAdmin={isAdmin}
                onEdit={t => { setEditTxn(t); setShowModal(true) }}
                onDelete={deleteTransaction}
              />
            ))}
            {page < totalPages && (
              <div className="flex justify-center pt-2">
                <button onClick={() => { const next = page + 1; setPage(next); fetchData(next) }}
                  disabled={loading}
                  className="btn-ghost flex items-center gap-2 text-sm disabled:opacity-50">
                  {loading ? <Loader2 size={15} className="animate-spin" /> : null}
                  Load more
                </button>
              </div>
            )}
          </div>
        )}

        {!loading && transactions.length > 0 && (
          <p className="text-center text-xs font-semibold text-slate-400 mt-6">
            {transactions.length} expense{transactions.length !== 1 ? 's' : ''} · Total ₹{totalSpent.toLocaleString('en-IN')} spent · GOC Fund
          </p>
        )}
      </div>
    </div>
  )

  return (
    <>
      {isAdmin
        ? <AdminLayout adminName={adminName} adminEmail={adminEmail}>{Content}</AdminLayout>
        : (
          <div className="min-h-screen bg-[#f4f7fc] pitch-bg text-slate-900">
            <PublicFundHeader />
            {Content}
          </div>
        )
      }
      {showModal && (
        <TransactionModal
          initial={editTxn}
          onClose={() => { setShowModal(false); setEditTxn(undefined) }}
          onSaved={() => fetchData(1)}
        />
      )}
    </>
  )
}
