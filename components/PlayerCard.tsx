'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import {
  X, Crown, Shield, CircleDot, Pencil, ChevronRight,
  CheckCircle2, Clock, AlertCircle, IndianRupee, Phone, Calendar
} from 'lucide-react'
import { battingLabel, bowlingLabel } from '@/lib/playerMeta'

export interface PlayerCardData {
  _id: string
  name: string
  phone?: string
  email?: string
  role?: string
  battingStyle?: string
  bowlingArm?: string
  bowlingType?: string
  jerseyNumber?: number
  isCaptain?: boolean
  joiningDate?: string
  payment?: {
    status: 'paid' | 'pending' | 'partial'
    total: number
    fine: number
    amount: number
    paidAt?: string
    receiptNo?: string
  }
}

const roleAccent: Record<string, string> = {
  'Batsman':       'from-[#16c653] to-[#0d943c]',
  'Bowler':        'from-[#1b7cff] to-[#0052ff]',
  'All-rounder':   'from-[#ff7024] to-[#ff4d00]',
  'Wicket-keeper': 'from-[#ffc700] to-[#f59e0b]',
}

export default function PlayerCard({
  player, showFees = false, canEdit = false, onClose, onEdit,
}: {
  player: PlayerCardData
  showFees?: boolean
  canEdit?: boolean
  onClose: () => void
  onEdit?: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  const batting = battingLabel(player.battingStyle)
  const bowling = bowlingLabel(player.bowlingArm, player.bowlingType)
  const hasProfile = player.role || batting || bowling
  const accent = roleAccent[player.role || ''] || 'from-[#0f172a] to-[#334155]'
  const isKeeper = player.role === 'Wicket-keeper'
  const isPaid = player.payment?.status === 'paid'
  const isLate = player.payment && !isPaid && player.payment.fine > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-[30px] shadow-[0_28px_60px_-15px_rgba(15,23,42,0.28)] overflow-hidden animate-slide-up" onClick={(e) => e.stopPropagation()}>
        {/* Vibrant Sport Bubble Banner */}
        <div className={`relative px-6 pt-6 pb-5 bg-gradient-to-br ${accent}`}>
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/20 blur-xl" />
          <div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-white/15" />
          <button onClick={onClose}
            className={`absolute top-3.5 right-3.5 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/15 hover:bg-black/25 transition-colors ${isKeeper ? 'text-slate-900' : 'text-white'}`}>
            <X size={16} />
          </button>

          <div className="relative z-10 flex items-center gap-4">
            <div className="relative">
              <div className={`w-16 h-16 rounded-2xl bg-white/25 backdrop-blur-sm border border-white/40 flex items-center justify-center text-2xl font-black shadow-lg ${isKeeper ? 'text-slate-900' : 'text-white'}`}>
                {player.jerseyNumber != null ? player.jerseyNumber : player.name.charAt(0).toUpperCase()}
              </div>
              {player.isCaptain && (
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#ffc700] flex items-center justify-center shadow-lg ring-2 ring-white" title="Team Captain">
                  <Crown size={14} className="text-slate-900 fill-slate-900" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className={`text-xl font-black truncate ${isKeeper ? 'text-slate-900' : 'text-white'}`}>{player.name}</h2>
                {player.isCaptain && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-slate-900 bg-[#ffc700] px-2.5 py-0.5 rounded-full shadow-sm">
                    <Crown size={10} className="fill-slate-900" /> CAPTAIN
                  </span>
                )}
              </div>
              {player.role
                ? <p className={`text-sm font-bold mt-0.5 ${isKeeper ? 'text-slate-800' : 'text-white/90'}`}>{player.role}</p>
                : <p className={`text-sm mt-0.5 ${isKeeper ? 'text-slate-700' : 'text-white/75'}`}>Role not set</p>}
            </div>
          </div>
        </div>

        {/* Speciality tiles */}
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#eff3f9] rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Shield size={12} className="text-[#16c653]" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Batting</span>
              </div>
              <p className={`text-sm font-extrabold ${batting ? 'text-slate-900' : 'text-slate-400'}`}>
                {batting || 'Not set'}
              </p>
              {player.battingStyle && <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{player.battingStyle}</p>}
            </div>

            <div className="bg-[#eff3f9] rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1.5">
                <CircleDot size={12} className="text-[#0066ff]" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bowling</span>
              </div>
              <p className={`text-sm font-extrabold ${bowling ? 'text-slate-900' : 'text-slate-400'}`}>
                {bowling || "Doesn't bowl"}
              </p>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            {player.phone && <span className="flex items-center gap-1.5"><Phone size={12} className="text-[#ff5e14]" />{player.phone}</span>}
            {player.joiningDate && (
              <span className="flex items-center gap-1.5">
                <Calendar size={12} className="text-[#0066ff]" />
                Joined {new Date(player.joiningDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
              </span>
            )}
          </div>

          {/* Fees — admin only */}
          {showFees && player.payment && (
            <div className="bg-[#eff3f9] rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IndianRupee size={14} className="text-slate-500" />
                  <span className="text-sm font-bold text-slate-800">This month</span>
                </div>
                {isPaid
                  ? <span className="badge-paid"><CheckCircle2 size={11} /> Paid</span>
                  : isLate
                  ? <span className="badge-late"><AlertCircle size={11} /> Late</span>
                  : <span className="badge-pending"><Clock size={11} /> Pending</span>}
              </div>
              <div className="flex items-end justify-between mt-3">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">{isPaid ? 'Paid amount' : 'Amount due'}</p>
                  <p className={`text-2xl font-black ${isPaid ? 'text-emerald-600' : isLate ? 'text-red-600' : 'text-amber-600'}`}>
                    ₹{player.payment.total}
                  </p>
                </div>
                {player.payment.fine > 0 && (
                  <p className="text-xs font-bold text-red-600 mb-1">incl. ₹{player.payment.fine} fine</p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <Link href={`/player/${player._id}`}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 btn-ghost text-sm">
              Full profile <ChevronRight size={14} />
            </Link>
            {canEdit && (
              <button onClick={onEdit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 btn-primary text-sm">
                <Pencil size={14} /> Edit profile
              </button>
            )}
          </div>

          {canEdit && !hasProfile && (
            <p className="text-center text-[11px] text-slate-500">
              This player has no speciality set yet — tap <span className="text-[#ff5e14] font-bold">Edit profile</span> to add it.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
