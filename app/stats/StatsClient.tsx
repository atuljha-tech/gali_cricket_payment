'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft, Users, CheckCircle2, Clock,
  IndianRupee, TrendingUp, TrendingDown, Wallet,
  BarChart3, ArrowRight, RefreshCw, ChevronDown
} from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'

interface StatsData {
  totalPlayers:       number
  paidCount:          number
  pendingCount:       number
  month:              number
  year:               number
  currentMonth:       number
  currentYear:        number
  totalCollection:    number
  totalSpent:         number
  availableBalance:   number
  thisMonthCollection: number
  expectedCollection:  number
  monthSpent:          number
  monthNetBalance:     number
  collectionPct:       number
  playerPaidPct:       number
}

type ViewMode = 'overall' | 'monthly'

function Pill({ label, value, icon: Icon, color }: {
  label: string; value: string | number
  icon: React.ElementType
  color: 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'orange' | 'slate'
}) {
  const styles: Record<string, string> = {
    green:  'bubble-green',
    yellow: 'bubble-yellow',
    red:    'bg-red-500 text-white shadow-[0_14px_30px_-10px_rgba(239,68,68,0.45)]',
    blue:   'bubble-blue',
    purple: 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_14px_30px_-10px_rgba(124,58,237,0.45)]',
    orange: 'bubble-orange',
    slate:  'bg-white border border-slate-200/80 text-slate-900 shadow-card',
  }
  const isLightText = color === 'blue' || color === 'red' || color === 'purple' || color === 'orange'
  const isDarkText = !isLightText
  return (
    <div className={`flex flex-col gap-2 p-4 sm:p-5 rounded-[24px] relative overflow-hidden ${styles[color]}`}>
      <div className="flex items-center gap-2 relative z-10">
        <Icon size={15} className={isDarkText ? 'text-slate-900/75' : 'text-white/90'} />
        <span className={`text-[11px] font-extrabold uppercase tracking-wider ${isDarkText ? 'text-slate-900/75' : 'text-white/85'}`}>{label}</span>
      </div>
      <p className={`text-2xl font-black relative z-10 ${isDarkText ? 'text-slate-950' : 'text-white'}`}>{value}</p>
    </div>
  )
}

function buildMonthOptions(currentYear: number, currentMonth: number) {
  const options: Array<{ label: string; month: number; year: number }> = []
  let y = 2026
  let m = 7
  while (y < currentYear || (y === currentYear && m <= currentMonth)) {
    options.unshift({ label: `${MONTH_NAMES[m]} ${y}`, month: m, year: y })
    m++
    if (m > 12) { m = 1; y++ }
  }
  return options
}

