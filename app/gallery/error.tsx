'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, RefreshCcw, Star } from 'lucide-react'

export default function GalleryError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[Gallery] Error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg flex flex-col">
      <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center gap-3">
          <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-[#ffd426] to-[#ffb800] rounded-2xl flex items-center justify-center">
              <Star size={16} className="text-slate-950 fill-slate-950" />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900">GOC Memories</p>
              <p className="text-[11px] text-slate-500 font-semibold">Gali Online Cricket · Gallery</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="card p-10 max-w-md flex flex-col items-center">
          <div className="w-20 h-20 bg-red-50 border-2 border-red-200 rounded-3xl flex items-center justify-center mb-6">
            <span className="text-4xl">📷</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Gallery Failed to Load</h2>
          <p className="text-slate-500 text-sm font-medium mb-8">
            Something went wrong while loading the gallery. Please try again.
          </p>
          {error?.digest && (
            <p className="text-xs text-slate-400 mb-6 font-mono">Error ID: {error.digest}</p>
          )}
          <div className="flex gap-3 flex-wrap justify-center">
            <button
              onClick={reset}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <RefreshCcw size={16} /> Try Again
            </button>
            <Link
              href="/"
              className="btn-ghost flex items-center gap-2 text-sm"
            >
              <ArrowLeft size={16} /> Go Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
