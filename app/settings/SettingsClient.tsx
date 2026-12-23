'use client'
import { useEffect, useState, useRef } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { Save, Upload, Loader2, CheckCircle2, QrCode, IndianRupee, AlertCircle } from 'lucide-react'

interface Settings {
  monthlyFee: number
  dueDate: number
  qrImage: string
  upiId: string
}

export default function SettingsClient({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const isSuperAdmin = adminEmail === 'rishigoc@mail.com'
  const [settings, setSettings] = useState<Settings>({ monthlyFee: 30, dueDate: 31, qrImage: '', upiId: '' })
  const [loading, setLoading]   = useState(true)
  const [saving,  setSaving]    = useState(false)
  const [saved,   setSaved]     = useState(false)
  const [error,   setError]     = useState('')
  const [uploadingQr, setUploadingQr] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(d => { setSettings(d.settings); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSaved(false)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error || 'Failed') }
      else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    } catch { setError('Network error') }
    finally { setSaving(false) }
  }

  async function handleQRUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(''); setUploadingQr(true)
    try {
      const base64Data = await fileToBase64(file)
      setSettings(s => ({ ...s, qrImage: base64Data }))
    } catch (err: any) {
      setError(err.message || 'Could not upload QR image')
    } finally {
      setUploadingQr(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  if (loading) return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="max-w-2xl space-y-4">
        <div className="h-8 skeleton rounded-full w-1/3" />
        {[...Array(2)].map((_, i) => (
          <div key={i} className="card p-6 space-y-4">
            {[...Array(2)].map((_, j) => <div key={j} className="h-11 skeleton rounded-2xl" />)}
          </div>
        ))}
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout adminName={adminName} adminEmail={adminEmail}>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="section-title">Settings</h1>
          <p className="text-sm text-slate-500 font-semibold mt-0.5">Configure monthly fee and payment details</p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-3 pb-1">
              <div className="w-9 h-9 bg-emerald-100 rounded-2xl flex items-center justify-center">
                <IndianRupee size={16} className="text-emerald-600" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">Fee Configuration</h2>
                <p className="text-xs text-slate-500 font-medium">Monthly subscription fee — no fines</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="label">Monthly Fee (₹)</label>
                <input type="number" min="1" className="input-field"
                  value={settings.monthlyFee}
                  onChange={e => setSettings({ ...settings, monthlyFee: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <label className="label">Due Date (day of month)</label>
                <input type="number" min="1" max="31" className="input-field"
                  value={settings.dueDate}
                  onChange={e => setSettings({ ...settings, dueDate: Number(e.target.value) })} />
                <p className="text-[11px] text-slate-500 font-medium">Fee is due by this day each month (e.g. 31 = last day)</p>
              </div>
            </div>

            <div className="bg-[#eff3f9] rounded-2xl p-4">
              <p className="text-xs font-extrabold text-slate-700 mb-2">Example allocations</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { paid: settings.monthlyFee,     result: '1 month paid' },
                  { paid: settings.monthlyFee * 2, result: '2 months paid' },
                  { paid: settings.monthlyFee + 10, result: `1 month + ₹10 credit` },
                  { paid: Math.floor(settings.monthlyFee / 2), result: `Partial (₹${settings.monthlyFee - Math.floor(settings.monthlyFee / 2)} due)` },
                ].map((ex, i) => (
                  <div key={i} className="bg-white rounded-xl py-2.5 px-3 shadow-sm">
                    <p className="text-slate-500 font-semibold">₹{ex.paid} →</p>
                    <p className="text-slate-900 font-extrabold mt-0.5">{ex.result}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="card p-6 space-y-5">
              <div className="flex items-center gap-3 pb-1">
                <div className="w-9 h-9 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <QrCode size={16} className="text-[#0066ff]" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900">Payment QR &amp; UPI</h2>
                  <p className="text-xs text-slate-500 font-medium">Google Pay QR code and UPI ID (Rishi only)</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="label">UPI ID</label>
                <input type="text" className="input-field font-mono text-sm"
                  placeholder="yourname@upi or 9876543210@ybl"
                  value={settings.upiId}
                  onChange={e => setSettings({ ...settings, upiId: e.target.value })} />
              </div>
              <div className="space-y-3">
                <label className="label">QR Code Image</label>
                <div className="flex items-start gap-4">
                  {settings.qrImage ? (
                    <div className="relative flex-shrink-0">
                      <img src={settings.qrImage} alt="QR Code" className="w-24 h-24 object-contain border border-slate-200 rounded-2xl bg-white p-1.5 shadow-sm" />
                      <button type="button" onClick={() => setSettings(s => ({ ...s, qrImage: '' }))}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-xs hover:bg-red-500 shadow">×</button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[#f8fafd]">
                      {uploadingQr ? <Loader2 size={22} className="text-slate-400 animate-spin" /> : <QrCode size={26} className="text-slate-400" />}
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleQRUpload} disabled={uploadingQr} />
                    <button type="button" onClick={() => fileRef.current?.click()} disabled={uploadingQr}
                      className="btn-ghost flex items-center gap-2 text-sm disabled:opacity-50">
                      {uploadingQr ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                      {uploadingQr ? 'Uploading...' : settings.qrImage ? 'Replace QR Image' : 'Upload QR Image'}
                    </button>
                    <p className="text-xs text-slate-500 font-medium">Upload your Google Pay / UPI QR code. PNG or JPG, max 15MB.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isSuperAdmin && (
            <div className="card p-5 flex items-start gap-3">
              <div className="w-9 h-9 bg-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <QrCode size={16} className="text-[#0066ff]" />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900">Payment QR &amp; UPI</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Managed by <span className="text-emerald-600 font-extrabold">Rishi</span>.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-sm font-bold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
              <AlertCircle size={15} /> {error}
            </div>
          )}
          {saved && (
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
              <CheckCircle2 size={15} /> Settings saved!
            </div>
          )}
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 px-7 py-3 text-sm">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </AdminLayout>
  )
}
