'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import AdminLayout from '@/components/AdminLayout'
import StatCard from '@/components/StatCard'
import {
  Users, CheckCircle2, Clock, AlertCircle,
  IndianRupee, TrendingUp, ChevronRight,
  Zap, Calendar, ArrowUpRight, Grid3x3,
  TrendingDown, Wallet, RefreshCw
} from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'

interface DashboardData {
  totalPlayers: number
  paidCount: number
  pendingCount: number
  lateCount: number
  thisMonthCollection: number
  totalCollection: number
  totalSpent: number
  availableBalance: number
  month: number
  year: number
}

function HeroSection({ data, loading }: { data: DashboardData | null; loading: boolean }) {
  const now = new Date()
  return (
    <div className="relative overflow-hidden rounded-[30px] mb-6 bubble-blue p-6 md:p-8">
      <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-white/10 rounded-full" />
      <div className="absolute -top-12 right-24 w-36 h-36 bg-[#63e626]/25 rounded-full" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0066ff] bg-white px-3.5 py-1 rounded-full shadow-sm">
              <span className="w-2 h-2 bg-[#16c653] rounded-full animate-pulse" />
              Live Season
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            {loading ? 'Loading...' : `${MONTH_NAMES[data?.month ?? now.getMonth() + 1]} ${data?.year ?? now.getFullYear()}`}
          </h1>
          <p className="text-white/85 font-semibold mt-1 text-sm">Cricket fee collection overview</p>
        </div>

        {!loading && data && (
          <div className="flex items-center gap-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl px-5 py-3.5">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3.5"/>
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke="#63e626" strokeWidth="3.5"
                  strokeDasharray={`${(data.paidCount / Math.max(data.totalPlayers, 1)) * 88} 88`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white">
                {Math.round((data.paidCount / Math.max(data.totalPlayers, 1)) * 100)}%
              </span>
            </div>
            <div>
              <p className="text-xs text-white/80 font-bold">Collection Rate</p>
              <p className="text-lg font-black text-white">{data.paidCount}/{data.totalPlayers}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function DashboardClient({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchDashboard = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const res = await fetch('/api/dashboard', {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      })
      if (res.ok) {
        const d = await res.json()
        setData(d)
        setLastUpdated(new Date())
      }
    } catch {
      // silent
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDashboard(false) }, [fetchDashboard])

  useEffect(() => {
    const id = setInterval(() => fetchDashboard(true), 30_000)
    return () => clearInterval(id)
  }, [fetchDashboard])

  useEffect(() => {
    const onFocus = () => fetchDashboard(true)
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchDashboard])

  return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="flex items-center justify-between mb-4">
        <div />
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-[11px] font-semibold text-slate-500">
              Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
          <button
            onClick={() => fetchDashboard(false)}
            disabled={loading}
            className="btn-ghost flex items-center gap-1.5 px-4 py-2 text-xs disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <HeroSection data={data} loading={loading} />

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card p-5">
              <div className="w-11 h-11 skeleton rounded-2xl mb-4" />
              <div className="h-8 skeleton rounded-full w-1/2 mb-2" />
              <div className="h-3 skeleton rounded-full w-2/3" />
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <StatCard title="Total Players" value={data.totalPlayers} icon={Users}        color="blue"   subtitle="Active members" />
            <StatCard title="Paid"          value={data.paidCount}    icon={CheckCircle2} color="green"  subtitle={`${Math.round((data.paidCount / Math.max(data.totalPlayers, 1)) * 100)}% of total`} trend="This month" />
            <StatCard title="Pending"       value={data.pendingCount} icon={Clock}        color="yellow" subtitle="Yet to pay" />
            <StatCard title="Late Payments" value={data.lateCount}    icon={AlertCircle}  color="red"    subtitle="Past due date" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard title="This Month"      value={`₹${data.thisMonthCollection}`} icon={IndianRupee}  color="green"  subtitle="Collected" />
            <StatCard title="Total Collected" value={`₹${data.totalCollection}`}     icon={TrendingUp}   color="purple" subtitle="All time" />
            <StatCard title="Total Spent"     value={`₹${data.totalSpent}`}          icon={TrendingDown} color="orange" subtitle="From fund" />
            <StatCard
              title="Available Balance"
              value={`₹${data.availableBalance}`}
              icon={Wallet}
              color={data.availableBalance >= 0 ? 'green' : 'red'}
              subtitle={data.availableBalance >= 0 ? 'In fund' : 'Deficit'}
            />
          </div>
        </>
      ) : (
        <div className="card p-10 text-center text-slate-500 font-bold mb-6">Failed to load dashboard data</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={16} className="text-[#ffc700] fill-[#ffc700]" />
            <h2 className="font-black text-slate-900 text-sm">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { href: '/players',            label: 'Mark Payments', icon: CheckCircle2, cls: 'bubble-green text-emerald-950' },
              { href: '/matrix',             label: 'Fee Matrix',    icon: Grid3x3,      cls: 'bubble-blue text-white' },
              { href: '/players?action=add', label: 'Add Player',    icon: Users,        cls: 'bubble-orange text-white' },
              { href: '/history',            label: 'View History',  icon: TrendingUp,   cls: 'bubble-yellow text-slate-950' },
            ].map(({ href, label, icon: Icon, cls }) => (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-2.5 p-4 ${cls} rounded-3xl text-xs font-black hover:scale-105 transition-all duration-200 text-center`}
              >
                <Icon size={20} />
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-[#0066ff]" />
            <h2 className="font-black text-slate-900 text-sm">Season Status</h2>
          </div>
          {data && (
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">This month</span>
                <span className="text-sm font-black text-emerald-600">₹{data.thisMonthCollection}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">Total collected</span>
                <span className="text-sm font-black text-[#0066ff]">₹{data.totalCollection}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">Total spent</span>
                <span className="text-sm font-black text-[#ff5e14]">−₹{data.totalSpent}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-600">Balance</span>
                <span className={`text-sm font-black ${data.availableBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  ₹{data.availableBalance}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">Pending dues</span>
                <span className="text-sm font-black text-amber-600">{data.pendingCount} players</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs font-semibold text-slate-500">Overdue</span>
                <span className="text-sm font-black text-red-600">{data.lateCount} players</span>
              </div>
              <Link
                href="/players"
                className="flex items-center justify-between w-full mt-2 p-3 bg-emerald-50 hover:bg-emerald-100 rounded-2xl text-sm font-extrabold text-emerald-700 transition-all duration-200"
              >
                Manage Payments
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/fund"
                className="flex items-center justify-between w-full p-3 bg-orange-50 hover:bg-orange-100 rounded-2xl text-sm font-extrabold text-[#ff5e14] transition-all duration-200"
              >
                Log Expense
                <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
          {!data && !loading && <p className="text-slate-400 text-xs">No data</p>}
        </div>
      </div>

      {data && data.lateCount > 0 && (
        <div className="mt-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-3xl px-5 py-4">
          <AlertCircle size={17} className="text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-extrabold text-red-700">
              {data.lateCount} player{data.lateCount !== 1 ? 's are' : ' is'} past the due date
            </p>
            <p className="text-xs text-red-600/80 font-medium mt-0.5">
              Late fines are being added daily. Mark payments to stop accruing fines.
            </p>
          </div>
          <Link href="/players" className="text-xs text-red-600 hover:text-red-700 font-extrabold flex items-center gap-1 flex-shrink-0">
            Resolve <ChevronRight size={12} />
          </Link>
        </div>
      )}
    </AdminLayout>
  )
}