export default function StatsClient() {
  const now = new Date()
  const [viewMode, setViewMode] = useState<ViewMode>('overall')
  const [selMonth, setSelMonth] = useState(now.getMonth() + 1)
  const [selYear,  setSelYear]  = useState(now.getFullYear())
  const [data,     setData]     = useState<StatsData | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(false)

  const monthOptions = buildMonthOptions(now.getFullYear(), now.getMonth() + 1)

  const load = useCallback(async () => {
    setLoading(true); setError(false)
    try {
      const params = viewMode === 'monthly'
        ? `?month=${selMonth}&year=${selYear}`
        : `?month=${now.getMonth() + 1}&year=${now.getFullYear()}`
      const res = await fetch(`/api/dashboard${params}`)
      if (!res.ok) throw new Error()
      setData(await res.json())
    } catch { setError(true) }
    finally { setLoading(false) }
  }, [viewMode, selMonth, selYear])

  useEffect(() => { load() }, [load])

  const paidPct = data ? (data.playerPaidPct ?? Math.round((data.paidCount / Math.max(data.totalPlayers, 1)) * 100)) : 0

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg">

      {/* Header */}
      <header className="bg-white/90 border-b border-slate-200/70 sticky top-0 z-20 backdrop-blur-xl shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
              <ArrowLeft size={16} />
            </Link>
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-orange-100 flex-shrink-0">
              <Image src="/goc-logo.png" alt="GOC" width={36} height={36} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900">GOC Overview</p>
              <p className="text-[11px] text-slate-500 font-semibold">Public · Read-only stats</p>
            </div>
          </div>
          <button onClick={load} disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#eef2f8] hover:bg-slate-200 text-slate-800 rounded-full text-xs font-bold transition-all disabled:opacity-50">
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Neo-Bubble Hero */}
        <div className="relative overflow-hidden rounded-[30px] bg-white border border-slate-200/70 shadow-card px-6 py-6">
          <div className="absolute -right-8 -top-10 w-44 h-44 rounded-full bg-[#0066ff]/15" />
          <div className="absolute right-32 -bottom-12 w-32 h-32 rounded-full bg-[#63e626]/20" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Live Season
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                {loading || !data ? 'Loading…' : viewMode === 'overall' ? 'Overall Stats' : `${MONTH_NAMES[selMonth]} ${selYear}`}
              </h1>
              <p className="text-slate-500 text-sm font-semibold mt-1">Gali Online Cricket · Season overview</p>
            </div>

            {data && !loading && (
              <div className="flex items-center gap-4 bg-[#eff3f9] rounded-3xl px-5 py-3.5 flex-shrink-0">
                <div className="relative w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#dbe3ef" strokeWidth="3.5"/>
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#16c653" strokeWidth="3.5"
                      strokeDasharray={`${paidPct * 88 / 100} 88`} strokeLinecap="round"/>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-900">{paidPct}%</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    {viewMode === 'monthly' ? `${MONTH_NAMES[selMonth]} paid` : 'Current month'}
                  </p>
                  <p className="text-lg font-black text-slate-900">{data.paidCount}/{data.totalPlayers} paid</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-white border border-slate-200/80 rounded-full p-1 gap-1 shadow-sm">
            <button
              onClick={() => setViewMode('overall')}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                viewMode === 'overall'
                  ? 'bg-[#ff5e14] text-white shadow-bubble-orange'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Overall
            </button>
            <button
              onClick={() => setViewMode('monthly')}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                viewMode === 'monthly'
                  ? 'bg-[#ff5e14] text-white shadow-bubble-orange'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Month-wise
            </button>
          </div>

          {viewMode === 'monthly' && (
            <div className="relative">
              <select
                value={`${selYear}-${selMonth}`}
                onChange={e => {
                  const [y, m] = e.target.value.split('-').map(Number)
                  setSelYear(y); setSelMonth(m)
                }}
                className="appearance-none bg-white border border-slate-200 text-slate-900 rounded-full pl-5 pr-10 py-2.5 text-sm font-bold shadow-sm focus:outline-none focus:border-[#ff5e14] cursor-pointer"
              >
                {monthOptions.map(opt => (
                  <option key={`${opt.year}-${opt.month}`} value={`${opt.year}-${opt.month}`}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-28 rounded-[24px] skeleton" />)}
          </div>
        ) : error ? (
          <div className="card flex flex-col items-center py-16 text-center gap-3">
            <BarChart3 size={32} className="text-slate-300" />
            <p className="text-slate-600 font-bold">Couldn&apos;t load stats</p>
            <button onClick={load} className="btn-primary text-sm">Try again</button>
          </div>
        ) : data ? (
          viewMode === 'overall' ? (
            <>
              <div>
                <p className="label mb-3">Payment Status</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Pill label="Total Players"     value={data.totalPlayers} icon={Users}        color="blue"   />
                  <Pill label="Paid (this month)" value={data.paidCount}    icon={CheckCircle2} color="green"  />
                  <Pill label="Pending"           value={data.pendingCount} icon={Clock}        color="yellow" />
                </div>
              </div>

              <div>
                <p className="label mb-3">Fund Overview</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Pill label="Total Revenue" value={`₹${data.totalCollection}`}     icon={IndianRupee}  color="green"  />
                  <Pill label="Total Spent"   value={`₹${data.totalSpent}`}          icon={TrendingDown} color="orange" />
                  <Pill label="Net Balance"   value={`₹${data.availableBalance}`}    icon={Wallet}
                    color={data.availableBalance >= 0 ? 'blue' : 'red'} />
                  <Pill label="This Month"    value={`₹${data.thisMonthCollection}`} icon={TrendingUp}   color="purple" />
                </div>
              </div>

              {data.totalCollection > 0 && (
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-black text-slate-900">Fund utilisation</p>
                    <p className="text-xs font-bold text-slate-500">
                      ₹{data.totalSpent} spent of ₹{data.totalCollection} collected
                    </p>
                  </div>
                  <div className="w-full bg-[#eef2f8] rounded-full h-3.5 overflow-hidden">
                    <div
                      className="h-3.5 rounded-full bg-gradient-to-r from-[#ff5e14] to-[#ffc700] transition-all duration-700"
                      style={{ width: `${Math.min(100, (data.totalSpent / data.totalCollection) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs mt-2.5">
                    <span className="text-[#ff5e14] font-extrabold">
                      {Math.round((data.totalSpent / data.totalCollection) * 100)}% used
                    </span>
                    <span className="text-emerald-600 font-extrabold">₹{data.availableBalance} remaining</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <p className="label mb-3">
                  {MONTH_NAMES[selMonth]} {selYear} · Payment Status
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Pill label="Total Players"  value={data.totalPlayers} icon={Users}        color="blue"   />
                  <Pill label="Paid"           value={data.paidCount}    icon={CheckCircle2} color="green"  />
                  <Pill label="Pending"        value={data.pendingCount} icon={Clock}        color="yellow" />
                  <Pill label="Players Paid %" value={`${data.playerPaidPct ?? Math.round((data.paidCount / Math.max(data.totalPlayers, 1)) * 100)}%`} icon={TrendingUp} color="purple" />
                </div>
              </div>

              <div>
                <p className="label mb-3">
                  {MONTH_NAMES[selMonth]} {selYear} · Financials
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Pill label="Expected"    value={`₹${data.expectedCollection}`}  icon={IndianRupee}  color="slate"  />
                  <Pill label="Collected"   value={`₹${data.thisMonthCollection}`} icon={CheckCircle2} color="green"  />
                  <Pill label="Expenses"    value={`₹${data.monthSpent}`}          icon={TrendingDown} color="orange" />
                  <Pill label="Net Balance" value={`₹${data.monthNetBalance}`}     icon={Wallet}
                    color={data.monthNetBalance >= 0 ? 'blue' : 'red'} />
                </div>
              </div>

              {data.expectedCollection > 0 && (
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-black text-slate-900">Collection rate</p>
                    <p className="text-xs font-bold text-slate-500">
                      ₹{data.thisMonthCollection} of ₹{data.expectedCollection} expected
                    </p>
                  </div>
                  <div className="w-full bg-[#eef2f8] rounded-full h-3.5 overflow-hidden">
                    <div
                      className="h-3.5 rounded-full bg-gradient-to-r from-[#16c653] to-[#63e626] transition-all duration-700"
                      style={{ width: `${Math.min(100, data.collectionPct)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs mt-2.5">
                    <span className="text-emerald-600 font-extrabold">{data.collectionPct}% of expected collected</span>
                    <span className="text-amber-600 font-extrabold">{data.pendingCount} players pending</span>
                  </div>
                </div>
              )}
            </>
          )
        ) : null}

        {/* Quick links */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/fund"
              className="flex items-center justify-between p-5 card card-hover rounded-[24px] group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <TrendingDown size={17} className="text-[#ff5e14]" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900">Fund Spending</p>
                  <p className="text-xs text-slate-500 font-semibold">Itemised expense log</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400 group-hover:text-[#ff5e14] transition-colors" />
            </Link>
            <Link href="/gallery"
              className="flex items-center justify-between p-5 bubble-yellow rounded-[24px] hover:scale-[1.01] transition-all group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-950 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <BarChart3 size={17} className="text-[#ffc700]" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-950">GOC Memories</p>
                  <p className="text-xs text-slate-900/75 font-semibold">Photo gallery</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-950 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        )}

        <p className="text-center text-xs font-semibold text-slate-400 pb-4">GOC · Gali Online Cricket · Public read-only view</p>
      </div>
    </div>
  )
}
