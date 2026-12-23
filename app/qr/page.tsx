'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, QrCode, Copy, Check, Shield } from 'lucide-react'

interface Settings { monthlyFee: number; dailyFine: number; dueDate: number; qrImage: string; upiId: string }

export default function QRPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(d => { setSettings(d.settings); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  async function copyUpi() {
    if (!settings?.upiId) return
    await navigator.clipboard.writeText(settings.upiId)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg">
      <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-10 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center gap-3">
          <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <QrCode size={16} />
            </div>
            <span className="font-black text-sm text-slate-900">Pay via QR Code</span>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-5">
        {loading ? (
          <div className="card p-8 flex justify-center">
            <div className="w-52 h-52 skeleton rounded-3xl" />
          </div>
        ) : (
          <>
            {/* Neo-Bubble Green QR Card */}
            <div className="relative overflow-hidden rounded-[30px] bubble-green p-7 flex flex-col items-center gap-5">
              <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/25" />
              <div className="absolute -left-8 -bottom-8 w-28 h-28 rounded-full bg-white/20" />

              <div className="relative z-10 flex flex-col items-center gap-5 w-full">
                {settings?.qrImage ? (
                  <div className="p-3.5 bg-white rounded-3xl shadow-xl">
                    <img src={settings.qrImage} alt="Google Pay QR Code" className="w-52 h-52 object-contain" />
                  </div>
                ) : (
                  <div className="w-52 h-52 bg-white/80 border-2 border-dashed border-emerald-700/30 rounded-3xl flex flex-col items-center justify-center gap-3">
                    <QrCode size={48} className="text-emerald-700/50" />
                    <p className="text-xs text-emerald-950/70 font-semibold text-center px-4">QR not set yet.<br />Admin can upload from Settings.</p>
                  </div>
                )}

                <div className="text-center">
                  <p className="text-4xl font-black text-emerald-950">₹{settings?.monthlyFee ?? 30}</p>
                  <p className="text-xs text-emerald-950/80 font-extrabold uppercase tracking-widest mt-1">Monthly Cricket Fee</p>
                </div>

                {settings?.upiId && (
                  <button
                    onClick={copyUpi}
                    className="flex items-center gap-3 bg-white hover:bg-emerald-50 px-4 py-3 rounded-full w-full max-w-xs transition-all shadow-md"
                  >
                    <p className="flex-1 text-sm text-slate-900 font-mono font-bold truncate text-left">{settings.upiId}</p>
                    {copied
                      ? <Check size={16} className="text-emerald-600 flex-shrink-0" />
                      : <Copy size={16} className="text-slate-500 flex-shrink-0" />}
                  </button>
                )}
              </div>
            </div>

            {/* How to pay */}
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-black text-slate-900">How to Pay</h2>
              <ol className="space-y-3">
                {[
                  'Open Google Pay, PhonePe, or any UPI app',
                  'Tap "Scan QR" and scan the code above',
                  `Pay ₹${settings?.monthlyFee ?? 30} — the monthly cricket fee`,
                  'Take a screenshot of the confirmation',
                  'Tell the admin — they will mark you as Paid',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-[#ff5e14] rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0 mt-0.5 shadow-sm">{i + 1}</span>
                    <p className="text-sm font-semibold text-slate-700">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Fine warning */}
            {(settings?.dailyFine ?? 0) > 0 && (
              <div className="flex items-start gap-3 bubble-yellow rounded-[24px] px-5 py-4">
                <Shield size={18} className="text-slate-950 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-black text-slate-950">Late Payment Fine</p>
                  <p className="text-xs text-slate-900/80 font-semibold mt-0.5">
                    A fine of ₹{settings?.dailyFine}/day applies after the {settings?.dueDate}th of each month.
                  </p>
                </div>
              </div>
            )}

            <Link href="/"
              className="flex items-center justify-center gap-2 py-3.5 btn-ghost text-sm w-full">
              <ArrowLeft size={14} /> Back to Player List
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
