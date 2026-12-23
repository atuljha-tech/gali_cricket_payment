'use client'
import { useEffect, useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import {
  Search, ChevronLeft, ChevronRight, CheckCircle2, Clock, AlertCircle,
  Loader2, X, RotateCcw, FileText, Grid3x3, Users, TrendingUp,
  CalendarDays, Sparkles, Wallet, Crown
} from 'lucide-react'
import MatrixSkeleton from './MatrixSkeleton'

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

interface Cell {
  _id?: string
  status: 'paid' | 'pending' | 'none' | 'na'
  amount: number
  fine: number
  total: number
  receiptNo?: string
  paidAt?: string
}
interface Row {
  _id: string
  name: string
  phone: string
  isCaptain?: boolean
  cells: Cell[]
  paidMonths: number
  paidTotal: number
}
interface Summary {
  collected: number
  outstanding: number
  fullyPaid: number
  totalPaidCells: number
  playerCount: number
}
interface MatrixData {
  year: number
  players: Row[]
  monthTotals: number[]
  grandTotal: number
  applicableMonths: number
  summary: Summary
  settings: { monthlyFee: number; dailyFine: number; dueDate: number }
  currentMonth: number
  currentYear: number
}

function CellModal({
  row, monthIndex, cell, year, onClose, onMarkPaid, onUndo, working,
}: {
  row: Row
  monthIndex: number
  cell: Cell
  year: number
  onClose: () => void
  onMarkPaid: () => void
  onUndo: () => void
  working: boolean
}) {
  const isPaid = cell.status === 'paid'
  const isLate = cell.status === 'pending' && cell.fine > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-[28px] shadow-2xl overflow-hidden animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className={`px-6 py-4 flex items-center justify-between ${isPaid ? 'bubble-green' : isLate ? 'bg-red-500 text-white' : 'bubble-yellow'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm font-black flex-shrink-0 ${isLate ? 'bg-white/20 text-white' : 'bg-slate-950 text-white'}`}>
              {row.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className={`font-black truncate ${isLate ? 'text-white' : 'text-slate-950'}`}>{row.name}</p>
              <p className={`text-xs font-bold ${isLate ? 'text-white/80' : 'text-slate-900/75'}`}>{MONTHS_LONG[monthIndex]} {year}</p>
            </div>
          </div>
          <button onClick={onClose} className={`w-8 h-8 flex items-center justify-center rounded-full bg-black/10 hover:bg-black/20 flex-shrink-0 ${isLate ? 'text-white' : 'text-slate-950'}`}>
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex items-center justify-center">
            {isPaid
              ? <span className="badge-paid text-sm px-4 py-1.5"><CheckCircle2 size={13} /> Paid</span>
              : isLate
              ? <span className="badge-late text-sm px-4 py-1.5"><AlertCircle size={13} /> Late — fine accruing</span>
              : <span className="badge-pending text-sm px-4 py-1.5"><Clock size={13} /> Unpaid</span>}
          </div>

          <div className="bg-[#eff3f9] rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 font-semibold">Monthly Fee</span>
              <span className="text-slate-900 font-bold">₹{cell.amount}</span>
            </div>
            {cell.fine > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 font-semibold">Late Fine</span>
                <span className="text-red-600 font-bold">+₹{cell.fine}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
              <span className="text-sm font-black text-slate-900">Total</span>
              <span className="text-xl font-black text-emerald-600">₹{cell.total}</span>
            </div>
          </div>

          {isPaid && cell.receiptNo && (
            <div className="flex items-center justify-between text-xs bg-[#f8fafd] border border-slate-200 rounded-2xl px-3 py-2">
              <span className="text-slate-500 font-mono font-bold">{cell.receiptNo}</span>
              {cell.paidAt && <span className="text-slate-500 font-semibold">{new Date(cell.paidAt).toLocaleDateString('en-IN')}</span>}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            {isPaid ? (
              <>
                {cell._id && (
                  <Link href={`/receipt/${cell._id}`}
                    className="btn-ghost flex-1 flex items-center justify-center gap-2 text-sm">
                    <FileText size={15} /> Receipt
                  </Link>
                )}
                <button onClick={onUndo} disabled={working}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-full text-sm font-bold transition-all">
                  {working ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />} Undo
                </button>
              </>
            ) : (
              <button onClick={onMarkPaid} disabled={working}
                className="btn-green flex-1 flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-50">
                {working ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Mark as Paid
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatPill({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <div className="card p-4 md:p-5 relative overflow-hidden group">
      <div className="flex items-center gap-3 relative z-10">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-xl md:text-2xl font-black text-slate-900 tracking-tight truncate">{value}</p>
          <p className="text-[11px] text-slate-500 font-bold truncate">{label}</p>
        </div>
      </div>
    </div>
  )
}

export default function MatrixClient({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const nowYear = new Date().getFullYear()
  const [year, setYear] = useState(nowYear)
  const [data, setData] = useState<MatrixData | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<{ rowIdx: number; monthIdx: number } | null>(null)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')

  const fetchMatrix = useCallback(async (y: number) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/payments/matrix?year=${y}`)
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Failed to load matrix')
      setData(d)
    } catch (e: any) {
      setError(e.message || 'Failed to load')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMatrix(year) }, [year, fetchMatrix])

  const filteredPlayers = useMemo(() => {
    if (!data) return []
    const q = search.trim().toLowerCase()
    if (!q) return data.players
    return data.players.filter(p => p.name.toLowerCase().includes(q) || p.phone.includes(q))
  }, [data, search])

  const summary: Summary = data?.summary ?? { collected: 0, outstanding: 0, fullyPaid: 0, totalPaidCells: 0, playerCount: 0 }

  async function markPaid(row: Row, monthIdx: number) {
    setWorking(true)
    setError('')
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: row._id, month: monthIdx + 1, year }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error || `Failed (${res.status})`)
      await fetchMatrix(year)
      setSelected(null)
    } catch (e: any) {
      setError(e.message || 'Failed to mark paid')
    } finally {
      setWorking(false)
    }
  }

  async function undoPaid(cell: Cell) {
    if (!cell._id) return
    setWorking(true)
    setError('')
    try {
      const res = await fetch(`/api/payments/${cell._id}`, { method: 'DELETE' })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error || `Failed (${res.status})`)
      await fetchMatrix(year)
      setSelected(null)
    } catch (e: any) {
      setError(e.message || 'Failed to undo')
    } finally {
      setWorking(false)
    }
  }

  const activeRow = selected ? filteredPlayers[selected.rowIdx] : null
  const activeCell = activeRow && selected ? activeRow.cells[selected.monthIdx] : null

  return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#0066ff] bg-blue-100 px-3 py-0.5 rounded-full">
                <Grid3x3 size={11} /> Payment Matrix
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Fee Grid <span className="text-[#0066ff]">{year}</span>
            </h1>
            <p className="text-sm text-slate-500 font-semibold mt-0.5">Every player · every month · tap a cell to manage</p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full p-1.5 shadow-sm">
            <button onClick={() => setYear(y => y - 1)}
              className="w-9 h-9 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-900 hover:bg-[#eef2f8] transition-all">
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-1.5 px-2">
              <CalendarDays size={15} className="text-[#0066ff]" />
              <select value={year} onChange={e => setYear(Number(e.target.value))}
                className="bg-transparent text-slate-900 font-black text-lg focus:outline-none cursor-pointer appearance-none pr-1">
                {[nowYear + 1, nowYear, nowYear - 1, nowYear - 2, nowYear - 3].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <button onClick={() => setYear(y => y + 1)}
              className="w-9 h-9 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-900 hover:bg-[#eef2f8] transition-all">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {loading ? (
          <MatrixSkeleton />
        ) : !data ? (
          <div className="card p-12 text-center text-slate-500 font-bold">No data available for {year}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatPill icon={Wallet}       label={`Collected in ${year}`} value={`₹${summary.collected.toLocaleString('en-IN')}`}   color="bg-emerald-100 text-emerald-600" />
              <StatPill icon={TrendingUp}   label="Outstanding dues"       value={`₹${summary.outstanding.toLocaleString('en-IN')}`} color="bg-red-100 text-red-600" />
              <StatPill icon={Sparkles}     label="Fully paid up"          value={`${summary.fullyPaid}/${data.players.length}`}     color="bg-blue-100 text-[#0066ff]" />
              <StatPill icon={CheckCircle2} label="Payments recorded"      value={String(summary.totalPaidCells)}                    color="bg-amber-100 text-amber-600" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input-field pl-10 text-sm py-2.5" placeholder="Search player..."
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-600 flex-wrap">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Paid</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400" /> Unpaid</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> Late</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-slate-300" /> Upcoming</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-slate-100 border border-slate-300" /> N/A</span>
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="overflow-x-auto matrix-scroll">
                <table className="w-full border-separate border-spacing-0">
                  <thead>
                    <tr>
                      <th className="matrix-sticky-col matrix-corner text-left px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider z-20 border-b border-slate-100">
                        Player
                      </th>
                      {MONTHS_SHORT.map((m, i) => {
                        const isCurrent = data.year === data.currentYear && i + 1 === data.currentMonth
                        return (
                          <th key={m} className={`px-1 py-3 text-center text-[11px] font-extrabold uppercase tracking-wider min-w-[52px] border-b border-slate-100 ${isCurrent ? 'text-[#0066ff] bg-blue-50' : 'text-slate-400'}`}>
                            {m}
                          </th>
                        )
                      })}
                      <th className="px-3 py-3 text-center text-[11px] font-extrabold text-slate-500 uppercase tracking-wider min-w-[70px] bg-[#f8fafd] border-b border-slate-100">Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPlayers.length === 0 ? (
                      <tr>
                        <td colSpan={14} className="text-center py-16 text-slate-400 font-bold">
                          <Users size={28} className="mx-auto mb-2 text-slate-300" />
                          No players match “{search}”
                        </td>
                      </tr>
                    ) : filteredPlayers.map((row, rowIdx) => (
                      <tr key={row._id} className="group">
                        <td className="matrix-sticky-col px-4 py-2 z-10 border-b border-slate-50">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#ff7024] to-[#ff4f00] flex items-center justify-center text-[11px] font-black text-white flex-shrink-0">
                              {row.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-extrabold text-slate-900 truncate max-w-[120px] flex items-center gap-1">
                                {row.name}
                                {row.isCaptain && <Crown size={11} className="text-amber-500 fill-amber-400 flex-shrink-0" />}
                              </p>
                              <p className="text-[10px] text-slate-400 font-semibold">{row.paidMonths}/{data.applicableMonths} paid</p>
                            </div>
                          </div>
                        </td>

                        {row.cells.map((cell, monthIdx) => {
                          if (cell.status === 'na') {
                            return (
                              <td key={monthIdx} className="p-0.5 text-center border-b border-slate-50">
                                <div className="matrix-cell !cursor-default bg-slate-100 text-slate-400"
                                  title={`${MONTHS_LONG[monthIdx]} ${year} · No fee (structure started July 2026)`}>
                                  –
                                </div>
                              </td>
                            )
                          }

                          const base = 'matrix-cell'
                          let cls = 'bg-[#f1f5f9] text-slate-400 hover:bg-slate-200'
                          let content: React.ReactNode = '·'
                          if (cell.status === 'paid') {
                            cls = 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 ring-1 ring-inset ring-emerald-200'
                            content = <CheckCircle2 size={14} className="mx-auto" />
                          } else if (cell.status === 'pending') {
                            if (cell.fine > 0) {
                              cls = 'bg-red-100 text-red-700 hover:bg-red-200 ring-1 ring-inset ring-red-200'
                              content = <span className="text-[10px] font-black">₹{cell.total}</span>
                            } else {
                              cls = 'bg-amber-100 text-amber-700 hover:bg-amber-200 ring-1 ring-inset ring-amber-200'
                              content = <Clock size={13} className="mx-auto" />
                            }
                          }
                          return (
                            <td key={monthIdx} className="p-0.5 text-center border-b border-slate-50">
                              <button
                                onClick={() => setSelected({ rowIdx, monthIdx })}
                                className={`${base} ${cls}`}
                                title={`${row.name} · ${MONTHS_LONG[monthIdx]} ${year} · ${cell.status === 'paid' ? 'Paid ₹' + cell.total : cell.status === 'pending' ? 'Unpaid ₹' + cell.total : 'Upcoming'}`}
                              >
                                {content}
                              </button>
                            </td>
                          )
                        })}

                        <td className="px-3 py-2 text-center bg-[#f8fafd] border-b border-slate-50">
                          <span className="text-[13px] font-black text-emerald-600">₹{row.paidTotal.toLocaleString('en-IN')}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  {filteredPlayers.length > 0 && (
                    <tfoot>
                      <tr className="bg-[#f8fafd]">
                        <td className="matrix-sticky-col matrix-corner px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider z-20 border-t border-slate-100">
                          Collected
                        </td>
                        {data.monthTotals.map((t, i) => (
                          <td key={i} className="px-1 py-3 text-center border-t border-slate-100">
                            <span className={`text-[11px] font-extrabold ${t > 0 ? 'text-emerald-600' : 'text-slate-300'}`}>
                              {t > 0 ? `₹${t}` : '—'}
                            </span>
                          </td>
                        ))}
                        <td className="px-3 py-3 text-center bg-emerald-50 border-t border-slate-100">
                          <span className="text-[13px] font-black text-emerald-700">₹{data.grandTotal.toLocaleString('en-IN')}</span>
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            <p className="text-center text-xs font-semibold text-slate-400">
              Showing {filteredPlayers.length} of {data.players.length} players · ₹{data.settings.monthlyFee}/month · Fine ₹{data.settings.dailyFine}/day after the {data.settings.dueDate}th
            </p>
          </>
        )}
      </div>

      {selected && activeRow && activeCell && (
        <CellModal
          row={activeRow}
          monthIndex={selected.monthIdx}
          cell={activeCell}
          year={year}
          working={working}
          onClose={() => { if (!working) setSelected(null) }}
          onMarkPaid={() => markPaid(activeRow, selected.monthIdx)}
          onUndo={() => undoPaid(activeCell)}
        />
      )}
    </AdminLayout>
  )
}
