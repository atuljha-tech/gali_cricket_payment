'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import Modal from '@/components/Modal'
import PlayerCard from '@/components/PlayerCard'
import PlayerProfileEditModal from '@/components/PlayerProfileEditModal'
import {
  Search, Plus, CheckCircle2, Clock, IndianRupee,
  Loader2, RotateCcw, ChevronRight, UserPlus, Filter, Users, Trash2, X, Crown
} from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'

interface PlayerRow {
  _id: string; name: string; phone: string; email?: string; joiningDate: string
  role?: string; battingStyle?: string; bowlingArm?: string; bowlingType?: string
  jerseyNumber?: number; isCaptain?: boolean
  creditBalance?: number; dueBalance?: number
  advanceMonths?: number
  creditRemainder?: number
  paidMonthsCount?: number
  payment: {
    _id?: string; status: 'paid' | 'pending' | 'partial'
    fine: number; amount: number; total: number
    receiptNo?: string; paidAt?: string
  }
}

function PaymentModal({
  player, month, year, monthlyFee, onClose, onSuccess, onOptimisticUpdate,
}: {
  player: PlayerRow; month: number; year: number; monthlyFee: number
  onClose: () => void
  onSuccess: () => void
  onOptimisticUpdate: (playerId: string, status: 'paid' | 'partial', credit: number, due: number) => void
}) {
  const [amount, setAmount]   = useState(String(monthlyFee))
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [result, setResult]   = useState<any>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const num = parseFloat(amount)
    if (!num || num <= 0) { setError('Enter a valid amount'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: player._id, month, year, amount: num }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed'); return }
      const s = data.summary
      const newStatus = s.allocations?.[0]?.status === 'paid' ? 'paid' : 'partial'
      onOptimisticUpdate(player._id, newStatus, s.newCredit ?? 0, s.newDue ?? 0)
      setResult(data.summary)
    } catch { setError('Network error') }
    finally { setLoading(false) }
  }

  if (result) {
    return (
      <Modal title="Payment Recorded" onClose={() => { onSuccess(); onClose() }}>
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
            <p className="text-sm font-black text-emerald-700">₹{result.paidAmount} received</p>
            {result.allocations?.map((a: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-bold">{MONTH_NAMES[a.month]} {a.year}</span>
                <span className={a.status === 'paid' ? 'text-emerald-600 font-extrabold' : 'text-amber-600 font-bold'}>
                  {a.status === 'paid' ? `✓ ₹${a.amountApplied} — Paid` : `Partial ₹${a.amountApplied} (₹${a.due} due)`}
                </span>
              </div>
            ))}
            {(result.advanceMonths > 0 || result.creditRemainder > 0) && (
              <div className="border-t border-emerald-200 pt-2 space-y-1">
                {result.advanceMonths > 0 && (
                  <p className="text-xs text-[#0066ff] font-extrabold">
                    🗓 {result.advanceMonths} month{result.advanceMonths !== 1 ? 's' : ''} advance credit
                  </p>
                )}
                {result.creditRemainder > 0 && (
                  <p className="text-xs text-[#0066ff] font-bold">
                    +₹{result.creditRemainder} credit balance
                  </p>
                )}
              </div>
            )}
            {result.newDue > 0 && (
              <p className="text-xs text-amber-600 font-extrabold border-t border-emerald-200 pt-2">
                Due remaining: ₹{result.newDue}
              </p>
            )}
          </div>
          <button onClick={() => { onSuccess(); onClose() }} className="btn-green w-full text-sm">Done</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={`Mark Payment — ${player.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-[#eff3f9] rounded-2xl p-4 text-xs text-slate-600 font-semibold space-y-1">
          <p>Monthly fee: <span className="text-slate-900 font-black">₹{monthlyFee}</span></p>
          {(player.creditBalance ?? 0) > 0 && (
            <p>Existing credit: <span className="text-[#0066ff] font-extrabold">₹{player.creditBalance}</span> (will be used first)</p>
          )}
          {(player.dueBalance ?? 0) > 0 && (
            <p>Outstanding due: <span className="text-red-600 font-extrabold">₹{player.dueBalance}</span></p>
          )}
          <p className="text-slate-500">Month: {MONTH_NAMES[month]} {year}</p>
        </div>
        <div className="space-y-1.5">
          <label className="label">Amount Paid (₹)</label>
          <div className="relative">
            <IndianRupee size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="number" min="1" step="1" className="input-field pl-9"
              value={amount} onChange={e => setAmount(e.target.value)}
              placeholder={`e.g. ${monthlyFee}`} autoFocus
            />
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            ₹{monthlyFee} = 1 month · ₹{monthlyFee * 2} = 2 months · any amount works
          </p>
        </div>
        {error && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn-ghost flex-1 text-sm">Cancel</button>
          <button type="submit" disabled={loading} className="btn-green flex-1 text-sm flex items-center justify-center gap-2">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
            Record Payment
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function PlayersClient({ adminName, adminEmail }: { adminName: string; adminId: string; adminEmail: string }) {
  const isSuperAdmin = adminEmail === 'rishigoc@mail.com'
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year,  setYear]  = useState(now.getFullYear())
  const [players, setPlayers]   = useState<PlayerRow[]>([])
  const [monthlyFee, setMonthlyFee] = useState(30)
  const [search, setSearch]     = useState('')
  const [loading, setLoading]   = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'partial'>('all')
  const [actionError, setActionError]   = useState<string>('')

  const [showAdd, setShowAdd]   = useState(false)
  const [addForm, setAddForm]   = useState({ name: '', phone: '', email: '', joiningDate: '' })
  const [addLoading, setAddLoading] = useState(false)
  const [addError, setAddError]     = useState('')

  const [editPlayer, setEditPlayer]  = useState<PlayerRow | null>(null)
  const [editForm, setEditForm]      = useState({ name: '', phone: '', email: '', joiningDate: '' })
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError]     = useState('')

  const [deleteId, setDeleteId]     = useState<string | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const [cardPlayer, setCardPlayer]       = useState<PlayerRow | null>(null)
  const [profilePlayer, setProfilePlayer] = useState<PlayerRow | null>(null)
  const [paymentPlayer, setPaymentPlayer] = useState<PlayerRow | null>(null)

  function optimisticPaymentUpdate(playerId: string, status: 'paid' | 'partial', credit: number, due: number) {
    setPlayers(prev => prev.map(p =>
      p._id === playerId
        ? {
            ...p,
            creditBalance: credit,
            dueBalance: due,
            advanceMonths: Math.floor(credit / monthlyFee),
            creditRemainder: credit - Math.floor(credit / monthlyFee) * monthlyFee,
            paidMonthsCount: (p.paidMonthsCount ?? 0) + (status === 'paid' ? 1 : 0),
            payment: { ...p.payment, status },
          }
        : p
    ))
  }

  const fetchPlayers = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch(
        `/api/players?search=${encodeURIComponent(search)}&month=${month}&year=${year}`,
        { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } }
      )
      const data = await res.json()
      setPlayers(data.players || [])
      if (data.settings?.monthlyFee) setMonthlyFee(data.settings.monthlyFee)
    } finally {
      setLoading(false)
    }
  }, [search, month, year])

  useEffect(() => {
    const t = setTimeout(fetchPlayers, 300)
    return () => clearTimeout(t)
  }, [fetchPlayers])

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('action=add')) setShowAdd(true)
  }, [])

  const filtered = players.filter(p => {
    if (filterStatus === 'all')     return true
    if (filterStatus === 'paid')    return p.payment.status === 'paid'
    if (filterStatus === 'partial') return p.payment.status === 'partial'
    return p.payment.status === 'pending'
  })

  async function undoPayment(player: PlayerRow) {
    if (!player.payment._id) return
    setPlayers(prev => prev.map(p =>
      p._id === player._id
        ? { ...p, payment: { ...p.payment, _id: undefined, status: 'pending' as const } }
        : p
    ))
    setActionId(player._id); setActionError('')
    try {
      const res  = await fetch(`/api/payments/${player.payment._id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (res.ok) { await fetchPlayers() }
      else {
        setPlayers(prev => prev.map(p => p._id === player._id ? player : p))
        setActionError(data.error || `Failed (${res.status})`)
      }
    } catch (err) {
      setPlayers(prev => prev.map(p => p._id === player._id ? player : p))
      setActionError(err instanceof Error ? err.message : 'Network error')
    } finally { setActionId(null) }
  }

  async function handleAddPlayer(e: React.FormEvent) {
    e.preventDefault(); setAddError(''); setAddLoading(true)
    try {
      const res  = await fetch('/api/players', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(addForm),
      })
      const data = await res.json()
      if (!res.ok) { setAddError(data.error || 'Failed'); return }
      setShowAdd(false); setAddForm({ name: '', phone: '', email: '', joiningDate: '' })
      await fetchPlayers()
    } finally { setAddLoading(false) }
  }

  async function handleEditPlayer(e: React.FormEvent) {
    e.preventDefault(); if (!editPlayer) return
    setEditError(''); setEditLoading(true)
    try {
      const res  = await fetch(`/api/players/${editPlayer._id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) { setEditError(data.error || 'Failed'); return }
      setEditPlayer(null); await fetchPlayers()
    } finally { setEditLoading(false) }
  }

  async function handleDeletePlayer(id: string) {
    setDeleteLoading(true)
    try {
      await fetch(`/api/players/${id}`, { method: 'DELETE' })
      setDeleteId(null); await fetchPlayers()
    } finally { setDeleteLoading(false) }
  }

  const paidCount    = players.filter(p => p.payment.status === 'paid').length
  const partialCount = players.filter(p => p.payment.status === 'partial').length
  const pendingCount = players.filter(p => p.payment.status === 'pending').length

  const filterTabs = [
    { key: 'all',     label: 'All',     count: players.length },
    { key: 'paid',    label: 'Paid',    count: paidCount },
    { key: 'partial', label: 'Partial', count: partialCount },
    { key: 'pending', label: 'Pending', count: pendingCount },
  ] as const

  return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="section-title">Players</h1>
            <p className="text-sm text-slate-500 font-semibold mt-0.5">{players.length} registered members</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
            <UserPlus size={16} />
            <span className="hidden sm:inline">Add Player</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {actionError && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
            <span className="text-sm font-bold text-red-600 flex-1">{actionError}</span>
            <button onClick={() => setActionError('')}><X size={16} className="text-red-500" /></button>
          </div>
        )}

        {/* Search + Filters */}
        <div className="card p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input-field pl-10 text-sm" placeholder="Search by name or phone..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <select className="input-field text-sm w-36" value={month} onChange={e => setMonth(Number(e.target.value))}>
                {MONTH_NAMES.slice(1).map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
              </select>
              <select className="input-field text-sm w-24" value={year} onChange={e => setYear(Number(e.target.value))}>
                {[2025, 2026, 2027, 2028].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter size={13} className="text-slate-400 mr-1" />
            {filterTabs.map(({ key, label, count }) => (
              <button key={key} onClick={() => setFilterStatus(key)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  filterStatus === key ? 'bg-[#ff5e14] text-white shadow-bubble-orange' : 'bg-[#eef2f8] text-slate-600 hover:text-slate-900'
                }`}>
                {label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${filterStatus === key ? 'bg-white/25 text-white' : 'bg-white text-slate-700'}`}>{count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Player Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div className="w-9 h-9 skeleton rounded-2xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 skeleton rounded-full w-1/3" />
                    <div className="h-2.5 skeleton rounded-full w-1/4" />
                  </div>
                  <div className="h-7 skeleton rounded-full w-20" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Users size={24} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-bold">No players found</p>
            </div>
          ) : (
            <>
              <div className="hidden lg:grid lg:grid-cols-[2fr_130px_120px_120px_160px_80px] gap-4 px-5 py-3 border-b border-slate-100 bg-[#f8fafd]">
                {['Player', 'Phone', 'Months Paid', 'Credit/Due', 'Status', ''].map(h => (
                  <span key={h} className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{h}</span>
                ))}
              </div>
              <div className="divide-y divide-slate-100">
                {filtered.map(player => {
                  const isPaid    = player.payment.status === 'paid'
                  const isPartial = player.payment.status === 'partial'
                  const isActing  = actionId === player._id
                  const credit    = player.creditBalance ?? 0
                  const due       = player.dueBalance    ?? 0

                  const avatarColor = isPaid ? 'from-[#22c55e] to-[#16a34a]'
                    : isPartial ? 'from-[#1b7cff] to-[#0055ff]'
                    : 'from-[#ff7024] to-[#ff4f00]'

                  return (
                    <div key={player._id} className="group hover:bg-orange-50/35 transition-all duration-200">
                      {/* Mobile */}
                      <div className="lg:hidden px-4 py-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <button onClick={() => setCardPlayer(player)} className="flex items-center gap-3 min-w-0 text-left">
                            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black text-white bg-gradient-to-br ${avatarColor} shadow-sm flex-shrink-0`}>
                              {player.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                                {player.name}
                                {player.isCaptain && <Crown size={12} className="text-amber-500 fill-amber-400 flex-shrink-0" />}
                              </p>
                              <p className="text-xs text-slate-500 font-medium">{player.phone}</p>
                            </div>
                          </button>
                          {isPaid ? <span className="badge-paid"><CheckCircle2 size={11} />Paid</span>
                            : isPartial ? <span className="badge-pending"><IndianRupee size={11} />Partial</span>
                            : <span className="badge-pending"><Clock size={11} />Pending</span>}
                        </div>
                        {(credit > 0 || due > 0 || (player.paidMonthsCount ?? 0) > 0) && (
                          <div className="flex items-center gap-2.5 text-xs flex-wrap">
                            {(player.paidMonthsCount ?? 0) > 0 && (
                              <span className="text-emerald-600 font-bold">{player.paidMonthsCount} month{(player.paidMonthsCount ?? 0) !== 1 ? 's' : ''} paid</span>
                            )}
                            {(player.advanceMonths ?? 0) > 0 && (
                              <span className="text-[#0066ff] font-bold">{player.advanceMonths} mo advance</span>
                            )}
                            {(player.creditRemainder ?? 0) > 0 && (
                              <span className="text-blue-500 font-semibold">+₹{player.creditRemainder}</span>
                            )}
                            {due > 0 && <span className="text-amber-600 font-bold">₹{due} due</span>}
                          </div>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          {isPaid || isPartial ? (
                            <button onClick={() => undoPayment(player)} disabled={isActing}
                              className="text-xs px-3 py-1.5 bg-[#eef2f8] text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-full font-bold transition-all disabled:opacity-50 flex items-center gap-1">
                              {isActing ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />} Undo
                            </button>
                          ) : (
                            <button onClick={() => setPaymentPlayer(player)} disabled={isActing}
                              className="text-xs px-3.5 py-1.5 bg-[#16c653] hover:bg-emerald-500 text-white rounded-full flex items-center gap-1 font-bold shadow-sm disabled:opacity-50">
                              <CheckCircle2 size={11} /> Mark Paid
                            </button>
                          )}
                          <button onClick={() => { setEditPlayer(player); setEditForm({ name: player.name, phone: player.phone, email: player.email || '', joiningDate: player.joiningDate?.slice(0, 10) || '' }) }}
                            className="text-xs px-3 py-1.5 bg-[#eef2f8] text-slate-600 hover:bg-blue-50 hover:text-[#0066ff] rounded-full font-bold">Edit</button>
                          <button onClick={() => setDeleteId(player._id)}
                            className="text-xs px-2.5 py-1.5 bg-[#eef2f8] text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-full"><Trash2 size={12} /></button>
                          <Link href={`/player/${player._id}`} className="text-slate-400 hover:text-slate-900"><ChevronRight size={15} /></Link>
                        </div>
                      </div>

                      {/* Desktop */}
                      <div className="hidden lg:grid lg:grid-cols-[2fr_130px_120px_120px_160px_80px] gap-4 px-5 py-3.5 items-center">
                        <button onClick={() => setCardPlayer(player)} className="flex items-center gap-3 min-w-0 text-left group/name">
                          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black text-white bg-gradient-to-br ${avatarColor} shadow-sm flex-shrink-0`}>
                            {player.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5 group-hover/name:text-[#ff5e14]">
                              {player.name}
                              {player.isCaptain && <Crown size={12} className="text-amber-500 fill-amber-400 flex-shrink-0" />}
                            </p>
                            <p className="text-xs text-slate-400 font-medium truncate">{player.email || '—'}</p>
                          </div>
                        </button>
                        <p className="text-sm font-semibold text-slate-600">{player.phone || '—'}</p>
                        <div className="text-xs space-y-0.5">
                          {(player.paidMonthsCount ?? 0) > 0
                            ? <p className="text-emerald-600 font-extrabold">{player.paidMonthsCount} month{(player.paidMonthsCount ?? 0) !== 1 ? 's' : ''} paid</p>
                            : <p className="text-slate-300">—</p>
                          }
                          {isPartial && player.payment.amount > 0 && (
                            <p className="text-amber-600 font-bold text-[11px]">₹{player.payment.amount} partial</p>
                          )}
                        </div>
                        <div className="text-xs space-y-0.5">
                          {(player.advanceMonths ?? 0) > 0 && (
                            <p className="text-[#0066ff] font-extrabold">{player.advanceMonths} mo advance</p>
                          )}
                          {(player.creditRemainder ?? 0) > 0 && (
                            <p className="text-blue-500 font-bold">+₹{player.creditRemainder} credit</p>
                          )}
                          {(player.dueBalance ?? 0) > 0 && (
                            <p className="text-amber-600 font-extrabold">₹{player.dueBalance} due</p>
                          )}
                          {!(player.advanceMonths ?? 0) && !(player.creditRemainder ?? 0) && !(player.dueBalance ?? 0) && (
                            <p className="text-slate-300">—</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {isPaid ? (
                            <>
                              <span className="badge-paid"><CheckCircle2 size={11} />Paid</span>
                              <button onClick={() => undoPayment(player)} disabled={isActing}
                                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all">
                                {isActing ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                              </button>
                            </>
                          ) : isPartial ? (
                            <>
                              <span className="badge-pending"><IndianRupee size={11} />Partial</span>
                              <button onClick={() => setPaymentPlayer(player)} disabled={isActing}
                                className="text-xs px-2.5 py-1 bg-emerald-100 hover:bg-[#16c653] text-emerald-700 hover:text-white rounded-full font-bold transition-all disabled:opacity-50">
                                {isActing ? <Loader2 size={11} className="animate-spin" /> : 'Pay more'}
                              </button>
                            </>
                          ) : (
                            <button onClick={() => setPaymentPlayer(player)} disabled={isActing}
                              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-100 hover:bg-[#16c653] text-emerald-700 hover:text-white text-xs font-extrabold rounded-full transition-all disabled:opacity-50">
                              {isActing ? <Loader2 size={11} className="animate-spin" /> : <CheckCircle2 size={11} />}
                              Mark Paid
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setEditPlayer(player); setEditForm({ name: player.name, phone: player.phone, email: player.email || '', joiningDate: player.joiningDate?.slice(0, 10) || '' }) }}
                            className="p-1.5 text-slate-400 hover:text-[#0066ff] rounded-full hover:bg-blue-50 transition-all">✎</button>
                          <button onClick={() => setDeleteId(player._id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-all"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {paymentPlayer && (
        <PaymentModal
          player={paymentPlayer} month={month} year={year} monthlyFee={monthlyFee}
          onClose={() => setPaymentPlayer(null)}
          onOptimisticUpdate={optimisticPaymentUpdate}
          onSuccess={() => { setPaymentPlayer(null); fetchPlayers() }}
        />
      )}

      {showAdd && (
        <Modal title="Add New Player" onClose={() => { setShowAdd(false); setAddError('') }}>
          <form onSubmit={handleAddPlayer} className="space-y-4">
            <div className="space-y-1.5"><label className="label">Full Name *</label>
              <input className="input-field" placeholder="Rahul Kumar" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} required /></div>
            <div className="space-y-1.5"><label className="label">Phone Number</label>
              <input className="input-field" placeholder="9876543210 (optional)" value={addForm.phone} onChange={e => setAddForm({ ...addForm, phone: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="label">Email (optional)</label>
              <input className="input-field" type="email" value={addForm.email} onChange={e => setAddForm({ ...addForm, email: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="label">Joining Date</label>
              <input className="input-field" type="date" value={addForm.joiningDate} onChange={e => setAddForm({ ...addForm, joiningDate: e.target.value })} /></div>
            {addError && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">{addError}</p>}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost flex-1 text-sm">Cancel</button>
              <button type="submit" disabled={addLoading} className="btn-primary flex-1 text-sm flex items-center justify-center gap-2">
                {addLoading ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Add Player
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editPlayer && (
        <Modal title="Edit Player" onClose={() => { setEditPlayer(null); setEditError('') }}>
          <form onSubmit={handleEditPlayer} className="space-y-4">
            <div className="space-y-1.5"><label className="label">Full Name *</label>
              <input className="input-field" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} required /></div>
            <div className="space-y-1.5"><label className="label">Phone Number</label>
              <input className="input-field" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} placeholder="optional" /></div>
            <div className="space-y-1.5"><label className="label">Email (optional)</label>
              <input className="input-field" type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="label">Joining Date</label>
              <input className="input-field" type="date" value={editForm.joiningDate} onChange={e => setEditForm({ ...editForm, joiningDate: e.target.value })} /></div>
            {editError && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">{editError}</p>}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditPlayer(null)} className="btn-ghost flex-1 text-sm">Cancel</button>
              <button type="submit" disabled={editLoading} className="btn-primary flex-1 text-sm flex items-center justify-center gap-2">
                {editLoading ? <Loader2 size={15} className="animate-spin" /> : null} Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteId && (
        <Modal title="Remove Player" onClose={() => setDeleteId(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600 font-medium">
              Remove <span className="font-extrabold text-slate-900">{players.find(p => p._id === deleteId)?.name}</span>?
              Their payment history will be kept.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1 text-sm">Cancel</button>
              <button onClick={() => handleDeletePlayer(deleteId)} disabled={deleteLoading}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-full text-sm font-bold disabled:opacity-50">
                {deleteLoading ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Remove
              </button>
            </div>
          </div>
        </Modal>
      )}

      {cardPlayer && (
        <PlayerCard player={cardPlayer} showFees canEdit={isSuperAdmin}
          onClose={() => setCardPlayer(null)}
          onEdit={() => { setProfilePlayer(cardPlayer); setCardPlayer(null) }} />
      )}

      {profilePlayer && (
        <PlayerProfileEditModal player={profilePlayer}
          onClose={() => setProfilePlayer(null)}
          onSaved={() => { setProfilePlayer(null); fetchPlayers() }} />
      )}
    </AdminLayout>
  )
}
