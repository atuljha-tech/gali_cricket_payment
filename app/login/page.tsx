'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Eye, EyeOff, Loader2, ShieldCheck, Trophy, Zap, Lock } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  useEffect(() => {
    const savedEmail = localStorage.getItem('goc_admin_email')
    const savedPassword = localStorage.getItem('goc_admin_password')
    if (savedEmail) setEmail(savedEmail)
    if (savedPassword) setPassword(savedPassword)
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Login failed')
      } else {
        localStorage.setItem('goc_admin_email', email)
        localStorage.setItem('goc_admin_password', password)
        router.push('/players')
        router.refresh()
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-slate-900 flex overflow-hidden pitch-bg">

      {/* ── Left hero panel (Bright Sports Neo-Bubble) ─────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden bg-gradient-to-br from-[#ff6b1a] via-[#ff5200] to-[#ff7b00] text-white">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#ffc700]/30 blur-2xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#0066ff]/25 blur-2xl" />
        <div className="absolute top-16 right-16 w-20 h-20 rounded-full bg-white/15" />

        {/* Decorative pitch arcs */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] border-t-2 border-white/20 rounded-t-full" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[380px] h-[190px] border-t-2 border-white/20 rounded-t-full" />

        <div className="relative z-10 text-center max-w-md w-full">
          <div className="flex items-center justify-center gap-3 mb-7">
            <div className="w-20 h-20 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/40 bg-white">
              <Image src="/goc-logo.png" alt="GOC Logo" width={80} height={80} className="w-full h-full object-cover" />
            </div>
          </div>

          <h1 className="text-6xl font-black mb-3 tracking-tight text-white">
            GOC
          </h1>
          <p className="text-white/90 text-base font-semibold leading-relaxed mb-9">
            Manage your cricket club, players,<br />and monthly collections effortlessly.
          </p>

          <div className="space-y-3 mb-9">
            {[
              { icon: ShieldCheck, text: 'Restricted to 5 authorised admins only' },
              { icon: Trophy,      text: 'Track payments & generate receipts' },
              { icon: Zap,         text: 'Flexible payment allocation across months' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl px-4 py-3 text-left shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-white text-[#ff5e14] flex items-center justify-center flex-shrink-0">
                  <Icon size={15} />
                </div>
                <span className="text-sm font-bold text-white">{text}</span>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/20 backdrop-blur-md border border-white/20 rounded-3xl p-4 text-left">
            <div className="flex items-center gap-2 mb-2">
              <Lock size={13} className="text-[#ffc700]" />
              <p className="text-xs font-extrabold text-white uppercase tracking-widest">Protected Access</p>
            </div>
            <p className="text-xs text-white/85 font-medium leading-relaxed">
              Only the predefined GOC administrator accounts can sign in to manage payments and records.
            </p>
          </div>
        </div>

        <div className="absolute bottom-6 text-xs font-semibold text-white/70">
          Gali Online Cricket · Gods of Cricket
        </div>
      </div>

      {/* ── Right: login form ──────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md card p-7 sm:p-9">

          {/* Mobile logo */}
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <div className="w-16 h-16 rounded-3xl overflow-hidden border-2 border-orange-100 shadow-lg mb-3">
              <Image src="/goc-logo.png" alt="GOC" width={64} height={64} className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">G<span className="text-[#ff5e14]">O</span>C</h1>
            <p className="text-slate-500 text-sm font-semibold mt-0.5">GOC Admin Portal</p>
          </div>

          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#ff5e14] bg-orange-100 px-3 py-1 rounded-full mb-2">
              <ShieldCheck size={12} /> Admin Portal
            </span>
            <h2 className="text-2xl font-black text-slate-900">Admin Sign In</h2>
            <p className="text-slate-500 mt-1 text-sm font-medium">
              Access restricted to authorised members only
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-12"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 mt-1.5" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3.5 text-sm mt-2 disabled:opacity-60"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Signing in...</>
                : <><ShieldCheck size={16} /> Sign In to Dashboard</>}
            </button>
          </form>

          <p className="text-center text-xs font-semibold text-slate-500 mt-7">
            Not an admin?{' '}
            <a href="/" className="text-[#0066ff] hover:underline font-bold">
              View public page →
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
