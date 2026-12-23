import { Loader2, Star } from 'lucide-react'

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg">
      <div className="sticky top-0 z-40 h-1.5 w-full bg-white/80 backdrop-blur-xl">
        <div className="h-full w-2/3 bg-gradient-to-r from-[#ff5e14] via-[#ffc700] to-[#16c653] animate-pulse rounded-r-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        <div className="flex items-center gap-2.5 rounded-full border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-orange-600 shadow-sm w-fit">
          <Loader2 size={15} className="animate-spin" />
          <span>Loading club hub...</span>
        </div>

        <div className="relative overflow-hidden rounded-[28px] bg-white border border-slate-200/70 shadow-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-3">
              <div className="h-4 w-28 rounded-full skeleton" />
              <div className="h-8 w-56 rounded-2xl skeleton" />
              <div className="h-3.5 w-40 rounded-full skeleton" />
            </div>
            <div className="h-12 w-32 rounded-full skeleton" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-[24px] bg-white border border-slate-200/70 p-4 shadow-sm">
              <div className="h-5 w-10 rounded-full skeleton mb-3" />
              <div className="h-7 w-14 rounded-xl skeleton mb-2" />
              <div className="h-3 w-20 rounded-full skeleton" />
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="h-12 rounded-2xl bg-white border border-slate-200/70 skeleton" />
          <div className="card p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
              <Star size={14} className="text-[#ff5e14]" />
              Preparing player roster
            </div>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-14 rounded-2xl skeleton" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
