'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import { ArrowLeft, Clock, Phone, Mail, Calendar, Crown, Shield, CircleDot, Pencil, IndianRupee, ChevronDown, ChevronUp } from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'
import { battingLabel, bowlingLabel } from '@/lib/playerMeta'
import PlayerProfileEditModal from '@/components/PlayerProfileEditModal'

interface MonthRecord {
  month: number; year: number; status: string
  amountApplied: number; receiptNo?: string
}
interface TransactionEntry {
  sourcePaymentId: string; paidAt?: string; paidAmount: number; adminName: string
  months: MonthRecord[]
  creditGenerated?: number
}
interface PaymentRecord {
  _id: string; month: number; year: number; amount: number; fine: number; total: number
  status: 'paid' | 'pending' | 'partial'; receiptNo?: string; paidAt?: string; adminId?: { name: string }
}
interface Player {
  _id: string; name: string; phone: string; email?: string; joiningDate: string; active: boolean
  role?: string; battingStyle?: string; bowlingArm?: string; bowlingType?: string; jerseyNumber?: number; isCaptain?: boolean
}

function formatDate(s?: string) {
  if (!s) return '—'
  return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function TxnCard({ txn }: { txn: TransactionEntry }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[#f8fafd] transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0">
            <IndianRupee size={14} className="text-emerald-600" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black text-slate-900">₹{txn.paidAmount} paid</p>
            <p className="text-[11px] text-slate-500 font-semibold">{formatDate(txn.paidAt)} · by {txn.adminName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {txn.creditGenerated && (
            <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-full px-2.5 py-0.5">
              <span className="text-[10px] font-extrabold text-[#0066ff]">+₹{txn.creditGenerated} Credit</span>
            </div>
          )}
          <span className="text-xs font-bold text-slate-500">{txn.months.length} month{txn.months.length !== 1 ? 's' : ''}</span>
          {open ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-3.5 space-y-2 border-t border-slate-100 pt-3 bg-[#f8fafd]">
          {txn.months.map((m, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-bold">{MONTH_NAMES[m.month]} {m.year}</span>
              <div className="flex items-center gap-3">
                {m.status === 'paid'
                  ? <span className="text-emerald-600 font-extrabold">✓ ₹{m.amountApplied} — Paid</span>
                  : <span className="text-amber-600 font-bold">₹{m.amountApplied} — Partial (₹{30 - m.amountApplied} due)</span>}
                {m.receiptNo && <span className="text-slate-400 font-mono text-[10px]">{m.receiptNo}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function PlayerDetailClient({ playerId, adminName, adminEmail }: { playerId: string; adminName: string; adminEmail?: string }) {
  const isSuperAdmin = adminEmail === 'rishigoc@mail.com'
  const [player, setPlayer]   = useState<Player | null>(null)
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [txnHistory, setTxnHistory] = useState<TransactionEntry[]>([])
  const [creditBalance, setCreditBalance] = useState(0)
  const [dueBalance, setDueBalance]       = useState(0)
  const [loading, setLoading]   = useState(true)
  const [editOpen, setEditOpen] = useState(false)

  const fetchPlayer = useCallback(() => {
    fetch(`/api/players/${playerId}`)
      .then(r => r.json())
      .then(d => {
        setPlayer(d.player)
        setPayments(d.payments || [])
        setTxnHistory(d.transactionHistory || [])
        setCreditBalance(d.creditBalance ?? 0)
        setDueBalance(d.dueBalance ?? 0)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [playerId])

  useEffect(() => { fetchPlayer() }, [fetchPlayer])

  if (loading) return (
    <AdminLayout adminName={adminName}>
      <div className="space-y-4 max-w-2xl">
        <div className="h-8 skeleton rounded-full w-1/4" />
        <div className="card p-6 space-y-4">
          <div className="flex gap-4"><div className="w-16 h-16 skeleton rounded-3xl" /><div className="flex-1 space-y-3"><div className="h-5 skeleton rounded-full w-1/2" /><div className="h-3 skeleton rounded-full w-1/3" /></div></div>
        </div>
      </div>
    </AdminLayout>
  )

  if (!player) return (
    <AdminLayout adminName={adminName}>
      <div className="card p-12 text-center max-w-2xl">
        <p className="text-slate-500 font-bold">Player not found</p>
        <Link href="/players" className="btn-primary mt-4 inline-block text-sm">← Back to Players</Link>
      </div>
    </AdminLayout>
  )

  const totalPaid  = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.total, 0)
  const paidMonths = payments.filter(p => p.status === 'paid').length

  return (
    <AdminLayout adminName={adminName}>
      <div className="space-y-5 max-w-2xl">
        <Link href="/players" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors">
          <ArrowLeft size={15} /> Back to Players
        </Link>

        <div className="card p-6 relative">
          {isSuperAdmin && (
            <button onClick={() => setEditOpen(true)}
              className="absolute top-4 right-4 flex items-center gap-1.5 px-3.5 py-1.5 btn-ghost text-xs z-10">
              <Pencil size={13} /> Edit
            </button>
          )}
          <div className="flex items-start gap-5">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 bg-gradient-to-br from-[#22c55e] to-[#16a34a] rounded-3xl flex items-center justify-center text-2xl font-black text-white shadow-bubble-green">
                {player.jerseyNumber != null ? player.jerseyNumber : player.name.charAt(0).toUpperCase()}
              </div>
              {player.isCaptain && (
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#ffc700] flex items-center justify-center shadow-lg ring-2 ring-white">
                  <Crown size={14} className="text-slate-950 fill-slate-950" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black text-slate-900">{player.name}</h1>
                {player.isCaptain && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-slate-950 bg-[#ffc700] px-2.5 py-0.5 rounded-full">
                    <Crown size={10} className="fill-slate-950" /> CAPTAIN
                  </span>
                )}
                {player.role && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#0066ff] border border-blue-200">{player.role}</span>
                )}
              </div>
              <div className="mt-2.5 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Phone size={13} className="text-[#ff5e14]" /> {player.phone || '—'}
                </div>
                {player.email && (
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <Mail size={13} className="text-[#0066ff]" /> {player.email}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Calendar size={13} className="text-emerald-600" />
                  Joined {new Date(player.joiningDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>

          {(player.battingStyle || player.bowlingArm || player.role) && (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="bg-[#eff3f9] rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Shield size={12} className="text-emerald-600" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Batting</span>
                </div>
                <p className={`text-sm font-extrabold ${player.battingStyle ? 'text-slate-900' : 'text-slate-400'}`}>
                  {battingLabel(player.battingStyle) || 'Not set'}
                </p>
              </div>
              <div className="bg-[#eff3f9] rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <CircleDot size={12} className="text-[#0066ff]" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bowling</span>
                </div>
                <p className={`text-sm font-extrabold ${player.bowlingArm ? 'text-slate-900' : 'text-slate-400'}`}>
                  {bowlingLabel(player.bowlingArm, player.bowlingType) || "Doesn't bowl"}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-100">
            <div className="text-center bg-[#eff3f9] rounded-2xl py-3">
              <p className="text-lg font-black text-slate-900">{paidMonths}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Months Paid</p>
            </div>
            <div className="text-center bg-emerald-50 rounded-2xl py-3">
              <p className="text-lg font-black text-emerald-600">₹{totalPaid}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Total Paid</p>
            </div>
            <div className="text-center bg-blue-50 rounded-2xl py-3">
              <p className={`text-lg font-black ${creditBalance > 0 ? 'text-[#0066ff]' : 'text-slate-400'}`}>₹{creditBalance}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Credit</p>
            </div>
            <div className="text-center bg-amber-50 rounded-2xl py-3">
              <p className={`text-lg font-black ${dueBalance > 0 ? 'text-amber-600' : 'text-slate-400'}`}>₹{dueBalance}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Due</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-black text-slate-700 mb-3">Payment History</h2>
          {txnHistory.length === 0 ? (
            <div className="card p-8 text-center text-slate-400 font-semibold text-sm">No payment records yet</div>
          ) : (
            <div className="space-y-3">
              {txnHistory.map(txn => (
                <TxnCard key={txn.sourcePaymentId} txn={txn} />
              ))}
            </div>
          )}
        </div>

        {(creditBalance > 0 || dueBalance > 0) && (
          <div className="card p-4 flex items-center gap-4 flex-wrap">
            {creditBalance > 0 && (
              <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2.5">
                <IndianRupee size={14} className="text-[#0066ff]" />
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Credit Balance</p>
                  <p className="text-lg font-black text-[#0066ff]">₹{creditBalance}</p>
                </div>
              </div>
            )}
            {dueBalance > 0 && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5">
                <Clock size={14} className="text-amber-600" />
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Due Balance</p>
                  <p className="text-lg font-black text-amber-600">₹{dueBalance}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {isSuperAdmin && editOpen && player && (
        <PlayerProfileEditModal
          player={player}
          onClose={() => setEditOpen(false)}
          onSaved={() => { setEditOpen(false); fetchPlayer() }}
        />
      )}
    </AdminLayout>
  )
}
