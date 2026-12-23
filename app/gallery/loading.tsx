import { Camera, Loader2, Star, Trophy, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

function PublicGalleryHeader() {
  return (
    <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center gap-3">
        <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-[#ffd426] to-[#ffb800] rounded-2xl flex items-center justify-center shadow-sm">
            <Star size={16} className="text-slate-950 fill-slate-950" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900">GOC Memories</p>
            <p className="text-[11px] text-slate-500 font-semibold">Gali Online Cricket · Gallery</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f4f7fc] pitch-bg text-slate-900">
      <PublicGalleryHeader />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
        <div className="relative overflow-hidden rounded-[32px] bubble-yellow p-7 md:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950 bg-white px-3.5 py-1 rounded-full mb-3 shadow-sm">
                <Star size={11} className="fill-[#ffc700] text-[#ffc700]" /> Community Gallery
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight">GOC Memories</h1>
              <p className="text-slate-900/80 font-semibold mt-2 max-w-md">Captured moments from the pitch. Every match, every celebration.</p>
              <div className="flex items-center gap-4 mt-4 text-sm font-bold text-slate-950/80">
                <span className="flex items-center gap-1.5"><Loader2 size={14} className="animate-spin" /> Counting photos...</span>
                <span className="flex items-center gap-1.5"><Trophy size={14} />Gali Online Cricket</span>
              </div>
            </div>
            <button disabled className="flex items-center gap-2.5 px-6 py-3.5 bg-slate-950/40 text-white font-bold rounded-full text-sm self-start md:self-auto cursor-not-allowed">
              <Camera size={18} /> Add Your Memory
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-6 card p-4">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-black text-[#ff5e14] tracking-wide uppercase flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Connecting to server...
            </span>
            <span className="text-xs font-black text-slate-950 bg-[#ffc700] px-2.5 py-0.5 rounded-full">
              0%
            </span>
          </div>
          <div className="w-full h-3 bg-[#eef2f8] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#ff5e14] to-[#ffc700] transition-all duration-700 w-[5%] rounded-full" />
          </div>
        </div>

        <div className="gallery-grid">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="aspect-square rounded-3xl skeleton" />
          ))}
        </div>
      </div>
    </div>
  )
}
