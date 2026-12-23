'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Search, QrCode, CheckCircle2, Clock,
  Star, Camera, ArrowRight, Shield, Users, IndianRupee,
  Crown, Wallet, BarChart3, Menu, X, Loader2, ChevronsRight
} from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'
import PlayerCard from '@/components/PlayerCard'

interface PlayerRow {
  _id: string
  name: string
  phone?: string
  role?: string
  battingStyle?: string
  bowlingArm?: string
  bowlingType?: string
  jerseyNumber?: number
  isCaptain?: boolean
  creditBalance?: number
  dueBalance?: number
  advanceMonths?: number
  creditRemainder?: number
  paidMonthsCount?: number
  payment: {
    _id?: string
    status: 'paid' | 'pending' | 'partial'
    fine: number
    amount: number
    total: number
    receiptNo?: string
    paidAt?: string
    adminId?: { name: string } | string
  }
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function getLastPaidMonth(paidAt?: string): string {
  if (!paidAt) return '—'
  const d = new Date(paidAt)
  return `${MONTH_NAMES[d.getMonth() + 1]} ${d.getFullYear()}`
}

export default function HomePage() {
  const [players, setPlayers] = useState<PlayerRow[]>([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [settings, setSettings]   = useState({ monthlyFee: 30 })
  const [cardPlayer, setCardPlayer] = useState<PlayerRow | null>(null)
  const [menuOpen, setMenuOpen]     = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)

  const now   = new Date()
  const month = now.getMonth() + 1
  const year  = now.getFullYear()

  const fetchPlayers = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res  = await fetch(
        `/api/players?search=${encodeURIComponent(search)}&month=${month}&year=${year}`,
        { next: { revalidate: 30 } }
      )
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || `Failed to load players (${res.status})`)
      setPlayers(data.players || [])
      if (data.settings) setSettings(data.settings)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load players')
    } finally {
      setLoading(false)
    }
  }, [search, month, year])

  useEffect(() => {
    fetchPlayers()
  }, [fetchPlayers])

  useEffect(() => {
    if (!loading) {
      setLoadingProgress(100)
      const reset = window.setTimeout(() => setLoadingProgress(0), 350)
      return () => window.clearTimeout(reset)
    }

    setLoadingProgress(12)
    const id = window.setInterval(() => {
      setLoadingProgress(curr => (curr >= 88 ? 88 : Math.min(88, curr + Math.max(2, Math.round((88 - curr) / 6)))))
    }, 160)

    return () => window.clearInterval(id)
  }, [loading])

  useEffect(() => {
    const onFocus = () => fetchPlayers()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchPlayers])

  const paid    = players.filter(p => p.payment.status === 'paid').length
  const pending = players.filter(p => p.payment.status !== 'paid').length
  const paidPct = players.length > 0 ? Math.round((paid / players.length) * 100) : 0

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg">
      <div className="sticky top-0 z-40 h-1.5 w-full bg-white/70 backdrop-blur-xl">
        <div
          className="h-full bg-gradient-to-r from-[#ff5e14] via-[#ffc700] to-[#16c653] transition-all duration-200 ease-out rounded-r-full"
          style={{ width: `${loadingProgress}%` }}
        />
      </div>

      {/* ── Top Nav ─────────────────────────────────────────────────── */}
      <header className="bg-white/90 border-b border-slate-200/70 sticky top-0 z-30 backdrop-blur-xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-orange-100 shadow-sm flex-shrink-0">
              <Image src="/goc-logo.png" alt="GOC" width={40} height={40} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-black text-base text-slate-900 tracking-tight leading-none">G.O.C</p>
              <p className="text-[11px] text-[#ff5e14] font-bold hidden sm:block mt-0.5">
                {MONTH_NAMES[month]} {year} · Gods of Cricket
              </p>
            </div>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            <Link href="/stats"       className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-[#0066ff] hover:bg-blue-100 rounded-full text-xs font-bold transition-all"><BarChart3 size={13} /> Stats</Link>
            <Link href="/fund"        className="flex items-center gap-1.5 px-3.5 py-2 bg-orange-50 text-[#ff5e14] hover:bg-orange-100 rounded-full text-xs font-bold transition-all"><Wallet size={13} /> Spending</Link>
            <Link href="/fund-income" className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-full text-xs font-bold transition-all"><IndianRupee size={13} /> Income</Link>
            <Link href="/gallery"     className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-full text-xs font-bold transition-all"><Star size={13} className="fill-amber-400 text-amber-500" /> Memories</Link>
            <Link href="/qr"          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#eef2f8] text-slate-700 hover:bg-slate-200 rounded-full text-xs font-bold transition-all"><QrCode size={13} /> Pay</Link>
            <Link href="/login"       className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition-all shadow-md"><Shield size={13} /> Admin</Link>
          </div>

          {/* Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <Link href="/qr"    className="flex items-center gap-1 px-3 py-1.5 bg-[#eef2f8] text-slate-800 rounded-full text-xs font-bold"><QrCode size={12} /> Pay</Link>
            <Link href="/login" className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white rounded-full text-xs font-bold"><Shield size={12} /> Admin</Link>
            <button onClick={() => setMenuOpen(o => !o)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors"
              aria-label="Toggle menu">
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-2">
            <Link href="/stats"       onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-50 text-[#0066ff] text-sm font-bold"><BarChart3 size={16} /> GOC Stats</Link>
            <Link href="/fund"        onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-orange-50 text-[#ff5e14] text-sm font-bold"><Wallet size={16} /> Fund Spending</Link>
            <Link href="/fund-income" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-50 text-emerald-700 text-sm font-bold"><IndianRupee size={16} /> Fund Income</Link>
            <Link href="/gallery"     onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 text-amber-700 text-sm font-bold"><Star size={16} className="fill-amber-400 text-amber-500" /> GOC Memories</Link>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {loading && (
          <div className="flex items-center justify-between gap-3 rounded-full border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#ff5e14] shadow-sm">
            <div className="flex items-center gap-2">
              <Loader2 size={15} className="animate-spin" />
              <span>Loading squad &amp; season data</span>
            </div>
            <span className="text-xs font-black bg-orange-100 text-[#ff5e14] px-2.5 py-0.5 rounded-full">{loadingProgress}%</span>
          </div>
        )}

        {/* Neo-Bubble Sports Cricket Hero */}
        <div className="relative overflow-hidden rounded-[30px] bg-white border border-slate-200/70 shadow-card p-5 sm:p-7">
          {/* Playful sports bubbles (matching reference illustration palette) */}
          <div className="absolute -right-8 -top-10 w-44 h-44 rounded-full bg-[#ffc700]/25 blur-sm pointer-events-none" />
          <div className="absolute right-24 -bottom-10 w-36 h-36 rounded-full bg-[#63e626]/20 pointer-events-none" />
          <div className="absolute -left-10 -bottom-12 w-36 h-36 rounded-full bg-[#ff5e14]/15 pointer-events-none" />
          <div className="absolute top-5 right-1/3 w-3 h-3 rounded-full bg-[#0066ff]/40 pointer-events-none" />
          <div className="absolute bottom-5 left-1/3 w-2.5 h-2.5 rounded-full bg-[#ff5e14]/50 pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl overflow-hidden border-2 border-orange-100 shadow-lg flex-shrink-0 hidden sm:block">
                <Image src="/goc-logo.png" alt="GOC" width={64} height={64} className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Gods of Cricket · Live
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {MONTH_NAMES[month]} {year}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">
                  Monthly cricket turf fee — <span className="text-[#ff5e14] font-extrabold">₹{settings.monthlyFee}/month</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {/* Mini ring badge */}
              <div className="flex items-center gap-2.5 bg-[#eff3f9] px-3.5 py-2 rounded-2xl">
                <div className="relative w-10 h-10">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#dbe3ef" strokeWidth="3.5" />
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#16c653" strokeWidth="3.5"
                      strokeDasharray={`${paidPct * 88 / 100} 88`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-900">{paidPct}%</span>
                </div>
                <div className="pr-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Paid</p>
                  <p className="text-sm font-black text-slate-900">{paid}/{players.length}</p>
                </div>
              </div>

              {/* Signature Yellow + Ink Black Pill CTA */}
              <Link href="/qr"
                className="inline-flex items-center bg-slate-950 rounded-full p-1 pr-3.5 gap-2.5 shadow-lg hover:scale-[1.02] active:scale-95 transition-all group">
                <span className="bg-[#ffc700] text-slate-950 font-black text-xs sm:text-sm px-4 py-2 rounded-full flex items-center gap-1.5">
                  <QrCode size={14} /> Pay Now
                </span>
                <ChevronsRight size={16} className="text-white group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bento Bubble Stat Pills */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bubble-blue rounded-[24px] p-4 flex items-center gap-3 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-white/15" />
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Users size={18} className="text-white" />
            </div>
            <div className="relative z-10">
              <p className="text-2xl font-black text-white leading-none">{players.length}</p>
              <p className="text-[11px] text-white/85 font-bold mt-1">Total Players</p>
            </div>
          </div>

          <div className="bubble-green rounded-[24px] p-4 flex items-center gap-3 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-white/25" />
            <div className="w-10 h-10 rounded-2xl bg-white/35 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={18} className="text-emerald-950" />
            </div>
            <div className="relative z-10">
              <p className="text-2xl font-black text-emerald-950 leading-none">{paid}</p>
              <p className="text-[11px] text-emerald-950/80 font-bold mt-1">Paid</p>
            </div>
          </div>

          <div className="bubble-orange rounded-[24px] p-4 flex items-center gap-3 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-white/15" />
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Clock size={18} className="text-white" />
            </div>
            <div className="relative z-10">
              <p className="text-2xl font-black text-white leading-none">{pending}</p>
              <p className="text-[11px] text-white/85 font-bold mt-1">Pending</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full bg-white border border-slate-200/80 text-slate-900 placeholder-slate-400 rounded-full px-5 py-3.5 pl-11 shadow-sm focus:outline-none focus:border-[#ff5e14] focus:ring-4 focus:ring-orange-500/15 transition-all text-sm font-semibold"
            placeholder="Search player name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Players Table */}
        <div className="card overflow-hidden">
          {loadError && !loading && (
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-red-100 bg-red-50">
              <p className="text-sm font-bold text-red-600">{loadError}</p>
              <button onClick={fetchPlayers} className="px-4 py-2 rounded-full text-xs font-bold bg-red-600 text-white hover:bg-red-500">Retry</button>
            </div>
          )}

          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 bg-[#f8fafd]">
            <Shield size={13} className="text-[#16c653] flex-shrink-0" />
            <p className="text-xs text-slate-500 font-semibold">
              Public read-only view ·&nbsp;
              <Link href="/login" className="text-[#ff5e14] hover:underline font-bold underline-offset-2">Admin login</Link>
              &nbsp;to manage payments
            </p>
          </div>

          {/* Desktop header */}
          <div className="hidden md:grid md:grid-cols-[2fr_110px_160px_150px_140px_130px] gap-3 px-5 py-3 border-b border-slate-100 bg-[#f8fafd]">
            {['Player', 'Status', 'Advance / Credit', 'Last Paid Month', 'Last Payment Date', 'Marked By'].map(h => (
              <span key={h} className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{h}</span>
            ))}
          </div>

          {loading ? (
            <div className="divide-y divide-slate-100">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl skeleton flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 rounded-full skeleton w-1/3" />
                    <div className="h-2.5 rounded-full skeleton w-1/4" />
                  </div>
                  <div className="h-7 rounded-full skeleton w-20" />
                </div>
              ))}
            </div>
          ) : players.length === 0 ? (
            <div className="py-16 text-center">
              <Users size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-bold">No players found</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {players.map((player, idx) => {
                const isPaid    = player.payment.status === 'paid'
                const isPartial = player.payment.status === 'partial'

                const markedBy = (() => {
                  const a = player.payment.adminId
                  if (!a) return '—'
                  if (typeof a === 'object' && 'name' in a) return (a as { name: string }).name
                  return '—'
                })()

                const avatarBg = isPaid
                  ? 'from-[#22c55e] to-[#16a34a]'
                  : isPartial
                  ? 'from-[#1b7cff] to-[#0055ff]'
                  : 'from-[#ff7024] to-[#ff4f00]'

                return (
                  <div key={player._id}
                    onClick={() => setCardPlayer(player)}
                    className={`group cursor-pointer transition-colors duration-150 ${isPaid ? 'hover:bg-emerald-50/50' : 'hover:bg-orange-50/40'}`}>

                    {/* Mobile */}
                    <div className="md:hidden px-4 py-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black text-white bg-gradient-to-br ${avatarBg} shadow-sm flex-shrink-0`}>
                            {player.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                              {player.name}
                              {player.isCaptain && <Crown size={12} className="text-amber-500 fill-amber-400" />}
                            </p>
                            <p className="text-[11px] text-slate-400 font-semibold">#{idx + 1}</p>
                          </div>
                        </div>
                        {isPaid
                          ? <span className="badge-paid"><CheckCircle2 size={11} />Paid</span>
                          : isPartial
                          ? <span className="badge-pending"><IndianRupee size={11} />Partial</span>
                          : <span className="badge-pending"><Clock size={11} />Pending</span>}
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                        <span>{getLastPaidMonth(player.payment.paidAt)}</span>
                        {markedBy !== '—' && <span className="text-emerald-600 font-bold">by {markedBy}</span>}
                      </div>
                      {((player.advanceMonths ?? 0) > 0 || (player.creditRemainder ?? 0) > 0) && (
                        <div className="flex items-center gap-2 flex-wrap text-[11px]">
                          {(player.advanceMonths ?? 0) > 0 && (
                            <span className="text-[#0066ff] font-bold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                              {player.advanceMonths} mo advance
                            </span>
                          )}
                          {(player.creditRemainder ?? 0) > 0 && (
                            <span className="text-[#0066ff] font-bold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                              +₹{player.creditRemainder} credit
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Desktop */}
                    <div className="hidden md:grid md:grid-cols-[2fr_110px_160px_150px_140px_130px] gap-3 px-5 py-3.5 items-center">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black text-white bg-gradient-to-br ${avatarBg} shadow-sm flex-shrink-0`}>
                          {player.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5 group-hover:text-[#ff5e14] transition-colors">
                            {player.name}
                            {player.isCaptain && <Crown size={12} className="text-amber-500 fill-amber-400 flex-shrink-0" />}
                          </p>
                          <p className="text-[11px] text-slate-400 font-semibold">#{idx + 1}</p>
                        </div>
                      </div>

                      <div>
                        {isPaid
                          ? <span className="badge-paid"><CheckCircle2 size={10} />Paid</span>
                          : isPartial
                          ? <span className="badge-pending"><IndianRupee size={10} />Partial</span>
                          : <span className="badge-pending"><Clock size={10} />Pending</span>}
                      </div>

                      <div className="text-xs space-y-0.5">
                        {(player.advanceMonths ?? 0) > 0 && (
                          <p className="text-[#0066ff] font-bold">{player.advanceMonths} mo advance</p>
                        )}
                        {(player.creditRemainder ?? 0) > 0 && (
                          <p className="text-blue-500 font-semibold">+₹{player.creditRemainder} credit</p>
                        )}
                        {!(player.advanceMonths ?? 0) && !(player.creditRemainder ?? 0) && (
                          <p className="text-slate-300">—</p>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-700">
                        {isPaid ? getLastPaidMonth(player.payment.paidAt) : '—'}
                      </p>

                      <p className="text-xs font-medium text-slate-500">{formatDate(player.payment.paidAt)}</p>

                      <p className={`text-xs font-bold truncate ${markedBy !== '—' ? 'text-emerald-600' : 'text-slate-300'}`}>
                        {markedBy}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && players.length > 0 && (
            <div className="px-5 py-3 border-t border-slate-100 bg-[#f8fafd] flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">{players.length} players · {paid} paid · {pending} pending</p>
              <p className="text-xs font-bold text-slate-500">₹{settings.monthlyFee}/month</p>
            </div>
          )}
        </div>

        {/* Bottom Bento Teaser Bubbles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/gallery"
            className="flex items-center justify-between w-full p-5 bubble-yellow rounded-[26px] hover:scale-[1.01] transition-all group">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-slate-950 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <Camera size={18} className="text-[#ffc700]" />
              </div>
              <div>
                <p className="text-base font-black text-slate-950">GOC Memories</p>
                <p className="text-xs text-slate-900/75 font-semibold">Browse the cricket photo gallery</p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center text-white group-hover:translate-x-0.5 transition-transform">
              <ArrowRight size={15} />
            </div>
          </Link>

          <Link href="/fund"
            className="flex items-center justify-between w-full p-5 card card-hover rounded-[26px] group">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Wallet size={18} className="text-[#ff5e14]" />
              </div>
              <div>
                <p className="text-base font-black text-slate-900">Fund Spending</p>
                <p className="text-xs text-slate-500 font-semibold">See how the collected fund is being used</p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center text-[#ff5e14] group-hover:translate-x-0.5 transition-transform">
              <ArrowRight size={15} />
            </div>
          </Link>
        </div>

        <p className="text-center text-xs font-semibold text-slate-400 pb-2">GOC · Gali Online Cricket · {year} · Read-only public view</p>
      </div>

      {cardPlayer && (
        <PlayerCard player={cardPlayer} onClose={() => setCardPlayer(null)} />
      )}
    </div>
  )
}
