import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color: 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'orange'
  subtitle?: string
  trend?: string
}

const styles = {
  green:  { wrap: 'stat-green',  icon: 'bg-emerald-100 text-emerald-600', val: 'text-emerald-600' },
  yellow: { wrap: 'stat-yellow', icon: 'bg-amber-100 text-amber-600',     val: 'text-amber-600' },
  red:    { wrap: 'stat-red',    icon: 'bg-red-100 text-red-600',         val: 'text-red-600' },
  blue:   { wrap: 'stat-blue',   icon: 'bg-blue-100 text-[#0066ff]',      val: 'text-[#0066ff]' },
  purple: { wrap: 'stat-blue',   icon: 'bg-violet-100 text-violet-600',   val: 'text-violet-600' },
  orange: { wrap: 'stat-orange', icon: 'bg-orange-100 text-[#ff5e14]',    val: 'text-[#ff5e14]' },
}

const glowBg = {
  green:  'bg-emerald-400',
  yellow: 'bg-amber-400',
  red:    'bg-red-400',
  blue:   'bg-blue-400',
  purple: 'bg-violet-400',
  orange: 'bg-orange-400',
}

export default function StatCard({ title, value, icon: Icon, color, subtitle, trend }: StatCardProps) {
  const s = styles[color]
  return (
    <div className={`card card-hover ${s.wrap} p-5 group cursor-default relative overflow-hidden`}>
      {/* Soft pastel bubble accent */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${glowBg[color]} opacity-15 blur-2xl group-hover:opacity-25 transition-opacity duration-500`} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.icon} transition-transform duration-300 group-hover:scale-110`}>
            <Icon size={20} />
          </div>
          {trend && (
            <span className="text-xs text-emerald-700 font-bold bg-emerald-100 px-2.5 py-0.5 rounded-full">
              {trend}
            </span>
          )}
        </div>
        <p className={`text-3xl font-black tracking-tight ${s.val} mb-1`}>{value}</p>
        <p className="text-sm font-bold text-slate-800">{title}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>}
      </div>
    </div>
  )
}
