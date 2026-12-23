'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, CheckCircle2, Trophy } from 'lucide-react'
import { MONTH_NAMES } from '@/lib/fineCalculator'

interface Receipt {
  _id: string
  month: number
  year: number
  amount: number
  fine: number
  total: number
  status: string
  receiptNo: string
  paidAt: string
  playerId: { name: string; phone: string; email?: string }
  adminId?: { name: string }
}

export default function ReceiptPage({ params }: { params: { id: string } }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/payments/${params.id}`)
      .then(r => r.json())
      .then(d => { setReceipt(d.payment); setLoading(false) })
      .catch(() => setLoading(false))
  }, [params.id])

  async function handleDownloadPDF() {
    if (!receipt) return
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'mm', format: 'a5' })

    const green: [number, number, number] = [22, 101, 52]
    const greenLight: [number, number, number] = [34, 197, 94]
    const dark: [number, number, number] = [15, 23, 42]
    const gray: [number, number, number] = [100, 116, 139]
    const white: [number, number, number] = [255, 255, 255]

    doc.setFillColor(...green)
    doc.rect(0, 0, 148, 38, 'F')
    doc.setTextColor(...white)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text('GOC', 74, 14, { align: 'center' })
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text('Monthly Fee Receipt · Gali Online Cricket', 74, 22, { align: 'center' })
    doc.setFillColor(...greenLight)
    doc.roundedRect(54, 28, 40, 8, 2, 2, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...white)
    doc.text('✓  PAID', 74, 34, { align: 'center' })

    doc.setTextColor(...gray)
    doc.setFontSize(7.5)
    doc.setFont('helvetica', 'normal')
    doc.text(receipt.receiptNo, 74, 46, { align: 'center' })

    doc.setDrawColor(226, 232, 240)
    doc.line(15, 50, 133, 50)

    const rows: [string, string][] = [
      ['Player Name', receipt.playerId.name],
      ['Phone', receipt.playerId.phone],
      ['Period', `${MONTH_NAMES[receipt.month]} ${receipt.year}`],
      ['Payment Date', receipt.paidAt ? new Date(receipt.paidAt).toLocaleDateString('en-IN') : '—'],
      ['Confirmed By', receipt.adminId?.name || '—'],
    ]
    let y = 58
    for (const [l, v] of rows) {
      doc.setTextColor(...gray); doc.setFontSize(8); doc.text(l, 15, y)
      doc.setTextColor(...dark); doc.setFontSize(8.5); doc.text(v, 133, y, { align: 'right' })
      y += 7.5
    }
    doc.line(15, y, 133, y); y += 6
    doc.setTextColor(...gray); doc.text('Monthly Fee', 15, y)
    doc.setTextColor(...dark); doc.text(`₹${receipt.amount}`, 133, y, { align: 'right' })
    y += 7
    if (receipt.fine > 0) {
      doc.setTextColor(...gray); doc.text('Late Fine', 15, y)
      doc.setTextColor(239, 68, 68); doc.text(`+₹${receipt.fine}`, 133, y, { align: 'right' })
      y += 7
    }
    doc.setFillColor(241, 245, 249); doc.rect(12, y, 124, 10, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10)
    doc.setTextColor(...dark); doc.text('Total Paid', 15, y + 7)
    doc.setTextColor(...green); doc.text(`₹${receipt.total}`, 133, y + 7, { align: 'right' })
    y += 20
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...gray)
    doc.text('This receipt confirms payment received. GOC', 74, y, { align: 'center' })

    doc.save(`${receipt.receiptNo}.pdf`)
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center">
      <div className="w-9 h-9 border-3 border-[#16c653] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!receipt) return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 flex items-center justify-center p-4">
      <div className="card p-8 text-center space-y-4">
        <p className="text-slate-500 font-bold">Receipt not found</p>
        <Link href="/" className="btn-primary inline-block text-sm">Go Home</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 pitch-bg">
      {/* Top bar */}
      <header className="no-print bg-white/90 border-b border-slate-200/70 backdrop-blur-xl sticky top-0 z-10 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 btn-ghost text-xs">
              🖨 Print
            </button>
            <button onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-4 py-2 btn-green text-xs">
              <Download size={14} /> PDF
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200/80 rounded-[30px] overflow-hidden shadow-card" id="receipt-card">
          {/* Header */}
          <div className="bubble-green px-6 py-7 text-center relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/25" />
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Trophy size={18} className="text-emerald-950" />
                <span className="text-emerald-950 font-black text-xl tracking-tight">GOC</span>
              </div>
              <p className="text-emerald-950/75 text-xs font-bold">Gali Online Cricket · Monthly Fee Receipt</p>
              <div className="mt-4 inline-flex items-center gap-2 bg-slate-950 text-white px-5 py-1.5 rounded-full text-sm font-black shadow-lg">
                <CheckCircle2 size={14} className="text-[#63e626]" /> PAID
              </div>
            </div>
          </div>

          {/* Receipt no */}
          <div className="bg-[#f8fafd] px-6 py-2.5 text-center border-b border-slate-100">
            <p className="text-xs text-slate-500 font-mono font-bold tracking-widest">{receipt.receiptNo}</p>
          </div>

          {/* Details */}
          <div className="px-6 py-5 space-y-4">
            <div className="space-y-3">
              {[
                { label: 'Player Name', value: receipt.playerId.name },
                { label: 'Phone', value: receipt.playerId.phone },
                { label: 'Period', value: `${MONTH_NAMES[receipt.month]} ${receipt.year}` },
                { label: 'Payment Date', value: receipt.paidAt ? new Date(receipt.paidAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
                { label: 'Verified By', value: receipt.adminId?.name || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0">
                  <span className="text-slate-500 font-semibold">{label}</span>
                  <span className="text-slate-900 font-extrabold">{value}</span>
                </div>
              ))}
            </div>

            {/* Amount breakdown */}
            <div className="bg-[#eff3f9] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 font-semibold">Monthly Fee</span>
                <span className="text-slate-800 font-bold">₹{receipt.amount}</span>
              </div>
              {receipt.fine > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 font-semibold">Late Fine</span>
                  <span className="text-red-600 font-bold">+₹{receipt.fine}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/80">
                <span className="text-base font-black text-slate-900">Total Paid</span>
                <span className="text-2xl font-black text-emerald-600">₹{receipt.total}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#f8fafd] border-t border-slate-100 text-center">
            <p className="text-xs font-semibold text-slate-500">
              This receipt confirms ₹{receipt.total} received for {MONTH_NAMES[receipt.month]} {receipt.year}.
            </p>
            <p className="text-xs font-medium text-slate-400 mt-0.5">Payment verified manually by admin · GOC</p>
          </div>
        </div>
      </div>
    </div>
  )
}
